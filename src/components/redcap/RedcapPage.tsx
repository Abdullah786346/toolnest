import { useEffect,useRef,useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_BYTES,positionReport,sampleDictionaries } from './compare'
import type { Result } from './compare'
import { ReferenceFinder } from './ReferenceFinder'

export function RedcapPage(){
 const [current,setCurrent]=useState<File|null>(null)
 const [draft,setDraft]=useState<File|null>(null)
 const [confirmed,setConfirmed]=useState(false)
 const [demoMode,setDemoMode]=useState(false)
 const [result,setResult]=useState<Result|null>(null)
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('')
 const worker=useRef<Worker|null>(null)
 const currentInput=useRef<HTMLInputElement|null>(null)
 const draftInput=useRef<HTMLInputElement|null>(null)
 useEffect(()=>()=>worker.current?.terminate(),[])
 function clear(){
  worker.current?.terminate();worker.current=null;setCurrent(null);setDraft(null);setConfirmed(false);setResult(null);setDemoMode(false);setBusy(false);setStatus('')
  if(currentInput.current)currentInput.current.value=''
  if(draftInput.current)draftInput.current.value=''
 }
 function inspect(a:File,b:File,synthetic=false){
  if(busy)return
  if([a,b].some(f=>!f.size||f.size>MAX_BYTES||!/\.csv$/i.test(f.name))){setStatus('Select two non-empty UTF-8 .csv dictionary exports of at most 2 MiB each.');return}
  setResult(null);setDemoMode(synthetic);setBusy(true);setStatus('Comparing metadata locally…')
  try{
   const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'})
   worker.current=w
   w.onmessage=(event:MessageEvent<{result?:Result;error?:string}>)=>{if(worker.current!==w)return;const d=event.data;w.terminate();worker.current=null;setBusy(false);setResult(d.result??null);setStatus(d.error||'Comparison finished. Review every change with your project administrator.')}
   w.onerror=()=>{if(worker.current!==w)return;w.terminate();worker.current=null;setBusy(false);setStatus('Could not complete the local comparison.')}
   w.postMessage({current:a,draft:b})
  }catch{setBusy(false);setStatus('This browser could not start the local comparison worker.')}
 }
 function demo(){
  const s=sampleDictionaries()
  setCurrent(null);setDraft(null);setConfirmed(false);if(currentInput.current)currentInput.current.value='';if(draftInput.current)draftInput.current.value=''
  inspect(new File([s.current],'synthetic-current.csv'),new File([s.draft],'synthetic-draft.csv'),true)
 }
 function download(){
  if(!result)return
  const url=URL.createObjectURL(new Blob([positionReport(result)],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='redcap-dictionary-position-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="page-wrap blog-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/category/developer-tools">Developer Tools</Link><span>/ REDCap dictionary compare</span></nav>
  <div className="page-intro"><div className="eyebrow">METADATA CHANGE REVIEW</div><h1>REDCap data dictionary comparison tool</h1><p>Compare current and draft REDCap CSV data dictionaries by variable name to identify fields added, removed or changed, choice-code differences, and branching or validation changes before an import.</p><p>For authorized project designers reviewing non-sensitive metadata only. This independent, read-only tool does not access REDCap, compare participant records, or approve imports.</p></div>
  <p><a href="#reference-finder">Review direct variable references in one dictionary instead</a></p>
  <section className="blog-card"><h2>Select two metadata dictionary exports</h2>
   <p><strong>Do not select participant/record exports, identifiers, sensitive metadata, or clinical information.</strong> Use only authorized, non-sensitive REDCap data dictionary CSV files. Each file may contain up to 5,000 definitions and must be UTF-8, at most 2 MiB.</p>
   <div className="form-group"><label htmlFor="redcap-current">Current dictionary (.csv)</label><input id="redcap-current" type="file" accept=".csv" ref={currentInput} disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{setCurrent(e.target.files?.[0]??null);setConfirmed(false);setResult(null);setStatus('')}}/></div>
   <div className="form-group"><label htmlFor="redcap-draft">Draft dictionary (.csv)</label><input id="redcap-draft" type="file" accept=".csv" ref={draftInput} disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{setDraft(e.target.files?.[0]??null);setConfirmed(false);setResult(null);setStatus('')}}/></div>
   <label style={{display:'flex',alignItems:'start',gap:8}}><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>I confirm both files are authorized non-sensitive metadata dictionaries, not participant records.</label>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
    <button type="button" className="button button-primary" disabled={busy||!confirmed||!current||!draft} onClick={()=>{if(confirmed&&current&&draft)inspect(current,draft)}}>Compare dictionaries</button>
    <button type="button" className="button button-ghost" disabled={busy} onClick={demo}>Try fictional example</button>
    {busy?<button type="button" className="button button-ghost" onClick={()=>{worker.current?.terminate();worker.current=null;setBusy(false);setStatus('Comparison canceled.')}}>Cancel</button>:<button type="button" className="button button-ghost" onClick={clear}>Clear</button>}
   </div><p role="status" aria-live="polite">{status}</p>
   <p>Files are read in a browser worker. This comparator sends neither filenames nor dictionary content to a server and never edits the originals. It recognizes the standard English REDCap export headers; unknown, duplicate or incomplete headers, duplicate variable names and malformed rows are rejected. Use your institution's approved handling practices.</p>
  </section>
  {result&&<section className="article-content" style={{marginTop:24}}><h2>{demoMode?'Fictional example result':'Comparison result'}</h2>
   <p>Current: {result.currentCount} fields · Draft: {result.draftCount} fields</p><p><strong>{result.added} added · {result.removed} removed · {result.changed} changed · {result.unchanged} unchanged</strong> (among shared metadata columns).</p>
   {result.reordered&&<p>Common variable order differs. Review the instrument layout separately; row movement is not classified as field deletion or addition.</p>}
   {(result.currentOnlyHeaders.length>0||result.draftOnlyHeaders.length>0)&&<p>Export column sets differ. Compared shared columns only. Current-only: {result.currentOnlyHeaders.join(', ')||'none'}; draft-only: {result.draftOnlyHeaders.join(', ')||'none'}.</p>}
   <p>Data row numbers count nonempty definitions after the header, not physical text lines. Variable names are visible locally below; CSV omits all filenames, names and raw values.</p>
   <button type="button" className="button button-primary" onClick={download}>Download positional CSV report</button>
   {result.ambiguousChoices>0&&<details open><summary>{result.ambiguousChoices} variable(s) have unsupported or ambiguous choice syntax</summary><ul>{result.choiceWarnings.slice(0,200).map(w=><li key={w.variable} style={{overflowWrap:'anywhere'}}>{w.variable}: current row {w.currentRow??'—'}, draft row {w.draftRow??'—'}. Review the original choice definitions.</li>)}</ul>{result.choiceWarnings.length>200&&<p>First 200 shown; all positions are in the CSV.</p>}</details>}
   {result.changes.length===0&&<p>No field-definition differences detected in the shared supported columns. This is not an import validation.</p>}
   {result.changes.slice(0,300).map(c=><details className="blog-card" key={c.variable} style={{overflowWrap:'anywhere',marginTop:8}}><summary>{c.kind}: {c.variable} (current {c.currentRow??'—'} → draft {c.draftRow??'—'})</summary>{c.columns.length>0&&<p>Changed columns: {c.columns.join(', ')}</p>}{c.choices&&(c.choices.ambiguous?<p>Choice syntax could not be reliably interpreted. Review raw definitions in the source project.</p>:<p>Choice codes added: {c.choices.added}; removed: {c.choices.removed}; existing-code labels changed: {c.choices.labelsChanged}; common-code order changed: {c.choices.orderChanged?'yes':'no'}. {c.choices.formattingOnly?'Only formatting differs under the simple choice parser; review the original.':''}</p>)}{c.kind==='Removed'&&<p>Present only in current metadata. This does not establish record loss or a rename.</p>}</details>)}
   {result.changes.length>300&&<p>The first 300 field changes are shown. All change positions are available in the CSV.</p>}
  </section>}
  <ReferenceFinder/>
  <section className="article-content" style={{marginTop:24}}><h2>How the dictionary comparison works</h2><p>Fields are matched by their exact variable names, regardless of row order. The tool reports differences across supported metadata columns, including field type, form, label, validation bounds, required status, choices/calculation text, branching logic and annotations. Form moves or naming changes require human review. It never interprets branching logic or evaluates a calculation.</p><p>For radio, checkbox and dropdown choices, the simple parser compares textual codes and labels separated by commas and pipes. It preserves code identity and reports added/removed codes, label changes and common-code reorder. Duplicate or ambiguous syntax receives a warning instead of a guessed repair. If a choice field becomes a different type, the type and definition changes are reported rather than equating the old and new choices.</p><h2>Frequently asked questions</h2><h3>Can this identify a renamed field?</h3><p>No. A different variable name is reported as an addition and a removal; only the project designer can confirm a rename.</p><h3>Does a row reorder count as removed fields?</h3><p>No. The comparison matches variable names and separately notes changes in the common field order.</p><h3>Does this ensure my REDCap import will succeed?</h3><p>No. Review changes in an approved test project and use your institution's documented approval process. This does not assess existing records or data loss.</p><h3>Can I compare exported participant records?</h3><p>No. Use only authorized, non-sensitive metadata dictionary exports. The checker is not designed to process participant records.</p><p><Link to="/blog/compare-redcap-data-dictionaries">How to compare two REDCap data dictionaries before importing changes</Link> · <a href="https://health.uconn.edu/clinical-research-center/wp-content/uploads/sites/50/2026/09/REDCap-DataDictionaryGuide.pdf">UConn REDCap dictionary guide</a></p></section>
 </div>
}
