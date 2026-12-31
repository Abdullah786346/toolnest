import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_BYTES, sampleDictionaries } from './compare'
import { referenceReport } from './references'
import type { ReferenceResult } from './references'

export function ReferenceFinder() {
 const [file, setFile] = useState<File|null>(null)
 const [confirmed, setConfirmed] = useState(false)
 const [fields, setFields] = useState<{row:number;name:string}[]>([])
 const [target, setTarget] = useState('')
 const [result, setResult] = useState<ReferenceResult|null>(null)
 const [busy, setBusy] = useState(false)
 const [status, setStatus] = useState('')
 const worker = useRef<Worker|null>(null)
 const input = useRef<HTMLInputElement|null>(null)
 useEffect(() => () => worker.current?.terminate(), [])
 function reset() {
  worker.current?.terminate(); worker.current = null
  setFields([]); setTarget(''); setResult(null); setBusy(false); setStatus('')
 }
 function clear() {
  reset(); setFile(null); setConfirmed(false)
  if (input.current) input.current.value = ''
 }
 function load(f: File) {
  reset()
  if (!f.size || f.size > MAX_BYTES || !/\.csv$/i.test(f.name)) { setStatus('Choose a nonempty UTF-8 dictionary CSV up to 2 MiB.'); return }
  setBusy(true); setStatus('Reading dictionary locally…')
  try {
   const w = new Worker(new URL('./referenceWorker.ts', import.meta.url), {type:'module'})
   worker.current = w
   w.onmessage = (e: MessageEvent<{fields?:{row:number;name:string}[]; result?:ReferenceResult; error?:string}>) => {
    if (worker.current !== w) return
    setBusy(false)
    if (e.data.error) { reset(); setStatus(e.data.error); return }
    if (e.data.fields) { setFields(e.data.fields); setStatus('Dictionary loaded. Select a variable to review.'); }
    if (e.data.result) { setResult(e.data.result); setStatus('Reference scan finished. Review the findings and coverage limits.'); }
   }
   w.onerror = () => { if (worker.current === w) { reset(); setStatus('Could not complete the local check.'); } }
   w.postMessage({file:f})
  } catch { reset(); setStatus('Could not start the local worker.') }
 }
 function scan() {
  if (!worker.current || !target || busy) return
  setResult(null); setBusy(true); setStatus('Scanning supported expressions locally…')
  worker.current.postMessage({targetRow:Number(target)})
 }
 function download() {
  if (!result) return
  const url = URL.createObjectURL(new Blob([referenceReport(result)], {type:'text/csv;charset=utf-8'}))
  const a = document.createElement('a'); a.href=url; a.download='redcap-reference-positions.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <section id="reference-finder" className="blog-card" style={{marginTop:24}}>
  <h2>Find REDCap variable references in one dictionary</h2>
  <p>Find direct references to a selected variable in branching logic and calculated fields before reviewing a proposed rename. This does not evaluate expressions, detect transitive dependencies, or authorize a change.</p>
  <p><strong>Authorized, non-sensitive metadata only.</strong> Never select participant records or sensitive metadata. One original English dictionary CSV, up to 2 MiB and 5,000 field definitions. The same strict dictionary parser is used as for comparison.</p>
  <div className="form-group"><label htmlFor="redcap-reference-file">Dictionary CSV</label><input ref={input} id="redcap-reference-file" type="file" accept=".csv" disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{reset();setFile(e.target.files?.[0]??null);setConfirmed(false)}}/></div>
  <label style={{display:'flex',gap:8,alignItems:'start'}}><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>I confirm this file contains authorized non-sensitive dictionary metadata, not records.</label>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <button type="button" className="button button-primary" disabled={busy||!confirmed||!file} onClick={()=>{if(file&&confirmed)load(file)}}>Load dictionary</button>
   <button type="button" className="button button-ghost" disabled={busy} onClick={()=>{clear();load(new File([sampleDictionaries().current],'fictional-reference.csv'))}}>Try fictional example</button>
   <button type="button" className="button button-ghost" onClick={clear}>{busy?'Cancel and clear':'Clear'}</button>
  </div>
  {fields.length>0&&<div className="form-group"><label htmlFor="redcap-reference-target">Variable to find</label><select id="redcap-reference-target" value={target} disabled={busy} onChange={e=>{setTarget(e.target.value);setResult(null)}}><option value="">Choose a variable</option>{fields.map(f=><option key={f.row} value={f.row}>{f.name} (row {f.row})</option>)}</select><button type="button" className="button button-primary" disabled={!target||busy} onClick={scan}>Find direct references</button></div>}
  <p role="status" aria-live="polite">{status}</p>
  {result&&<div className="article-content"><h3>Reference review</h3><p>Selected data row {result.targetRow}: {result.matches} expression(s) with direct references, {result.incomplete} expression(s) needing manual review, {result.scanned} nonempty supported-column expression(s) scanned.</p>
   {result.matches===0&&<p>No supported direct tokens found. This is not evidence that the variable has no dependencies.</p>}
   <p>Row numbers count nonempty definitions after the CSV header. Only local display includes variable and form names. The report contains positions, column names and counts only.</p>
   <button type="button" className="button button-primary" onClick={download}>Download positional CSV report</button>
   <ul>{result.findings.slice(0,300).map(f=><li key={f.row+f.column} style={{overflowWrap:'anywhere'}}>Row {f.row} · {f.form} / {f.variable} · {f.column}: {f.count} direct token(s){f.incomplete?' · Manual review: unsupported or malformed syntax':''}</li>)}</ul>
   {result.findings.length>300&&<p>First 300 findings displayed; all findings are in the positional CSV.</p>}
  </div>}
  <h3>Coverage and limits</h3><p>Checks exact unquoted [field] and numeric checkbox [field(1)] tokens in branching logic and calculation cells of calc fields. Quoted literals are not searched. Adjacent event/repeat qualifiers, Smart Variables, unsupported tokens and malformed quotes/brackets are marked for review. Other columns, labels/piping, action tags, surveys, alerts, reports, dynamic SQL and project configuration are not examined. This is not full syntax validation or an all-clear.</p>
  <p>Metadata stays in the local worker and display; no REDCap connection, edits or file upload. Clear removes the loaded dictionary and ends the worker. Follow your institution’s security and change approval process.</p>
  <p><Link to="/blog/find-redcap-variable-references-before-renaming">How to find REDCap variable references before renaming a field</Link></p>
 </section>
}
