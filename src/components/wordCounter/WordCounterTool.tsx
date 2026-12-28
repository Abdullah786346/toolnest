import {useState,useEffect,useRef} from 'react'
import {Copy,Check} from 'lucide-react'
import {countText,MAX_TEXT,MAX_DOCX} from './read'
export function WordCounterTool() {
  const [text, setText] = useState('')
  const [status,setStatus]=useState('')
  const [busy,setBusy]=useState(false)
  const worker=useRef<Worker|null>(null)
  useEffect(()=>()=>worker.current?.terminate(),[])
  function cancel(){worker.current?.terminate();worker.current=null;setBusy(false);setStatus('Document import cancelled. Existing text retained.')}
  function importFile(file:File){
    if(busy)return
    if(text&&!window.confirm('Replace the current text with text from this file?'))return
    if(!(/\.txt$/i.test(file.name)&&file.size<=MAX_TEXT||/\.docx$/i.test(file.name)&&file.size<=MAX_DOCX)){setStatus('Choose TXT up to 2 MiB or DOCX up to 8 MiB.');return}
    try{
      const w=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});worker.current=w;setBusy(true);setStatus('Reading document locally…')
      const finish=()=>{w.terminate();worker.current=null;setBusy(false)}
      w.onmessage=(e:MessageEvent<{text?:string;error?:string}>)=>{if(worker.current!==w)return;if(typeof e.data.text==='string'){setText(e.data.text);setStatus('Document text loaded. Review the extracted text and counts.')}else setStatus(e.data.error||'Document could not be read.');finish()}
      w.onerror=()=>{if(worker.current!==w)return;setStatus('Document could not be read. Paste the text instead.');finish()}
      w.postMessage(file)
    }catch{worker.current?.terminate();worker.current=null;setBusy(false);setStatus('Document import unavailable. Paste the text instead.')}
  }
  const [copied, setCopied] = useState(false)

  const {words,characters,charactersNoSpaces,sentences,paragraphs,readingTimeMin,speakingTimeMin}=countText(text)

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  return (
    <div className="text-tool-container">
      <div className="stats-badges-strip">
        <div className="stat-pill">
          <span className="lbl">Words</span>
          <strong className="val text-emerald">{words}</strong>
        </div>
        <div className="stat-pill">
          <span className="lbl">Characters</span>
          <strong className="val">{characters}</strong>
        </div>
        <div className="stat-pill">
          <span className="lbl">Without Spaces</span>
          <strong className="val">{charactersNoSpaces}</strong>
        </div>
        <div className="stat-pill">
          <span className="lbl">Sentences</span>
          <strong className="val">{sentences}</strong>
        </div>
        <div className="stat-pill">
          <span className="lbl">Paragraphs</span>
          <strong className="val">{paragraphs}</strong>
        </div>
        <div className="stat-pill">
          <span className="lbl">Reading Time</span>
          <strong className="val text-lime">~{readingTimeMin} min</strong>
        </div>
        <div className="stat-pill">
          <span className="lbl">Speaking Time</span>
          <strong className="val">~{speakingTimeMin} min</strong>
        </div>
      </div>

      <div className="form-field">
        <div className="field-header">
          <label htmlFor="word-counter-text">Type or paste text below:</label>
          <div className="btn-group-sm">
            <button type="button" className="text-btn" disabled={busy} onClick={() => {setText('');setStatus('')}}>
              Clear
            </button>
            <button type="button" className="text-btn" onClick={copy}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
        <textarea
          id="word-counter-text"
          disabled={busy}
          className="code-textarea text-input-area"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your content here..."
        />
      </div>
      <div className="form-field">
        <label htmlFor="word-counter-file">Or select a local TXT or Word (.docx) file</label>
        <input id="word-counter-file" type="file" accept=".txt,.docx,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} style={{maxWidth:'100%'}} onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)importFile(file)}} />
        <p>TXT up to 2 MiB; DOCX up to 8 MiB (main XML up to 2 MiB). Your file is read locally, not uploaded. DOCX extraction covers ordinary body text; headers, footnotes, text boxes, images, deleted text and other parts may be omitted. Counts can differ from Word.</p>
        {busy&&<button type="button" className="text-btn" onClick={cancel}>Cancel import</button>}
        <p role="status" aria-live="polite">{status}</p>
      </div>
    </div>
  )
}

