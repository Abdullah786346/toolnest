import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import type {PDFDocumentLoadingTask} from 'pdfjs-dist'
import {MAX_BYTES,MAX_PAGES,validateMapping,matches,selected,physicalInput,physicalRange} from './model'
import type {Mapping} from './model'

export function PageLabelPage(){
 const [mapping,setMapping]=useState<Mapping|null>(null)
 const [busy,setBusy]=useState(false)
 const [status,setStatus]=useState('')
 const [sample,setSample]=useState(false)
 const [start,setStart]=useState(''),[end,setEnd]=useState('')
 const [startEmpty,setStartEmpty]=useState(false),[endEmpty,setEndEmpty]=useState(false)
 const [startChoice,setStartChoice]=useState(''),[endChoice,setEndChoice]=useState('')
 const [offset,setOffset]=useState(0)
 const version=useRef(0),task=useRef<PDFDocumentLoadingTask|null>(null)
 function abort(){version.current++;const old=task.current;task.current=null;if(old)void old.destroy().catch(()=>{})}
 useEffect(()=>()=>{version.current++;const old=task.current;if(old)void old.destroy().catch(()=>{})},[])
 function clear(){abort();setBusy(false);setMapping(null);setStatus('');setOffset(0);setStart('');setEnd('');setStartEmpty(false);setEndEmpty(false);setStartChoice('');setEndChoice('');setSample(false)}
 async function read(file?:File){
  clear()
  if(file&&(!/\.pdf$/i.test(file.name)||file.size<5||file.size>MAX_BYTES)){setStatus('Choose a PDF up to 32 MiB.');return}
  const token=version.current;setBusy(true);setStatus('Reading local PDF page metadata…');setSample(!file)
  let loading:PDFDocumentLoadingTask|null=null
  const timer=setTimeout(()=>{if(version.current===token){abort();setBusy(false);setStatus('PDF metadata read timed out. Try a smaller file.')}},20000)
  try{
   const [{getDocument,GlobalWorkerOptions},{default:workerURL}]=await Promise.all([import('pdfjs-dist'),import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
   const bytes=file?new Uint8Array(await file.arrayBuffer()):await (await import('./sample')).fictionalPDF()
   if(version.current!==token)return
   GlobalWorkerOptions.workerSrc=workerURL
   loading=getDocument({data:bytes,stopAtErrors:true,useWorkerFetch:false,disableFontFace:true,disableStream:true,disableAutoFetch:true,useSystemFonts:false})
   task.current=loading
   loading.onPassword=()=>{if(version.current===token){abort();setBusy(false);setStatus('Password-protected PDFs are not supported. Use an authorized unencrypted copy.')}}
   const pdf=await loading.promise
   if(pdf.numPages<1||pdf.numPages>MAX_PAGES)throw Error('Page budget exceeded.')
   const result=validateMapping(pdf.numPages,await pdf.getPageLabels())
   if(version.current!==token)return
   setMapping(result);setStatus(result.labels?'Stored page labels read. Choose exact endpoints.':'No stored page labels found. Physical page numbers are available separately.')
  }catch{if(version.current===token)setStatus('Could not read supported page metadata. Check PDF validity, password protection and the 2,000-page limit.')}
  finally{clearTimeout(timer);if(loading&&task.current===loading){task.current=null;void loading.destroy().catch(()=>{})}if(version.current===token)setBusy(false)}
 }
 const labels=mapping?.labels
 const sm=labels?matches(labels,start,startEmpty):[],em=labels?matches(labels,end,endEmpty):[]
 const a=labels?selected(sm,startChoice):physicalInput(start),b=labels?selected(em,endChoice):physicalInput(end)
 const range=mapping?physicalRange(a,b,mapping.pages):null
 async function copy(){if(!range)return;try{await navigator.clipboard.writeText(range);setStatus('Physical range copied.')}catch{setStatus('Copy unavailable. Select and copy the displayed physical range manually.')}}
 const endpoint=(name:string,value:string,change:(s:string)=>void,empty:boolean,changeEmpty:(b:boolean)=>void,positions:number[],choice:string,choose:(s:string)=>void)=><div className="form-field"><label>{name} {labels?'exact label':'physical page'}<input className="form-input" value={value} disabled={!!labels&&empty} onChange={e=>{change(e.target.value);choose('')}} maxLength={labels?256:10} inputMode={labels?'text':'numeric'}/></label>{labels&&<><label><input type="checkbox" checked={empty} onChange={e=>{changeEmpty(e.target.checked);change('');choose('')}}/> Match a stored empty label</label><p>{positions.length?positions.length+' matching page position(s)':value||empty?'No exact match.':'Enter a label.'}</p>{positions.length>1&&<label>Choose the intended physical page<select value={choice} onChange={e=>choose(e.target.value)}><option value="">Choose a match</option>{positions.map(n=><option key={n} value={n}>{n}</option>)}</select></label>}{positions.length===1&&<p>Physical page {positions[0]}</p>}</>}</div>
 return <div className="page-wrap blog-page">
 <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/category/pdf-tools">PDF Tools</Link><span>/ PDF page labels</span></nav>
 <div className="page-intro"><div className="eyebrow">PDF NAVIGATION UTILITY</div><h1>PDF Page Label Range Mapper</h1><p>Find the real 1-based PDF page positions for stored page labels like i, iv, 1 or A-3 before extracting or splitting a file. No page rendering, OCR or PDF modification.</p></div>
 <section className="blog-card"><h2>Select a local PDF</h2><input type="file" accept=".pdf,application/pdf" aria-label="Select a PDF" disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void read(f)}}/><p>One PDF, up to 32 MiB and 2,000 pages. The local PDF reader only retrieves page-label metadata; no document content, file names or labels are sent to a server by this tool.</p><div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" className="button button-ghost" disabled={busy} onClick={()=>void read()}>Try fictional seven-page PDF</button><button type="button" className="button button-ghost" onClick={clear}>{busy?'Cancel':'Clear'}</button></div><p role="status" aria-live="polite">{status}</p></section>
 {mapping&&<section className="article-content"><h2>{sample?'Fictional PDF':'Page mapping'}: {mapping.pages} physical pages</h2>{labels?<><p>Stored labels are shown exactly, including case and whitespace. Empty labels are explicitly identified. Repeated labels need an explicit position choice.</p><div className="blog-card" style={{maxHeight:330,overflow:'auto'}}><table><thead><tr><th>Physical page</th><th>Stored label</th></tr></thead><tbody>{labels.slice(offset,offset+100).map((l,i)=><tr key={offset+i}><td>{offset+i+1}</td><td style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{l===''?'(empty label)':l}</td></tr>)}</tbody></table></div><div style={{display:'flex',gap:8,alignItems:'center'}}><button type="button" className="button button-ghost" disabled={offset===0} onClick={()=>setOffset(Math.max(0,offset-100))}>Previous 100</button><span>{offset+1}–{Math.min(offset+100,mapping.pages)} of {mapping.pages}</span><button type="button" className="button button-ghost" disabled={offset+100>=mapping.pages} onClick={()=>setOffset(offset+100)}>Next 100</button></div></>:<p>No stored page labels are available. The physical range below does not infer visible or printed numbers.</p>}
 <h2>{labels?'Choose start and end labels':'Choose physical pages (no stored labels)'}</h2>{endpoint('Start',start,setStart,startEmpty,setStartEmpty,sm,startChoice,setStartChoice)}{endpoint('End',end,setEnd,endEmpty,setEndEmpty,em,endChoice,setEndChoice)}
 {a!==null&&b!==null&&a>b&&<p role="alert">End page must not be before the start page.</p>}
 <div className="blog-card"><h3>Physical page range</h3><p>{range?<strong>{range}</strong>:'Choose valid endpoints to calculate a range.'}</p><button type="button" disabled={!range} className="button button-primary" onClick={copy}>Copy physical range</button><p>Use the range in <Link to="/tools/extract-pdf-pages">Extract PDF Pages</Link> or <Link to="/tools/pdf-splitter">PDF Splitter</Link>. Verify the extracted pages in your viewer.</p></div></section>}
 <section className="article-content"><h2>How PDF labels differ from physical positions</h2><p>Stored labels are PDF metadata, which can use Roman numerals or prefixes and restart numbering. Physical positions always start at 1. Printed numbers on page artwork can be different from both. The fictional sample maps Cover, i, ii, 1, 2, A-1 and A-2 to physical pages 1 through 7.</p><h2>Frequently asked questions</h2><h3>Can I find printed numbers?</h3><p>No. This tool reads stored labels only and does not inspect page artwork.</p><h3>What if the same label occurs twice?</h3><p>Choose the intended physical start or end position from all exact matches.</p><h3>Does the mapper extract pages or edit the PDF?</h3><p>No. It only supplies a numeric range. Extraction is a separate step, not redaction.</p><h3>What if there are no stored labels?</h3><p>The mapper reports no label metadata and offers a separate physical range input.</p><p><Link to="/blog/find-pdf-page-number-from-label">How to find the real PDF page number from page labels</Link> · <a href="https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF17.html">W3C guidance on PDF page labels</a></p></section>
 </div>
}
