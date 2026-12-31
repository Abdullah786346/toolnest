import { test } from 'node:test'
import assert from 'node:assert/strict'
import {checkHeader,headerLine,EXAMPLE} from '../src/components/tools/moodleHeader.ts'

test('exact Moodle course suffix associations and positional findings',()=>{
 const r=checkHeader(EXAMPLE)
 assert.equal(r.count,4)
 assert.deepEqual(r.findings,[{column:3,message:'No matching course2 header; review the intended association.'}])
 assert.deepEqual(r.groups.map(g=>g.suffix),['1','2'])
 assert.equal(checkHeader('username,course1,role1,group1,course3,group3').findings.length,0)
 assert.match(checkHeader('username,course01,group1').findings[1].message,/course1/)
})
test('trim, BOM, chosen delimiter, escaped quotes, final line terminator',()=>{
 assert.equal(checkHeader('\uFEFFusername;"course1";"custom""heading";group1\r\n',';').count,4)
 assert.equal(checkHeader('username\tcourse1\tgroup1','\t').findings.length,0)
 assert.equal(checkHeader('username,"course1","field,custom",group1').count,4)
})
test('reject multi-line data, malformed quoting and bounded input without echoing raw data',()=>{
 for(const s of ['username,course1\nSENSITIVE,anything','username,"open','username,"quoted"x','username,abc"def','x'.repeat(8193),'x,'.repeat(257)]) {
  assert.throws(()=>checkHeader(s), e=>!e.message.includes('SENSITIVE'))
 }
 assert.throws(()=>headerLine('username,course1\r\n\r\n'),/Multiple lines/)
})
test('duplicate special headings, blank headings, missing suffix, role and type warnings',()=>{
 const r=checkHeader('username,course1,COURSE1,,role,type1,role1,profile_field_Custom,profile_field_custom')
 assert.ok(r.findings.some(f=>f.column===3&&f.message.startsWith('Duplicate')))
 assert.ok(r.findings.some(f=>f.column===4&&f.message==='Empty header.'))
 assert.ok(r.findings.some(f=>f.column===5&&f.message.includes('numeric suffix')))
 assert.ok(r.findings.some(f=>f.column===6&&f.message.includes('Both role and type')))
 assert.ok(r.findings.some(f=>f.column===9&&f.message.includes('Case-only')))
 assert.equal(checkHeader('username,cohort1,category1,categoryrole1,sysrole1').groups.length,0)
})
test('output excludes unknown column names and does not certify validity',()=>{
 const r=checkHeader('username,secret_custom_header,course8,group8')
 assert.ok(!JSON.stringify(r).includes('secret_custom_header'))
 assert.notEqual(checkHeader('username').findings.length,0)
})
