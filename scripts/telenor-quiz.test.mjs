import test from 'node:test'
import assert from 'node:assert/strict'
import {pakistanDate,dateLabel,selectReport,reportsThrough,validateReports,copyAll} from '../src/components/telenorQuiz/model.ts'
import {reports} from '../src/components/telenorQuiz/reports.ts'
test('midnight PKT changes date without changing report date',()=>{
 const before=pakistanDate(new Date('2026-12-29T18:59:59Z')),after=pakistanDate(new Date('2026-12-29T19:00:00Z'))
 assert.equal(before,'2026-12-29');assert.equal(after,'2026-12-30')
 assert.equal(selectReport(reports,before,null).status,'reported')
 const pending=selectReport(reports,after,null);assert.equal(pending.status,'pending');assert.equal(pending.report,null)
 const archive=selectReport(reports,after,before);assert.equal(archive.status,'archive');assert.equal(archive.report.date,before)
})
test('date formatting and no future report exposure',()=>{
 assert.equal(dateLabel('2026-12-29'),'29 December 2026')
 assert.deepEqual(reportsThrough(reports,'2026-12-28'),[])
 assert.equal(selectReport(reports,'2026-12-28','2026-12-29').report,null)
})
test('exact dated answer list, conflicting source explicitly recorded',()=>{
 const r=reports[0]
 assert.equal(r.confidence,'reported');assert.equal(r.reviewedOn,'2026-12-29')
 assert.deepEqual(r.answers.map(a=>a.answer),['Stylus','Smartwatch','Remote control','Television','Digital camera'])
 assert.equal(r.sources.filter(s=>s.agrees).length,3);assert.equal(r.sources.filter(s=>!s.agrees).length,1)
 assert.equal(copyAll(r),'1. Stylus\n2. Smartwatch\n3. Remote control\n4. Television\n5. Digital camera')
})
test('report integrity rejects duplicate, impossible or premature dates, invalid answer/source sets',()=>{
 const r=reports[0]
 for(const bad of [[r,r],[{...r,date:'2026-02-30'}],[{...r,reviewedOn:'2026-12-28'}],[{...r,answers:r.answers.slice(1)}],[{...r,sources:[r.sources[0],r.sources[0]]}],[{...r,sources:[r.sources[0],r.sources[3]]}]])assert.throws(()=>validateReports(bad))
})
