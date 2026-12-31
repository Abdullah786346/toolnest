import test from 'node:test'
import assert from 'node:assert/strict'
import {parseHeader,readHeader,inspect,positionalCSV,MAX_PREFIX} from '../src/components/csvHeaders/model.ts'
test('BOM CRLF quoted separator newline and escaped quotes',()=>{
 assert.deepEqual(parseHeader('\uFEFFid,"last, first","line\r\nname","a""b"\r\n1,x,y,z',','),['id','last, first','line\r\nname','a"b'])
 assert.deepEqual(parseHeader('title\r\n"field;name";value\r\n',';',2),['field;name','value'])
 assert.deepEqual(parseHeader('x\ty','\t'),['x','y'])
})
test('single record blank field, trailing separator and explicit record index',()=>{
 assert.deepEqual(parseHeader('""',','),[''])
 assert.deepEqual(parseHeader('a,',','),['a',''])
 assert.deepEqual(parseHeader('\nname,amount',',',1),[''])
 assert.deepEqual(parseHeader('\nname,amount',',',2),['name','amount'])
 assert.throws(()=>parseHeader('name\n',',',2))
})
test('malformed or incomplete record not guessed',()=>{
 for(const s of ['"unclosed','a"b,c','"a" x,b'])assert.throws(()=>parseHeader(s,','))
 assert.throws(()=>parseHeader('abc',',',1,false))
 assert.deepEqual(parseHeader('a,b\nrest',',',1,false),['a','b'])
 assert.throws(()=>parseHeader('a,b',',',11))
 assert.throws(()=>parseHeader(Array(2049).fill('x').join(','),','))
})
test('duplicate occurrences, reorder, missing extra, empty and optional trim/case collisions',()=>{
 const r=inspect(['name','id','amount'],['id','name','amount'],true);assert.equal(r.reordered,true)
 const c=inspect(['id','name','name','',' NAME '],['id','name','amount'],true)
 assert.deepEqual(c.extra,[3,4,5]);assert.deepEqual(c.missing,[3]);assert.deepEqual(c.duplicates,[[2,3]]);assert.deepEqual(c.empty,[4]);assert.deepEqual(c.collisions,[[2,3,5]])
 assert.equal(inspect(['id','id'],['id','id'],false).same,true)
 assert.deepEqual(inspect(['id','id'],['id','id'],false).duplicates,[[1,2]])
})
test('bounded read, large body allowed if header complete, invalid UTF-8 refused',async()=>{
 const f=new File(['id,name\n','x'.repeat(MAX_PREFIX)],'private-name.csv')
 assert.deepEqual((await readHeader(f,1,',',1)).header,['id','name'])
 assert.equal((await readHeader(new File(['"'+ 'x'.repeat(MAX_PREFIX)],'bad.csv'),1,',',1)).header,null)
 assert.equal((await readHeader(new File([new Uint8Array([0xff])],'bad.csv'),1,',',1)).header,null)
 assert.equal((await readHeader(new File(['a,b'],'bad.xlsx'),1,',',1)).header,null)
})
test('positional report excludes user header text and formula payloads',()=>{
 const reports=[{file:1,header:['=CMD()','a']},{file:2,header:['a','=CMD()']},{file:3,header:null,error:'private'}]
 const csv=positionalCSV(reports,1,true);assert.match(csv,/REORDERED/);assert.match(csv,/NOT_CHECKED/);assert.doesNotMatch(csv,/CMD|private/)
 assert.equal(positionalCSV(reports,3,true),'')
})
