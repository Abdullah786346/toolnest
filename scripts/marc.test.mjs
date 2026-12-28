import test from 'node:test'
import assert from 'node:assert/strict'
import {auditMARC,reportCSV,SAMPLE,MAX_FILE} from '../src/components/marc/check.ts'
const scan=(s)=>auditMARC(new TextEncoder().encode(s))
const ns='http://www.loc.gov/MARC21/slim'
const rec=(s)=>'<record xmlns="'+ns+'">'+s+'</record>'
const field=(...values)=>'<datafield tag="856">'+values.map(s=>'<subfield code="u">'+s+'</subfield>').join('')+'</datafield>'
test('fictional MARC example reports all five review types',()=>{
 const r=scan(SAMPLE);assert.equal(r.state,'completed')
 assert.deepEqual(r.issues.map(i=>i.code),['NO_856','REPEATED_U','EMPTY_U','MALFORMED_HTTP','NO_U'])
 assert.equal(r.issues[1].record,2);assert.equal(r.issues[1].subfield,2)
})
test('same URI across records and files is not a duplicate',()=>{
 const f=field('https://example.org/a')
 const r=scan('<collection xmlns="'+ns+'"><record>'+f+'</record><record>'+f+'</record></collection>')
 assert.equal(r.findings,0);assert.equal(scan(rec(f)).findings,0)
})
test('namespace prefix, escaped entity, trim and other URI scheme',()=>{
 const r=scan('<m:record xmlns:m="'+ns+'"><m:datafield tag="856"><m:subfield code="u"> https://example.org/?a=1&amp;b=2 </m:subfield><m:subfield code="u">https://example.org/?a=1&amp;b=2</m:subfield><m:subfield code="u">urn:example:one</m:subfield></m:datafield></m:record>')
 assert.deepEqual(r.issues.map(i=>i.code),['REPEATED_U','OTHER_SCHEME'])
})
test('malformed hostile unsupported XML and nonbibliographic type',()=>{
 for(const s of ['<!DOCTYPE record SYSTEM "https://example.org/evil">'+rec(''),rec('<datafield></record>'),rec(field('&unknown;')),'<record/>','<x:record/>'])assert.equal(scan(s).state,'not checked')
 assert.equal(scan('<record xmlns="'+ns+'" type="Authority"/>').state,'partial')
})
test('malformed-looking HTTP is surfaced without visiting links',()=>{
 const r=scan(rec(field('https:/broken','http://','https://example.org/a b','https://example.org/%XX','relative','https://example.org/ok')))
 assert.deepEqual(r.issues.map(i=>i.code),['MALFORMED_HTTP','MALFORMED_HTTP','MALFORMED_HTTP','MALFORMED_HTTP','UNRECOGNIZED_URI'])
})
test('reports contain positional codes only, never source values',()=>{
 const r=scan(rec(field('https://example.org/private','https://example.org/private','=secret')))
 assert.ok(!JSON.stringify(r).includes('private'));assert.ok(!reportCSV([r]).includes('secret'));assert.ok(reportCSV([r]).includes('REPEATED_U'))
})
test('oversize and finding bounds',()=>{
 assert.equal(auditMARC(new Uint8Array(MAX_FILE+1)).state,'not checked')
 const r=scan('<collection xmlns="'+ns+'">'+'<record/>'.repeat(5010)+'</collection>')
 assert.equal(r.state,'partial');assert.equal(r.records,5000);assert.equal(r.issues.length,300);assert.equal(r.truncated,true)
})
