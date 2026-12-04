import { useState } from 'react'
import { ArrowDown, ArrowUp, Download, FileUp, Trash2 } from 'lucide-react'
import { getPdfTool, type PdfToolSlug } from '../../data/pdfTools'

export function PdfWorkspace({ slug }: { slug: PdfToolSlug }) {
  const tool = getPdfTool(slug)
  const minFiles = tool.minFiles ?? 1
  const maxFiles = tool.maxFiles ?? (minFiles === 1 ? 1 : Infinity)
  const [files, setFiles] = useState<File[]>([])
  const [options, setOptions] = useState(() => Object.fromEntries((tool.fields ?? []).map((field) => [
    field.key, field.type === 'select' ? field.choices[0] : field.initial ?? '',
  ])))
  const [formFields, setFormFields] = useState<{ label: string; key: string; initial: string; choices?: string[] }[]>([])
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ blob?: Blob; filename?: string; summary?: string }>()

  async function updateFiles(next: File[]) {
    setResult(undefined)
    setError('')
    setFiles(next)
    if (slug !== 'pdf-forms') return
    setFormFields([])
    setOptions({})
    if (!next.length) return
    setProgress('Reading form fields…')
    try {
      const { inspectPdfForm } = await import('../../utils/pdfOperations')
      const fields = await inspectPdfForm(next[0])
      setFormFields(fields)
      if (!fields.length) setError('No supported interactive form fields were found.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The form could not be opened.')
    } finally {
      setProgress('')
    }
  }

  function move(index: number, offset: number) {
    const next = [...files]
    const moved = next[index]
    next[index] = next[index + offset]
    next[index + offset] = moved
    updateFiles(next)
  }

  return (
    <form className="tool-functional-container pdf-workspace" onSubmit={async (event) => {
      event.preventDefault()
      setError('')
      setResult(undefined)
      setProgress('Processing PDF…')
      try {
        const { processPdf } = await import('../../utils/pdfOperations')
        setResult(await processPdf(slug, files, options, setProgress))
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'The PDF could not be processed.')
      } finally {
        setProgress('')
      }
    }}>
      <fieldset disabled={Boolean(progress)}>
        <label className="file-upload-card">
          <FileUp size={26} aria-hidden="true" />
          <strong className="upload-title">{maxFiles === 1 ? 'Choose a PDF' : 'Choose PDF files'}</strong>
          {minFiles > 1 && <span className="upload-sub">Choose {minFiles}{maxFiles === Infinity ? ' or more' : ''} PDFs</span>}
          <input type="file" accept=".pdf,application/pdf" multiple={maxFiles > 1} onChange={(event) => {
            const picked = Array.from(event.currentTarget.files ?? [])
            if (picked.length) updateFiles((maxFiles === 1 ? picked : [...files, ...picked]).slice(0, maxFiles))
            event.currentTarget.value = ''
          }} />
        </label>
        {files.length > 0 && <ol className="file-list-wrap">
          {files.map((file, index) => <li className="file-list-item" key={index}>
            <span className="pdf-file-name">{file.name}</span>
            <div className="action-row">
              {maxFiles > 1 && <>
                <button type="button" className="button button-ghost" aria-label={`Move file ${index + 1} up`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                <button type="button" className="button button-ghost" aria-label={`Move file ${index + 1} down`} disabled={index === files.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
              </>}
              <button type="button" className="button button-ghost" aria-label={`Remove file ${index + 1}`} onClick={() => updateFiles(files.filter((_, current) => current !== index))}><Trash2 size={16} /></button>
            </div>
          </li>)}
        </ol>}
        {tool.fields?.length && <div className="tool-settings-card form-grid-2">
          {tool.fields.map((field) => {
            const change = (value: string) => {
              setOptions({ ...options, [field.key]: value })
              setResult(undefined)
              setError('')
            }
            return <label className="form-field" key={field.key}>
              <span>{field.label}</span>
              {field.type === 'select'
                ? <select value={options[field.key]} onChange={(event) => change(event.target.value)}>{field.choices.map((choice) => <option key={choice}>{choice}</option>)}</select>
                : <input type={field.type} value={options[field.key]} required={field.required} placeholder={field.placeholder} onChange={(event) => change(event.target.value)} />}
            </label>
          })}
        </div>}
        {formFields.length > 0 && <div className="tool-settings-card form-grid-2">
          {formFields.map((field) => {
            const value = options[field.key] ?? field.initial
            const change = (next: string) => {
              setOptions({ ...options, [field.key]: next })
              setResult(undefined)
              setError('')
            }
            return <label className="form-field" key={field.key}>
              <span>{field.label}</span>
              {field.choices
                ? <select value={value} onChange={(event) => change(event.target.value)}>{field.choices.map((choice) => <option key={choice} value={choice}>{choice || 'None'}</option>)}</select>
                : <input value={value} onChange={(event) => change(event.target.value)} />}
            </label>
          })}
        </div>}
        <div className="action-row">
          <button className="button button-primary" type="submit" disabled={files.length < minFiles || (slug === 'pdf-forms' && !formFields.length)}>{tool.action}</button>
          {result?.blob && <button type="button" className="button button-ghost" onClick={() => {
            const url = URL.createObjectURL(result.blob!)
            const link = document.createElement('a')
            link.href = url
            link.download = result.filename ?? 'result.pdf'
            link.click()
            window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
          }}><Download size={16} /> Download</button>}
        </div>
      </fieldset>
      {error && <p className="pdf-error" role="alert">{error}</p>}
      <p role="status">{progress || result?.summary || (result?.blob ? 'Your file is ready to download.' : '')}</p>
    </form>
  )
}
