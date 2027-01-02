import test from 'node:test'
import assert from 'node:assert/strict'
import Papa from 'papaparse'
import {createCsvCollector} from '../src/components/tools/csvToJsonCore.ts'
function convert(input){
 const c=createCsvCollector(input)
 Papa.parse(input,{delimiter:',',skipEmptyLines:false,dynamicTyping:false,step:({data,errors,meta},parser)=>{
  c.add(data,meta.cursor,meta.linebreak,errors[0]?.message)
  if(c.error)parser.abort()
 }})
 return c.finish()
}
function parsed(input){const result=convert(input);assert.equal(result.error,'');return JSON.parse(result.output)}
test('actual pinned parser preserves explicit empty records and rejects wrong-width rows',()=>{
 assert.deepEqual(parsed('id,city\n00501,Lahore\n,\n\n00200,\n'),[{id:'00501',city:'Lahore'},{id:'',city:''},{id:'00200',city:''}])
 const invalid=convert('id,city\n00501,Lahore\n,,\n00200,');assert.equal(invalid.output,'');assert.match(invalid.error,/Data row 2 has 3 fields/)
})
test('actual parser cursor distinguishes one-column quoted empties, blank separators, and trailing newline',()=>{
 for(const newline of ['\n','\r\n','\r']){
  const input=['id','""','','  ','""',''].join(newline)
  assert.deepEqual(parsed(input),[{id:''},{id:'  '},{id:''}])
  assert.deepEqual(parsed(['id','""'].join(newline)),[{id:''}])
 }
})
test('actual parser BOM, embedded newline/comma, escaped quotes and valid empty records',()=>{
 const input='\uFEFFid,city\r\n00501,"Ali, Jr.\r\n""north"""\r\n,'
 assert.deepEqual(parsed(input),[{id:'00501',city:'Ali, Jr.\r\n"north"'},{id:'',city:''}])
})
test('actual parser malformed quotes and invalid headers produce no JSON',()=>{
 for(const input of ['id,id\n1,2','id,\n1,2','id\n"unterminated'])assert.equal(convert(input).output,'')
})
