export type QuizReport={
 date:string
 reviewedOn:string
 answers:{answer:string;clue:string;reason:string}[]
 sources:{label:string;url:string;agrees:boolean}[]
 confidence:'reported'
}
export function pakistanDate(now:Date){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now)
 return ['year','month','day'].map(k=>p.find(x=>x.type===k)?.value).join('-')
}
export function dateLabel(date:string){
 return new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'}).format(new Date(date+'T00:00:00Z'))
}
function validDate(value:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
 const d=new Date(value+'T00:00:00Z')
 return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value
}
export function validateReports(reports:QuizReport[]){
 const dates=new Set<string>()
 for(const r of reports){
  if(!validDate(r.date)||!validDate(r.reviewedOn)||r.reviewedOn<r.date||dates.has(r.date)||r.confidence!=='reported')throw Error('Invalid or duplicate report date.')
  dates.add(r.date)
  if(r.answers.length!==5||r.answers.some(a=>![a.answer,a.clue,a.reason].every(s=>typeof s==='string'&&s.trim()&&s.length<=300))||new Set(r.answers.map(a=>a.answer.trim().toLowerCase())).size!==5)throw Error('Invalid answer set.')
  if(r.sources.length<2||r.sources.filter(s=>s.agrees).length<2||new Set(r.sources.map(s=>new URL(s.url).hostname)).size!==r.sources.length||r.sources.some(s=>!s.label.trim()||new URL(s.url).protocol!=='https:'))throw Error('Missing corroborating public sources.')
 }
 return reports
}
export function reportsThrough(reports:QuizReport[],today:string){
 return reports.filter(r=>r.date<=today&&r.reviewedOn<=today).sort((a,b)=>b.date.localeCompare(a.date))
}
export function selectReport(reports:QuizReport[],today:string,selected:string|null){
 const date=selected??today
 const report=reportsThrough(reports,today).find(r=>r.date===date)
 return {date,report:report??null,status:report?(date===today?'reported':'archive'):'pending'} as const
}
export function copyAll(report:QuizReport){return report.answers.map((a,i)=>(i+1)+'. '+a.answer).join('\n')}
