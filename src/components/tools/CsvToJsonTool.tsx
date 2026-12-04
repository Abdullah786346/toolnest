import { useState } from 'react'
import Papa from 'papaparse'

export function CsvToJsonTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  function convert() {
    setOutput('')
    setError('')
    const { data, errors } = Papa.parse<string[]>(input, { delimiter: ',', skipEmptyLines: 'greedy' })
    if (errors.length) {
      setError(errors[0].message)
      return
    }

    const [header = [], ...rows] = data
    const keys = header.map((value) => value.trim())
    if (!keys.length || keys.some((key) => !key) || new Set(keys).size !== keys.length) {
      setError('The first row must contain unique, nonempty column names.')
      return
    }

    const invalidRow = rows.findIndex((row) => row.length !== keys.length)
    if (invalidRow !== -1) {
      setError(`Data row ${invalidRow + 1} has ${rows[invalidRow].length} fields. The header has ${keys.length}.`)
      return
    }

    const records = rows.map((row) => Object.fromEntries(keys.map((key, index) => [key, row[index]])))
    setOutput(JSON.stringify(records, null, 2))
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
          placeholder={'name,zip\n"Ali, Jr.",00501'}
          onChange={(event) => { setInput(event.target.value); setOutput(''); setError('') }} />
      </div>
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
