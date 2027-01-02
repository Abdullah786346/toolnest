import test from 'node:test'
import assert from 'node:assert/strict'
import {createCsvCollector} from '../src/components/tools/csvToJsonCore.ts'
// Model the pinned synchronous parser step contract with explicit raw-record lengths.
// These tests execute only the new core, not the repository or the dependency.
function fixture(records,linebreak='\n',bom=false){
 const source=(bom?'\uFEFF':'')+records.map(x=>x[0]).join('')
 const c=createCsvCollector(source);let cursor=0
 for(const [raw,row,error] of records){cursor+=raw.length;c.add(row,cursor,linebreak,error)}
 return c.finish()
}
const json=r=>{assert.equal(r.error,'');return JSON.parse(r.output)}
test('delimited empty records and leading zeros survive while blank separators do not',()=>{
 const r=fixture([['id,city\n',['id','city']],['00501,Lahore\n',['00501','Lahore']],[',\n',['','']],['\n',['']],['00200,\n',['00200','']],['',['']]])
 assert.deepEqual(json(r),[{id:'00501',city:'Lahore'},{id:'',city:''},{id:'00200',city:''}])
})
test('wrong-width delimiter-only record rejects all output',()=>{
 const r=fixture([['id,city\n',['id','city']],['00501,Lahore\n',['00501','Lahore']],[',,\n',['','','']],['00200,',['00200','']]])
 assert.equal(r.output,'');assert.match(r.error,/Data row 2 has 3 fields/)
})
test('one-column quoted empty and whitespace fields remain distinct from blank lines',()=>{
 const r=fixture([['id\r\n',['id']],['""\r\n',['']],['\r\n',['']],['  \r\n',['  ']],['""',['']]],'\r\n',true)
 assert.deepEqual(json(r),[{id:''},{id:'  '},{id:''}])
})
test('quoted comma, newline, doubled quotes and BOM cursor offsets',()=>{
 const r=fixture([['id,city\n',['id','city']],['00501,"Ali, Jr.\n""north"""\n',['00501','Ali, Jr.\n"north"']],[',',['','']]],'\n',true)
 assert.deepEqual(json(r),[{id:'00501',city:'Ali, Jr.\n"north"'},{id:'',city:''}])
})
test('invalid header, parser error, and incomplete cursor never emit partial JSON',()=>{
 for(const rec of [[['id,id\n',['id','id']]],[['id,\n',['id','']]],[['id\n',['id']],['"bad',['bad'],'Quoted field unterminated']]])assert.equal(fixture(rec).output,'')
 const c=createCsvCollector('id\na');c.add(['id'],3,'\n');assert.equal(c.finish().output,'')
 const d=createCsvCollector('id\na');d.add(['id'],99,'\n');assert.equal(d.finish().output,'')
})
