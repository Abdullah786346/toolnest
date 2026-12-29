import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {Copy,CalendarDays,CheckCircle2} from 'lucide-react'
import {copyAll,dateLabel,pakistanDate,reportsThrough,selectReport} from './model'
import {OFFICIAL_APP,reports} from './reports'

export function TelenorQuizPage(){
 // The initial/prerendered page shows a dated report, never a clock-derived claim of freshness.
 const [today,setToday]=useState<string|null>(null)
 const [selected,setSelected]=useState<string|null>(null)
 const [feedback,setFeedback]=useState('')
 const [fallback,setFallback]=useState('')
 useEffect(()=>{
  const sync=()=>setToday(pakistanDate(new Date()))
  const timer=window.setInterval(sync,1000)
  window.addEventListener('focus',sync)
  document.addEventListener('visibilitychange',sync)
  sync()
  return()=>{window.clearInterval(timer);window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',sync)}
 },[])
 const available=today?reportsThrough(reports,today):[...reports].sort((a,b)=>b.date.localeCompare(a.date))
 const view=today?selectReport(reports,today,selected):null
 const active=today?view?.report??null:available[0]??null
 const isToday=today!==null&&view?.date===today
 const pending=today!==null&&!active
 function changeDate(value:string|null){setSelected(value);setFeedback('');setFallback('')}
 async function copy(value:string,label:string){
  try{
   if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable')
   await navigator.clipboard.writeText(value)
   setFallback('');setFeedback(label+' copied.')
  }catch{setFallback(value);setFeedback('Automatic copy is unavailable. Select and copy the text below manually.')}
 }
 return <div className="page-wrap blog-page">
  <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/ Telenor quiz answers</span></nav>
  <header className="page-intro"><div className="eyebrow">PAKISTAN DAILY QUIZ GUIDE</div><h1>Telenor Quiz Answers Today</h1>
   <p>Find dated public reports for the My Telenor Test Your Skills quiz, now available in the UfoneTelenor app. Match the full question and options in your own app before choosing any answer.</p>
   <p>{today?<><CalendarDays size={16} aria-hidden="true"/> Pakistan date: <time dateTime={today}>{dateLabel(today)}</time> (PKT)</>:'Current Pakistan date is checked when the page opens.'}</p>
  </header>
  <section className="blog-card" aria-label="Answer date and source status">
   <h2>{active?<>{isToday?'Today’s reported answers':today?'Archived reported answers':'Latest dated public report'} — <time dateTime={active.date}>{dateLabel(active.date)}</time></>:<>Answers pending for {today?dateLabel(view?.date??today):'today'}</>}</h2>
   {active?<><p><strong>Cross-checked public reports, not verified in the app.</strong> Some sources report a different set. Compare the complete wording and options shown in your app; these are not guaranteed correct answers.</p><p>Reports reviewed: <time dateTime={active.reviewedOn}>{dateLabel(active.reviewedOn)}</time>. This is the evidence-review date, not a daily automated refresh.</p></>:<p role="status">No dated answer report is available for this Pakistan date. Older answers remain archived and are not today’s answers.</p>}
   <p>Independent guide by ToolNest. We are not affiliated with Telenor, Ufone or their rewards programme.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}><button type="button" className="button button-ghost" disabled={!today||selected===null} onClick={()=>changeDate(null)}>Today (Pakistan)</button><a className="button button-primary" href={OFFICIAL_APP}>Official UfoneTelenor app</a></div>
  </section>
  {active&&<section className="article-content" style={{marginTop:24}}>
   <h2>Five reported answers for {dateLabel(active.date)}</h2><p>Clues are original descriptions of the reported answer terms, not the official question wording or answer options.</p>
   {active.answers.map((a,i)=><article key={i} className="blog-card" style={{marginBottom:12,padding:16}}>
    <div style={{display:'flex',alignItems:'center',gap:8}}><span className="eyebrow">CLUE {i+1}</span></div>
    <h3>{a.clue}</h3><p><CheckCircle2 size={18} aria-hidden="true"/> <strong>Reported answer: {a.answer}</strong></p><p>{a.reason}</p>
    <button type="button" className="button button-ghost" onClick={()=>void copy(a.answer,'Answer '+(i+1))} aria-label={'Copy reported answer '+(i+1)}><Copy size={16} aria-hidden="true"/> Copy answer</button>
   </article>)}
   <button type="button" className="button button-primary" onClick={()=>void copy(copyAll(active),'All five reported answers')}><Copy size={16} aria-hidden="true"/> Copy all five answers</button>
   <p role="status" aria-live="polite">{feedback}</p>
   {fallback&&<label>Copy manually<textarea aria-label="Reported answers to copy manually" readOnly value={fallback} style={{width:'100%',minHeight:72}} onFocus={e=>e.target.select()}/></label>}
   <h3>Public report sources</h3><ul>{active.sources.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a> — {s.agrees?'reported these terms at review':'reported a different set at review'}</li>)}</ul>
   <p>Source pages can change. This record preserves only the terms reported on its stated date; the source links may show newer material later.</p>
  </section>}
  <section className="article-content"><h2>Previous dated reports</h2><p>Select an available date to review its archived terms. A missing date means there is no published report here.</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{available.filter(r=>!today||r.date<today).map(r=><button type="button" className="button button-ghost" key={r.date} aria-pressed={selected===r.date} disabled={!today} onClick={()=>changeDate(r.date)}>{dateLabel(r.date)}</button>)}</div>
   {today&&!available.some(r=>r.date<today)&&<p>No earlier dated reports are available.</p>}
   {pending&&available.length>0&&<p>Latest available report: {dateLabel(available[0].date)}. Use the archive button above to view it.</p>}
  </section>
  <section className="article-content"><h2>How to use the My Telenor quiz answer guide</h2><ol><li>Open the official UfoneTelenor app on your own device and find its Test Your Skills feature if available.</li><li>Read each full question and the options in the app. Compare them with the clue descriptions for the matching Pakistan date.</li><li>Choose your own answer in the official app. Any reward is determined by the app; ToolNest cannot submit an answer, award data or claim a reward.</li></ol>
   <h2>Report a correction</h2><p>If a reported term does not match, use the <Link to="/contact">ToolNest contact page</Link> to describe the date and the issue. Do not send a phone number, login details, PIN, OTP or personal account screenshots.</p>
   <h2>Frequently asked questions</h2><h3>Are these official Telenor answers?</h3><p>No. They come from dated public reports. We have not independently checked the quiz inside the app, and different reported sets may exist.</p><h3>Can I claim daily free MBs here?</h3><p>No. The official app describes daily skills rewards, but availability, eligibility and the reward itself are determined in the app. We do not promise an amount.</p><h3>When does today's answer date change?</h3><p>This page switches to the next Pakistan calendar date at midnight in Asia/Karachi. New answers still require a fresh reviewed report; yesterday’s terms remain archived.</p><h3>Why does my quiz show different questions?</h3><p>Reports may conflict or refer to a different set. Always use the question and choices you actually see, and do not assume a reported term applies.</p>
  </section>
 </div>
}
