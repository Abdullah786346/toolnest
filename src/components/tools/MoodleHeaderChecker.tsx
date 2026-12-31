import { useState } from 'react'
import { Link } from 'react-router-dom'
import { checkHeader, headerLine, EXAMPLE, HEADER_LIMIT } from './moodleHeader'
import type { HeaderResult } from './moodleHeader'

export function MoodleHeaderChecker() {
  const [input, setInput] = useState('')
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',')
  const [result, setResult] = useState<HeaderResult | null>(null)
  const [error, setError] = useState('')

  function reset() { setResult(null); setError('') }
  function run() {
    reset()
    try { setResult(checkHeader(input, delimiter)) }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Unable to check this header.') }
  }

  return (
    <section id="moodle-header-checker" className="dev-tool-container" aria-labelledby="moodle-header-title" style={{ marginTop: '2rem' }}>
      <h2 id="moodle-header-title">Moodle Upload Users CSV Header Checker</h2>
      <p>Check numbered enrolment columns against Moodle 5.1 conventions. Paste only the first header line, never student names, records, or passwords. This separate read-only mode does not send your input to a server.</p>
      <div className="form-field">
        <label htmlFor="moodle-delimiter">Header delimiter</label>
        <select id="moodle-delimiter" value={delimiter}
          onChange={event => { setDelimiter(event.target.value as ',' | ';' | '\t'); reset() }}>
          <option value=",">Comma</option><option value=";">Semicolon</option><option value={'\t'}>Tab</option>
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="moodle-header-input">One CSV header line only</label>
        <textarea id="moodle-header-input" className="code-textarea" rows={2} maxLength={HEADER_LIMIT} spellCheck={false} autoComplete="off"
          value={input} placeholder={EXAMPLE}
          onChange={event => {
            reset()
            const value = event.target.value
            if (/[\r\n]/.test(value)) { setInput(''); setError('Multiple lines rejected. Paste only the header.'); return }
            setInput(value)
          }}
          onPaste={event => {
            event.preventDefault()
            reset()
            const value = event.clipboardData.getData('text/plain')
            try { setInput(headerLine(value)) }
            catch (issue) { setInput(''); setError(issue instanceof Error ? issue.message : 'Paste only one header line.') }
          }}
          onDrop={event => { event.preventDefault(); reset(); setError('Drag-and-drop is disabled. Paste only the first header line.') }} />
      </div>
      <div className="action-row">
        <button type="button" className="button button-primary" disabled={!input.trim()} onClick={run}>Check Moodle headers</button>
        <button type="button" className="button button-ghost" onClick={() => { setInput(EXAMPLE); setDelimiter(','); reset() }}>Try fictional example</button>
        <button type="button" className="button button-ghost" onClick={() => { setInput(''); reset() }}>Clear header</button>
      </div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      {result && <div role="status" aria-live="polite">
        <h3>Header review</h3>
        <p>{result.count} columns · {result.findings.length} findings</p>
        {result.findings.length ? <ul>{result.findings.map((finding, index) => <li key={index}>Column {finding.column}: {finding.message}</li>)}</ul> : <p>No findings in the supported header checks. This is not a validity guarantee.</p>}
        <h3>Numbered course groups</h3>
        {result.groups.length ? <ul>{result.groups.map(group => <li key={group.suffix}>Suffix {group.suffix}: {group.columns.map(column => column.field + ' (column ' + column.column + ')').join(', ')}</li>)}</ul> : <p>No supported numbered course columns found.</p>}
      </div>}
      <p>This checker does not check course names, roles, user accounts, custom profile fields, permissions, row contents, or site configuration. It never edits your file or connects to Moodle. Review your institution’s import settings and preview before confirming.</p>
      <p><Link to="/blog/check-moodle-user-upload-csv-headers">Read the Moodle CSV header guide and worked examples</Link>.</p>
    </section>
  )
}
