import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {MAX_FILES,MAX_RECORD,inspect,positionalCSV} from './model'
import type {Delimiter,HeaderResult} from './model'
export function CsvHeadersPage(){
 const [results,setResults]=useState<HeaderResult[]>([])
 const [delimiter,setDelimiter]=useState<Delimiter>(',')
 const [record,setRecord]=useState(1)
 const [reference,setReference]=useState(0)
 const [normalized,setNormalized]=useState(false)
 const [status,setStatus]=useState('')
 const [busy,setBusy]=useState(false)
 const [sample,setSample]=useState(false)
 const worker=useRef<Worker|null>(null)
 useEffect(()=>()=>worker.current?.terminate(),[])
 function clear(){worker.current?.terminate();worker.current=null;setBusy(false);setResults([]);setReference(0);setSample(false);setStatus('')}
 function run(files:File[],demo=false){
  if(busy||!files.length)return
  if(files.length>MAX_FILES||!Number.isSafeInteger(record)||record<1||record>MAX_RECORD){setStatus('Choose up to 50 files and a header record from 1 to 10.');return}
  clear();setSample(demo);setBusy(true);setStatus('Reading bounded header prefixes locally…')
  const chosenDelimiter=demo?',':delimiter,chosenRecord=demo?1:record
  if(demo){setDelimiter(',');setRecord(1)}
  try{
   const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});worker.current=w
   w.onmessage=(event:MessageEvent<{results?:HeaderResult[];complete?:boolean;error?:string;checked?:number}>)=>{
    if(worker.current!==w)return
    const d=event.data
    if(d.results)setResults(d.results)
    if(d.complete||d.error){
     setReference(d.results?.find(r=>r.header)?.file||0)
     setStatus(d.error||'Header scan finished. Review unreadable files and choose the reference file.')
     w.terminate();worker.current=null;setBusy(false)
    }else setStatus((d.checked||0)+' of '+files.length+' files checked.')
   }
   w.onerror=()=>{if(worker.current!==w)return;clear();setStatus('Local header scan failed. Try a smaller batch.')}
   w.postMessage({files,delimiter:chosenDelimiter,record:chosenRecord})
  }catch{clear();setStatus('This browser could not start the local worker.')}
 }
 const ref=results.find(r=>r.file===reference)?.header
 function download(){
  const csv=positionalCSV(results,reference,normalized);if(!csv)return
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='csv-header-positions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 function positions(a:number[]){return a.join(', ')||'None'}
 return <div className="page-wrap blog-page">
 <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/category/developer-tools">Developer Tools</Link><span>/ Batch CSV Header Checker</span></nav>
 <div className="page-intro"><div className="eyebrow">CSV WORKFLOW PREFLIGHT</div><h1>Batch CSV Header Checker</h1><p>Compare ordered CSV headers before combining files. Find missing, extra, reordered, duplicate and empty column names without uploading data or changing source files.</p></div>
 <section className="blog-card"><h2>Choose files and header settings</h2><p>Use the same delimiter and logical header record across this batch. The checker reads only the first 256 KiB of each file (up to 50 UTF-8 CSV or TSV files, 2,048 columns per parsed record). Files without a complete selected header in that prefix are not checked.</p>
 <label>Delimiter <select value={delimiter} disabled={busy} onChange={e=>{clear();setDelimiter(e.target.value as Delimiter)}}><option value=",">Comma</option><option value=";">Semicolon</option><option value={'\t'}>Tab</option><option value="|">Pipe</option></select></label>
 <label>Logical header record (1–10) <input type="number" min={1} max={10} value={record} disabled={busy} onChange={e=>{clear();setRecord(Number(e.target.value))}}/></label>
 <p>Record 1 is the default. Quoted newlines inside a field do not start a new logical record. Blank records are not silently skipped.</p>
 <div style={{border:'2px dashed var(--line)',padding:20,borderRadius:12,textAlign:'center'}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();run(Array.from(e.dataTransfer.files))}}><input type="file" multiple accept=".csv,.tsv,text/csv,text/tab-separated-values" aria-label="Select local CSV or TSV files" disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{run(Array.from(e.target.files||[]));e.target.value=''}}/><p>Or drop local files here.</p></div>
 <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="button button-ghost" disabled={busy} onClick={()=>run([new File(['id,name,amount\r\n1,A,10'],'example-a.csv'),new File(['name,id,amount\r\nB,2,20'],'example-b.csv'),new File(['id,name,name,\r\n3,C,D,'],'example-c.csv')],true)}>Try fictional batch</button><button type="button" className="button button-ghost" onClick={clear}>{busy?'Cancel':'Clear'}</button></div>
 <p role="status" aria-live="polite">{status}</p></section>
 {!!results.length&&<section className="article-content"><h2>{sample?'Fictional batch':'Header comparison'} ({results.length} files scanned)</h2><p>File positions follow selection order. The first 100 header values per file (up to 200 characters each) are previewed locally as text; the CSV report contains only numeric positions and fixed codes, not names or header values.</p>
 {!busy&&<><label>Reference file <select value={reference} onChange={e=>setReference(Number(e.target.value))}><option value={0}>Select a readable file</option>{results.filter(r=>r.header).map(r=><option key={r.file} value={r.file}>File {r.file}</option>)}</select></label><label><input type="checkbox" checked={normalized} onChange={e=>setNormalized(e.target.checked)}/> Also flag trim/case collisions within headers (does not change exact comparison)</label><button type="button" className="button button-primary" disabled={!ref} onClick={download}>Download positional CSV</button></>}
 {results.map(r=>{
 const c=r.header&&ref?inspect(r.header,ref,normalized):null
 return <article className="blog-card" style={{marginTop:16}} key={r.file}><h3>File {r.file}{r.file===reference?' (reference)':''}</h3>{!r.header?<p>Not checked: {r.error}</p>:<><p>{r.header.length} columns{c?' · '+(c.same?'Exact ordered match':c.reordered?'Same headers, different order':'Different headers'):''}</p>{c&&<><p>Missing reference column positions: {positions(c.missing)} · Extra file column positions: {positions(c.extra)}</p><p>Duplicate column groups: {c.duplicates.map(positions).join(' / ')||'None'} · Empty header positions: {positions(c.empty)}</p>{normalized&&<p>Trim/case collisions: {c.collisions.map(positions).join(' / ')||'None'}</p>}</>}<details><summary>Inspect local header values</summary><ol>{r.header.slice(0,100).map((h,i)=><li key={i} style={{overflowWrap:'anywhere',whiteSpace:'pre-wrap'}}>{h.length>200?h.slice(0,200)+'…':h||'(empty)'}</li>)}</ol></details></>}</article>
 })}
 </section>}
 <section className="article-content"><h2>Check CSV columns before merging</h2><p>Choose a reference export, use its expected delimiter and header record, and compare each other file. Missing and extra column positions count occurrences, so a repeated column name can be an extra occurrence. A reorder is flagged only when all names and occurrence counts match but sequence differs.</p><p>Exact matching preserves whitespace and case. Optional trim/case checks flag distinct names in one header that would collide after normalization. They do not edit or normalize the original files.</p><h2>What this checker cannot validate</h2><p>Only selected header records are compared. Data rows, column types, encoding after the read prefix, data quality, formulas and importer-specific rules are not checked. No repair or merge is performed. Use a trusted reference and test the intended import separately.</p><h2>Frequently asked questions</h2><h3>Can I compare quoted CSV headers?</h3><p>Yes, the strict parser handles quoted commas, escaped double quotes and embedded newlines using the chosen delimiter.</p><h3>Does an exact match mean the CSVs can be merged safely?</h3><p>No. Inspect data and importer behavior separately.</p><h3>Are files uploaded?</h3><p>No. Header reading and comparison are local, and the positional report excludes original filenames, data rows and header values.</p><p><Link to="/blog/compare-csv-headers-before-merging">How to compare CSV headers before merging</Link> · <Link to="/tools/csv-to-json">CSV to JSON Converter</Link></p></section>
 </div>
}
