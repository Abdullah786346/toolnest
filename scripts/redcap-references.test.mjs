import { test } from 'node:test'
import assert from 'node:assert/strict'
import Papa from 'papaparse'
import { readDictionary, HEADERS } from '../src/components/redcap/compare.ts'
import { scanExpression, findReferences, referenceReport } from '../src/components/redcap/references.ts'

const row=(name,type='text',choice='',branch='')=>{
 const r=HEADERS.map(()=> '');r[0]=name;r[1]='fictional_form';r[3]=type;r[4]='Fictional';r[5]=choice;r[11]=branch;return r
}
const dict=rows=>readDictionary(new TextEncoder().encode(Papa.unparse([HEADERS,...rows])))
test('exact simple and numeric checkbox tokens, not prefixes or quoted text',()=>{
 assert.deepEqual(scanExpression('[device_count] + [device_count_backup] + [device_count(1)] + "[device_count]" + \'[device_count]\'','device_count'),{count:2,incomplete:false})
})
test('event/repeat, smart variables and malformed tokens are incomplete, not direct matches',()=>{
 for(const expr of ['[event_arm_1][device_count]','[device_count] [current-instance]','[device_count]:[some-smart-variable]','[device_count','[device_count(x)]','[device_count]]','"unterminated']){
  const r=scanExpression(expr,'device_count');assert.equal(r.incomplete,true,expr)
 }
 assert.equal(scanExpression('[event_arm_1][device_count]','device_count').count,0)
 assert.equal(scanExpression('[device_count][current-instance]','device_count').count,0)
})
test('only branching and calc cells; reports positions and no names or expressions',()=>{
 const d=dict([row('device_count'),row('dependent','text','','[device_count] > 0'),row('formula','calc','[device_count] + [device_count]'),row('choice','radio','1, [device_count]'),row('ambiguous','text','','[event_arm_1][device_count]')])
 const r=findReferences(d,1)
 assert.equal(r.matches,2);assert.equal(r.incomplete,1);assert.equal(r.scanned,3)
 assert.deepEqual(r.findings.map(f=>[f.row,f.count]),[[2,1],[3,2],[5,0]])
 const csv=referenceReport(r)
 assert.ok(csv.includes('1,3,Calculation,2,No'))
 for(const privateValue of ['device_count','dependent','fictional_form','ambiguous','[event_arm_1]'])assert.ok(!csv.includes(privateValue))
 assert.throws(()=>findReferences(d,99),/Choose a variable/)
})
test('ordinary participant CSV and malformed dictionary refused',()=>{
 assert.throws(()=>readDictionary(new TextEncoder().encode('record_id,device_count\n1,2')),/header/)
 assert.throws(()=>dict([row('same'),row('same')]),/Duplicate/)
})
