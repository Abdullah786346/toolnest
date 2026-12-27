import { useEffect,useRef,useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_FILES,MAX_TOTAL,reportCSV,sampleZip } from './check'
import type { Report } from './check'
export function ShapefilePage(){
 const [reports,setReports]=useState<Report[]>([])
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('')
 const worker=useRef<Worker|null>(null)
 useEffect(()=>()=>worker.current?.terminate(),[])
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);setStatus('Cancelled. Any completed reports are retained.')}
 function inspect(files:File[]){
  if(busy||!files.length)return
  if(files.length>MAX_FILES||files.reduce((sum,f)=>sum+f.size,0)>MAX_TOTAL){setStatus('Choose up to 8 ZIP files and at most 512 MiB in total.');return}
  setReports([]);setBusy(true);setStatus('Inspecting ZIP metadata locally…')
  try{
   const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'})
   worker.current=w
   w.onmessage=(event:MessageEvent<{reports?:Report[];complete?:boolean;error?:string}>)=>{if(worker.current!==w)return;const d=event.data;if(d.reports)setReports(d.reports);setStatus(d.error||(d.complete?'Directory inspection finished. Review issues before publishing.':(d.reports?.length??0)+' of '+files.length+' archives inspected.'));if(d.error||d.complete){w.terminate();worker.current=null;setBusy(false)}}
   w.onerror=()=>{if(worker.current!==w)return;w.terminate();worker.current=null;setBusy(false);setStatus('Local inspection failed. Try a smaller batch.')}
   w.postMessage(files)
  }catch{setBusy(false);setStatus('This browser could not start the inspection worker.')}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([reportCSV(reports)],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='shapefile-zip-package-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="page-wrap blog-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/category/developer-tools">Developer Tools</Link><span>/ Shapefile ZIP checker</span></nav>
  <div className="page-intro"><div className="eyebrow">GIS PACKAGE PREFLIGHT</div><h1>Shapefile ZIP package checker</h1><p>Check ZIP archives before uploading shapefiles to ArcGIS Online. Look for missing SHP, SHX, DBF and PRJ components, mismatched names, duplicate paths, nested folders and empty components, without extracting spatial data.</p><p>This independent, read-only checker uses a conservative ArcGIS Online package profile. It is not an Esri service or geometry validator.</p></div>
  <section className="blog-card"><h2>Select ZIP archives</h2><div style={{border:'2px dashed var(--line)',padding:24,borderRadius:12,textAlign:'center'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();inspect(Array.from(e.dataTransfer.files))}}>
   <input aria-label="Select shapefile ZIP archives" type="file" accept=".zip" multiple disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{inspect(Array.from(e.target.files||[]));e.target.value=''}}/><p>Or drag and drop ZIP archives here.</p></div>
   <p>Up to 8 archives, 256 MiB each, 512 MiB total; 4,000 entries and 4 MiB of central directory per archive. Standard single-disk ZIP32 files with ASCII or UTF-8 filenames, stored or Deflate entries only. Encrypted and ZIP64 archives are not checked.</p>
   <p>Only ZIP directory and header metadata are read. No payload is decompressed, no coordinates or attribute records are opened, and the checker does not send file contents or names to a server.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button className="button button-ghost" type="button" disabled={busy} onClick={()=>inspect([new File([sampleZip()],'synthetic-package-only.zip')])}>Try synthetic package sample</button>
   {busy?<button type="button" className="button button-ghost" onClick={cancel}>Cancel</button>:reports.length>0&&<><button type="button" className="button button-primary" onClick={download}>Download positional CSV report</button><button type="button" className="button button-ghost" onClick={()=>{setReports([]);setStatus('')}}>Clear</button></>}</div>
   <p>The sample contains dummy one-byte entries, not valid shapefiles. Do not upload it to a GIS service.</p><p role="status" aria-live="polite">{status}</p>
  </section>
  {reports.length>0&&<section className="article-content" style={{marginTop:24}}><h2>Reports by archive</h2><p>Archive and layer positions identify the rows in the CSV, which omits names and paths. Names are shown locally below.</p>
   {reports.map(r=><article className="blog-card" key={r.id} style={{overflowWrap:'anywhere',marginBottom:16}}><h3>Archive {r.id}: {r.name}</h3>{r.error?<p><strong>Not checked:</strong> {r.error}</p>:<>
    <p>{r.entries} directory entries · {r.layers.length} potential layer groups</p>
    {r.issues.length>0&&<ul>{r.issues.map(i=><li key={i}>{i}</li>)}</ul>}
    {r.layers.slice(0,200).map(l=><details key={l.id}><summary>Layer {l.id}: {l.stem} · {l.missing.length||l.issues.length||r.issues.length?'Review required':'No package issues detected'}</summary><p>Listed: {l.parts.map(e=>'.'+e).join(', ')}</p>{l.missing.length>0&&<p><strong>Missing for profile:</strong> {l.missing.map(e=>'.'+e).join(', ')}</p>}{l.issues.length>0&&<ul>{l.issues.map(i=><li key={i}>{i}</li>)}</ul>}{!l.cpg&&<p>.cpg not listed (optional; check encoding needs in GIS).</p>}</details>)}
    {r.layers.length>200&&<p>Showing the first 200 groups. All group positions are included in the CSV.</p>}
    {!r.issues.length&&r.layers.length>0&&r.layers.every(l=>!l.missing.length&&!l.issues.length)&&<p><strong>No package issues detected under this profile.</strong> That is not a guarantee of successful upload.</p>}
   </>}</article>)}
  </section>}
  <section className="article-content" style={{marginTop:24}}><h2>What belongs in a shapefile ZIP?</h2><p>A shapefile normally requires matching .shp geometry, .shx index and .dbf attribute files. The ArcGIS Online shapefile reference also specifies .prj and recommends storing the files directly in the ZIP root. Some publishing workflows describe a conditional exception for missing .prj; this checker flags it conservatively rather than assuming the data's coordinate extent.</p><p>Multiple complete layers can be in one ZIP, but each group must have its own matching file stem. .cpg is optional and describes character encoding. The checker reports exact same-stem, same-folder groups separately and does not assume differently cased names are interchangeable.</p><h2>What this tool cannot verify</h2><p>CRC checks, compressed payload integrity, geometry, projections, attribute schemas or counts, coordinate extent, and actual publishing limits are outside the directory-only check. Open the complete dataset in trusted GIS software and follow current ArcGIS documentation before uploading. Never rename or create an empty missing companion file to bypass a warning.</p><h2>Frequently asked questions</h2><h3>Can I check multiple layers?</h3><p>Yes. Each matching path and stem is a separate group, and multiple ZIPs can be checked independently.</p><h3>Does a missing SHX file mean the ZIP is incomplete?</h3><p>Under this profile, yes. Re-export the complete set from the source GIS or follow your GIS application's supported repair workflow.</p><h3>Can this repair a shapefile or ZIP?</h3><p>No. It only reads packaging metadata and reports candidates. It never alters the files.</p><p><Link to="/blog/check-shapefile-zip-before-arcgis-online">How to check a shapefile ZIP before uploading to ArcGIS Online</Link> · <a href="https://doc.esri.com/en/arcgis-online/latest/reference/shapefiles.html">Official ArcGIS Online shapefile reference</a></p></section>
 </div>
}
