import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {MAX_FILES,MAX_TOTAL,SAMPLE,reportCSV} from './check'
import type {Report} from './check'
export function IIIFPage(){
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
  if(files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_TOTAL){setStatus('Choose up to 6 files and 8 MiB in total.');return}
  setReports([]);setDemo(synthetic);setBusy(true);setStatus('Checking manifest structure locally…')
  try{
   const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});worker.current=w
   w.onmessage=(event:MessageEvent<{reports?:Report[];complete?:boolean;error?:string}>)=>{
    if(w!==worker.current)return
    const d=event.data;if(d.reports)setReports(d.reports)
    setStatus(d.error||(d.complete?'Preflight finished. Review the results before publishing.':(d.reports?.length??0)+' of '+files.length+' files checked.'))
    if(d.error||d.complete){w.terminate();worker.current=null;setBusy(false)}
   }
   w.onerror=()=>{if(w!==worker.current)return;w.terminate();worker.current=null;setBusy(false);setStatus('Local preflight failed. Try a smaller batch.')}
   w.postMessage(files)
  }catch{setBusy(false);setStatus('This browser could not start the local preflight worker.')}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([reportCSV(reports)],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='iiif-positional-preflight.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="page-wrap blog-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/category/developer-tools">Developer Tools</Link><span>/ IIIF manifest checker</span></nav>
  <div className="page-intro"><div className="eyebrow">DIGITAL COLLECTIONS PREFLIGHT</div><h1>IIIF Presentation 3 manifest JSON checker</h1><p>Check local IIIF Presentation 3 Manifest files before publishing. Review Canvas IDs, spatial or temporal dimensions, embedded Annotation Page positions and simple annotation target mismatches, without fetching images or linked resources.</p><p>This is an independent, limited preflight, not the official IIIF validator or a complete JSON-LD or specification conformance check.</p></div>
  <section className="blog-card"><h2>Select local manifest JSON files</h2><div style={{border:'2px dashed var(--line)',padding:24,borderRadius:12,textAlign:'center'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();inspect(Array.from(e.dataTransfer.files))}}>
    <input ref={input} aria-label="Select local IIIF manifest JSON files" type="file" accept=".json,.jsonld,application/json,application/ld+json" multiple disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{inspect(Array.from(e.target.files||[]));e.target.value=''}}/><p>Or drag and drop local files here.</p></div>
   <p>Up to 6 UTF-8 .json or .jsonld files, 2 MiB each, 8 MiB total. Per file: 500 Canvas positions, 2,000 page positions, 10,000 annotation positions and 300 displayed findings. Limits are reported as partial checks. Use only files you are authorised to inspect.</p><p>The checker reads JSON locally in a browser worker. It does not send files, filenames, IDs, labels or URLs to a server, does not load linked contexts, images or annotation resources, and never modifies the originals.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button type="button" className="button button-ghost" disabled={busy} onClick={()=>{if(input.current)input.current.value='';inspect([new File([SAMPLE],'fictional-manifest.json')],true)}}>Try fictional example</button>{busy?<button type="button" className="button button-ghost" onClick={cancel}>Cancel</button>:reports.length>0&&<><button type="button" className="button button-primary" onClick={download}>Download positional CSV report</button><button type="button" className="button button-ghost" onClick={()=>{setReports([]);setStatus('');setDemo(false);if(input.current)input.current.value=''}}>Clear</button></>}</div><p role="status" aria-live="polite">{status}</p>
  </section>
  {reports.length>0&&<section className="article-content" style={{marginTop:24}}><h2>{demo?'Fictional example result':'Preflight reports'}</h2><p>Positions are 1-based: file selection order, Manifest items (Canvas), page position within the listed Canvas section, and page item (annotation). The report lists only these locations and fixed diagnostic codes, never raw URLs, IDs, labels or filenames.</p>
   {reports.map(r=><article className="blog-card" key={r.file} style={{marginBottom:16}}><h3>File {r.file}: {r.state==='not checked'?'Not checked':r.partial?'Partial check':'Scoped preflight completed'}</h3><p>Canvas positions: {r.canvases} · Page positions: {r.pages} ({r.embeddedPages} embedded) · Annotation positions: {r.annotations}</p><p>Simple targets compared: {r.targetsChecked} · Matching containing Canvas: {r.targetsMatched} · Annotation bodies not checked: {r.bodiesNotChecked}</p><p><strong>{r.errors} local errors · {r.reviews} review findings · {r.unchecked} unchecked findings</strong></p>{!r.issues.length&&<p>No issues detected in the supported checks. Bodies, services, external resources, selectors and complete IIIF conformance are not verified.</p>}
    <ul>{r.issues.map((i,k)=><li key={k}><strong>{i.status}: {i.code}</strong> {i.canvas?' · Canvas '+i.canvas:''}{i.section?' / '+i.section:''}{i.page?' / page '+i.page:''}{i.annotation?' / annotation '+i.annotation:''} — {i.message}</li>)}</ul>{r.issuesTruncated&&<p>Only the first 300 findings are listed in the page and CSV; the summary counters include all findings encountered within scan limits.</p>}</article>)}
  </section>}
  <section className="article-content" style={{marginTop:24}}><h2>What this local IIIF preflight checks</h2><p>It recognises Presentation 3 Manifest documents with the standard context and checks selected structural IDs within each file. A Canvas can have positive integer width and height together, a positive duration in seconds, or both. Temporal-only audio Canvases do not need spatial dimensions.</p><p>Embedded Annotation Pages in Canvas <code>items</code> and <code>annotations</code> are inspected. A direct target URI is compared by its exact base before the fragment. A simple SpecificResource source URI or source object with an ID can be compared too. The checker does not validate fragment coordinates, selector semantics, ranges, extension contexts or any body content. Cross-Canvas matches are review findings, not definitive global errors.</p>
   <h2>What it cannot validate</h2><p>Referenced pages, image services, body resources, external links, complex targets, inaccessible files and Presentation 2 or 4 are not fully checked. JSON parsing is not duplicate-key or JSON-LD validation. Use the official IIIF specification, an appropriate full validator and your intended viewer in your approved publishing workflow. Do not publish or share private drafts solely to test them.</p>
   <h2>Frequently asked questions</h2><h3>Can I check multiple local manifests?</h3><p>Yes. The checker reports each file independently; IDs reused across separate files are not flagged as duplicates.</p><h3>Does an annotation target fragment need to be removed?</h3><p>No. A fragment can specify a region or time interval. The checker compares the exact base URI only and does not validate the region or interval.</p><h3>Is this a complete IIIF validator?</h3><p>No. The results are a local preflight for a limited subset and do not guarantee conformance or viewer compatibility.</p><p><Link to="/blog/check-local-iiif-manifest-json">How to check a local IIIF Manifest JSON before publishing</Link> · <a href="https://iiif.io/api/presentation/3.0/">Official IIIF Presentation 3 specification</a></p></section>
 </div>
}
