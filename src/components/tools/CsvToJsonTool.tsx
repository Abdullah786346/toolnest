import { useState } from 'react'
import Papa from 'papaparse'
import { createCsvCollector } from './csvToJsonCore'

export function CsvToJsonTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  function convert() {
    setOutput('')
    setError('')
    const collector = createCsvCollector(input)
    try {
      Papa.parse<string[]>(input, {
        delimiter: ',',
        skipEmptyLines: false,
        dynamicTyping: false,
        step: ({ data, errors, meta }, parser) => {
          collector.add(data, meta.cursor, meta.linebreak, errors[0]?.message)
          if (collector.error) parser.abort()
        },
      })
      const result = collector.finish()
      setError(result.error)
      setOutput(result.output)
    } catch {
      setError('Could not parse the CSV input.')
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([output], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'converted.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
  }

  return (
    <div className="dev-tool-container">
      <div className="form-field">
        <label htmlFor="csv-input">CSV with a header row</label>
        <textarea id="csv-input" className="code-textarea" value={input}
          placeholder={'name,zip\n"Ali, Jr.",00501\n,'}
          onChange={(event) => { setInput(event.target.value); setOutput(''); setError('') }} />
      </div>
      <p>Entirely blank separator lines are skipped. Explicit empty fields, including a quoted empty value in a one-column file, are kept. Use consistent line endings and a comma delimiter.</p>
      <div className="action-row">
        <button type="button" className="button button-primary" disabled={!input.trim()} onClick={convert}>Convert to JSON</button>
        {output && <button type="button" className="button button-ghost" onClick={download}>Download JSON</button>}
      </div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      {output && <div className="form-field">
        <label htmlFor="csv-output">JSON output</label>
        <textarea id="csv-output" className="code-textarea" value={output} readOnly />
      </div>}
    </div>
  )
}
