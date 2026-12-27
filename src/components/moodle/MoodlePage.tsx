import { useEffect,useRef,useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_FILES,MAX_TOTAL,reportCSV,SAMPLE } from './check'
import type { Group,Scan } from './check'
type Summary=Omit<Scan,'entries'>
type Output={groups:Group[];summaries:Summary[];errors:{file:string;fileIndex:number;message:string}[];error?:string}
export function MoodlePage(){
 const [data,setData]=useState<Output|null>(null)
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('')
 const worker=useRef<Worker|null>(null)
 useEffect(()=>()=>worker.current?.terminate(),[])
 function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);setStatus('Analysis cancelled.')}
 function inspect(files:File[]){
  if(busy||!files.length)return
  if(files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_TOTAL){setStatus('Select up to 6 files, with a total size of at most 16 MiB.');return}
  worker.current?.terminate()
  setBusy(true);setData(null);setStatus('Checking locally…')
  try{
   const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'})
   worker.current=w
   w.onmessage=(event:MessageEvent<Output>)=>{if(worker.current!==w)return;setData(event.data.error?null:event.data);setStatus(event.data.error||'Analysis complete. Review the candidates before making any changes in Moodle.');setBusy(false);w.terminate();worker.current=null}
   w.onerror=()=>{if(worker.current!==w)return;setStatus('Could not complete the local check. Try a smaller export.');setBusy(false);w.terminate();worker.current=null}
   w.postMessage(files)
  }catch{setBusy(false);setStatus('This browser could not start the local analysis worker.')}
 }
 function download(){
  if(!data)return
  const url=URL.createObjectURL(new Blob([reportCSV(data.groups)],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='moodle-duplicate-candidates.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="page-wrap blog-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/ Moodle duplicate question checker</span></nav>
  <div className="page-intro"><div className="eyebrow">QUESTION BANK QUALITY CHECK</div><h1>Moodle XML question bank duplicate checker</h1><p>Compare authorised Moodle XML question bank exports on your device. Find questions of the same type with matching normalised stems, then distinguish matching supported answer signatures from differing ones.</p><p>For teachers and course administrators reviewing question banks they are allowed to manage. This does not retrieve restricted questions, reveal answers or delete anything.</p></div>
  <section className="blog-card"><h2>Select Moodle XML exports</h2><div style={{border:'2px dashed var(--line)',padding:24,borderRadius:12,textAlign:'center'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();inspect(Array.from(e.dataTransfer.files))}}>
   <input aria-label="Select Moodle XML exports" type="file" accept=".xml" multiple disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{inspect(Array.from(e.target.files||[]));e.target.value=''}}/><p>Or drop files here.</p></div>
   <p>Up to 6 exports, 4 MiB per file, 16 MiB total and 10,000 question entries per file. Only UTF-8 Moodle XML is supported. Files, names and contents stay inside your browser; no data is sent by the checker.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button className="button button-ghost" type="button" disabled={busy} onClick={()=>inspect([new File([SAMPLE],'fictional-example.xml')])}>Try fictional sample</button>
   {busy?<button className="button button-ghost" type="button" onClick={cancel}>Cancel</button>:data&&<><button className="button button-primary" type="button" onClick={download} disabled={!data.groups.length}>Download candidate CSV</button><button className="button button-ghost" type="button" onClick={()=>{setData(null);setStatus('')}}>Clear</button></>}</div><p role="status" aria-live="polite">{status}</p>
  </section>
  {data&&<section className="article-content" style={{marginTop:24}}><h2>File summaries</h2>
   {data.summaries.map(s=><article className="blog-card" key={s.fileIndex} style={{overflowWrap:'anywhere',marginBottom:8}}><h3>File {s.fileIndex}: {s.file}</h3><p>{s.total} questions · {s.checked} checked · {s.skipped} skipped</p>{s.reason&&<p>{s.reason}</p>}</article>)}
   {data.errors.map(s=><article className="blog-card" key={s.fileIndex} style={{overflowWrap:'anywhere',marginBottom:8}}><h3>File {s.fileIndex}: {s.file}</h3><p>Not checked: {s.message}</p></article>)}
   <h2>Potential duplicate groups: {data.groups.length}</h2><p>Question ordinals count question entries in each file, excluding category markers. The report lists locations only, not question stems or answers. Keep the report confidential.</p>
   {data.groups.length===0&&<p>No groups detected among checked questions. This does not prove the full bank is duplicate-free.</p>}
   {data.groups.slice(0,250).map(g=><article className="blog-card" key={g.id} style={{overflowWrap:'anywhere',marginBottom:12}}><h3>Group {g.id}: {g.status}</h3><p>{g.type} · {g.items.length} candidates</p><details><summary>Question locations</summary><ul>{g.items.slice(0,100).map(i=><li key={i.fileIndex+'-'+i.ordinal}>File {i.fileIndex}: {i.file} · {i.category} · Question {i.ordinal}: {i.name}</li>)}</ul>{g.items.length>100&&<p>Additional locations included in CSV.</p>}</details></article>)}
   {data.groups.length>250&&<p>Showing 250 groups; remaining groups are available in the CSV.</p>}
  </section>}
  <section className="article-content" style={{marginTop:24}}><h2>How matching works</h2><p>The checker supports multiple choice, true/false and short answer questions with plain text or simple HTML formatting. It normalises Unicode and spacing, removes a small set of formatting-only tags, and compares text case-sensitively within the same question type. Answer signatures include supported choices/responses, their order, fractions and applicable settings. It does not compare every feedback, grading or quiz setting.</p><p>Complex HTML, embedded media, unsupported question types and incomplete entries are skipped. The parser accepts common UTF-8 Moodle XML exports, not all XML variants; DTDs, entity declarations and nonstandard processing instructions are rejected. It never renders imported HTML or opens remote links. Each candidate is a prompt for teacher review, not proof that questions are interchangeable.</p><h2>Frequently asked questions</h2><h3>Can it compare two Moodle question banks?</h3><p>Yes, choose several authorised exports. Locations include the file, category if exported, question name and ordinal.</p><h3>Can it remove duplicates automatically?</h3><p>No. Review candidates in Moodle first and follow your institution’s procedures. This independent tool never changes your files or bank.</p><h3>Why were some questions skipped?</h3><p>Questions with media, unsupported formatting, missing fields or unsupported types are excluded to avoid misleading matches.</p><p><Link to="/blog/find-duplicate-moodle-questions">How to find duplicate questions in Moodle without installing a plugin</Link> · <a href="https://docs.moodle.org/501/en/XML">Official Moodle XML format</a></p></section>
 </div>
}
