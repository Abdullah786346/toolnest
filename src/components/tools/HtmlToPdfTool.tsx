import { useRef, useState } from 'react'
import DOMPurify from 'dompurify'

export function HtmlToPdfTool() {
  const [html, setHtml] = useState('')
  const [preview, setPreview] = useState('')
  const [ready, setReady] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)

  function generatePreview() {
    const content = DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['main', 'section', 'article', 'div', 'p', 'br', 'hr', 'span', 'h1', 'h2', 'h3', 'h4',
        'h5', 'h6', 'strong', 'b', 'em', 'i', 'blockquote', 'pre', 'code', 'ol', 'ul', 'li',
        'dl', 'dt', 'dd', 'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td'],
      ALLOWED_ATTR: ['colspan', 'rowspan', 'scope', 'lang', 'dir'],
    })
    const document = `<!doctype html><html lang="en"><head><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
      <title>HTML document</title>
      <style>body{font:16px/1.5 system-ui,sans-serif;color:#182222;margin:24px;overflow-wrap:anywhere}
      table{border-collapse:collapse} td,th{border:1px solid #aaa;padding:6px}
      pre{white-space:pre-wrap}@media print{body{margin:0}}</style></head><body>${content}</body></html>`
    if (document !== preview) setReady(false)
    setPreview(document)
  }

  return <div className="tool-functional-container pdf-workspace">
    <label className="form-field">
      <span>HTML source</span>
      <textarea rows={12} value={html} onChange={(event) => setHtml(event.target.value)} placeholder="<h1>My document</h1>" />
    </label>
    <div className="action-row">
      <button className="button button-primary" type="button" disabled={!html.trim()} onClick={generatePreview}>Create print preview</button>
      <button className="button button-ghost" type="button" disabled={!ready} onClick={() => frame.current?.contentWindow?.print()}>Print or save as PDF</button>
    </div>
    <p>Choose Save as PDF in your browser’s print dialog. The preview supports headings, paragraphs, lists and tables.</p>
    {preview && <iframe className="html-pdf-preview" ref={frame} title="HTML print preview"
      sandbox="allow-same-origin allow-modals" srcDoc={preview} onLoad={() => setReady(true)} />}
  </div>
}
