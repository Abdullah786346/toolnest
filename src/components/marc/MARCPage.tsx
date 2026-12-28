import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {MAX_FILES,MAX_TOTAL,SAMPLE,reportCSV} from './check'
import type {Report,Code} from './check'
const labels:Record<Code,string>={FILE_TYPE:'Choose an XML file.',FILE_SIZE:'Empty or oversized file.',FILE_READ_FAILED:'Local file could not be read.',INVALID_XML:'Malformed, unsafe or unsupported XML structure or encoding.',UNSUPPORTED_ROOT:'Expected a MARCXML record or collection in the MARC21 namespace.',UNSUPPORTED_RECORD:'Record type or structure is outside the supported subset.',NO_856:'No 856 field; review local policy.',NO_U:'No $u in this 856; other access details may be intentional.',EMPTY_U:'URI subfield is empty.',REPEATED_U:'Same trimmed URI already occurred in this record; review context.',MALFORMED_HTTP:'HTTP(S) value looks malformed; inspect the original.',OTHER_SCHEME:'Other URI scheme; syntax not assessed.',UNRECOGNIZED_URI:'No recognizable URI scheme; review.',COMPLEX_U:'Nested markup; URI not assessed.',SCAN_LIMIT:'Scan limit reached; remaining data not checked.'}
export function MARCPage(){
 const [reports,setReports]=useState<Report[]>([])
 const [status,setStatus]=useState('')
 const [busy,setBusy]=useState(false)
 const [demo,setDemo]=useState(false)
 const worker=useRef<Worker|null>(null)
 const input=useRef<HTMLInputElement|null>(null)
 useEffect(()=>()=>worker.current?.terminate(),[])
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);setStatus('Cancelled. Completed file reports are retained.')}
 function inspect(files:File[],synthetic=false){
  if(busy||!files.length)return
  if(files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_TOTAL){setStatus('Choose up to 6 files and 16 MiB in total.');return}
  setReports([]);setDemo(synthetic);setBusy(true);setStatus('Checking MARCXML locally…')
  try{
   const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});worker.current=w
   w.onmessage=(event:MessageEvent<{reports?:Report[];complete?:boolean;error?:string}>)=>{
    if(w!==worker.current)return
    const d=event.data;if(d.reports)setReports(d.reports)
    setStatus(d.error||(d.complete?'Preflight finished. Review the results before importing.':(d.reports?.length??0)+' of '+files.length+' files checked.'))
    if(d.error||d.complete){w.terminate();worker.current=null;setBusy(false)}
   }
   w.onerror=()=>{if(w!==worker.current)return;w.terminate();worker.current=null;setBusy(false);setStatus('Local preflight failed. Try a smaller batch.')}
   w.postMessage(files)
  }catch{setBusy(false);setStatus('This browser could not start the local preflight worker.')}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([reportCSV(reports)],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='marc856-positional-audit.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="page-wrap blog-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/category/developer-tools">Developer Tools</Link><span>/ MARCXML 856 auditor</span></nav>
  <div className="page-intro"><div className="eyebrow">LIBRARY METADATA PREFLIGHT</div><h1>MARCXML 856 Link Field Auditor</h1><p>Check local MARCXML bibliographic exports for missing 856 fields, missing or empty $u subfields, repeated URI values within a record and malformed-looking HTTP(S) links before import.</p><p>Independent, read-only review aid. No link requests, schema validation or automatic deletion.</p></div>
  <section className="blog-card"><h2>Select local MARCXML files</h2><div style={{border:'2px dashed var(--line)',padding:24,borderRadius:12,textAlign:'center'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();inspect(Array.from(e.dataTransfer.files))}}>
   <input ref={input} aria-label="Select local MARCXML files" type="file" accept=".xml,application/xml,text/xml" multiple disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{inspect(Array.from(e.target.files||[]));e.target.value=''}}/><p>Or drag and drop local files here.</p></div>
   <p>Up to 6 UTF-8 .xml files, 4 MiB each, 16 MiB in total. Each file is limited to 5,000 records, 50,000 datafields, 100,000 XML elements and 300 displayed findings. Excess structures are refused or marked partial. Use only exports you are authorized to inspect.</p><p>The checker processes files in a local browser worker. It never sends file content, names or links to a server, resolves external entities, opens links or changes source records. DOCTYPE and ENTITY declarations are refused.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button type="button" className="button button-ghost" disabled={busy} onClick={()=>{if(input.current)input.current.value='';inspect([new File([SAMPLE],'fictional-marc.xml')],true)}}>Try fictional example</button>{busy?<button type="button" className="button button-ghost" onClick={cancel}>Cancel</button>:reports.length>0&&<><button type="button" className="button button-primary" onClick={download}>Download positional CSV report</button><button type="button" className="button button-ghost" onClick={()=>{setReports([]);setStatus('');setDemo(false);if(input.current)input.current.value=''}}>Clear</button></>}</div><p role="status" aria-live="polite">{status}</p>
  </section>
  {reports.length>0&&<section className="article-content" style={{marginTop:24}}><h2>{demo?'Fictional example result':'Preflight reports'}</h2><p>Positions are 1-based: file selection order, record, datafield (including non-856 datafields), and subfield within that datafield. No titles, filenames, record IDs or URI values are included in these reports.</p>
   {reports.map(r=><article className="blog-card" key={r.file} style={{marginBottom:16}}><h3>File {r.file}: {r.state==='not checked'?'Not checked':r.state==='partial'?'Partial check':'Scoped review completed'}</h3><p>Records encountered: {r.records} · 856 fields checked: {r.fields} · $u positions checked: {r.uris} · Other schemes not assessed: {r.otherSchemes}</p><p><strong>{r.findings} findings</strong></p>{!r.issues.length&&<p>No review findings in the supported checks. This does not verify access, coverage or MARC validity.</p>}
    <ul>{r.issues.map((i,k)=><li key={k}><strong>{i.code}</strong>{i.record?' · record '+i.record:''}{i.field?' / datafield '+i.field:''}{i.subfield?' / subfield '+i.subfield:''} — {labels[i.code]}</li>)}</ul>{r.truncated&&<p>Only the first 300 findings appear in the page and CSV; the summary counts all findings encountered.</p>}</article>)}
  </section>}
  <section className="article-content" style={{marginTop:24}}><h2>How to review MARC 856 links before import</h2><p>856 describes electronic location and access. Subfield $u contains a URI, but not every bibliographic record needs an electronic location; an 856 can also contain other access details. Review missing fields and empty values against the local cataloging policy. Repeated trimmed URI values are flagged only within a single record, not across files or records. Repeated fields can be intentional.</p>
  <h2>Supported files and limitations</h2><p>Use UTF-8 MARCXML records or collections in the Library of Congress MARC21 slim namespace. Explicit non-bibliographic record types are not checked; an absent type is treated as potentially bibliographic, not verified. HTTP(S) checks look for suspicious syntax only. Other URI schemes are not assessed. This restricted parser may reject otherwise valid XML constructs; it is not an XSD, semantic MARC, link availability or access checker.</p>
  <h2>Frequently asked questions</h2><h3>Does every record need an 856 field?</h3><p>No. Missing 856 is a review finding, not a universal requirement.</p><h3>Can 856 and $u repeat?</h3><p>Yes. Review repeated values in context; do not remove them automatically.</p><h3>Does this tool test broken or inaccessible links?</h3><p>No. No URI is fetched or clicked. HTTP syntax checks do not establish availability or permissions.</p><h3>Does the auditor validate MARCXML against the XSD?</h3><p>No. Use your institution's approved MARC validation and import workflow for full checks.</p><p><Link to="/blog/check-marc-856-links-before-import">How to check missing and duplicate MARC 856 links before import</Link> · <a href="https://www.loc.gov/marc/bibliographic/bd856.html">Library of Congress MARC 856 documentation</a> · <Link to="/tools/iiif-manifest-checker">IIIF manifest checker</Link></p></section>
 </div>
}
