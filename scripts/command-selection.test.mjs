import test from 'node:test'
import assert from 'node:assert/strict'
import {resultPaths,activeSelection,moveSelection,selectedPath} from '../src/components/common/commandSelection.ts'
const tools=Array.from({length:5},(_,i)=>({slug:'tool-'+i}))
test('stale seventh index safely resolves new five-result list to first default',()=>{
 const paths=resultPaths([],tools)
 assert.equal(activeSelection(6,paths.length),0)
 assert.equal(selectedPath(paths,6),'/tools/tool-0')
 assert.equal(selectedPath(paths,-1),'/tools/tool-0')
 assert.equal(selectedPath([],6),null)
})
test('keyboard order matches displayed categories first, then tools, and wraps',()=>{
 const paths=resultPaths([{slug:'pdf-tools'}],[{slug:'pdf-to-word'},{slug:'pdf-merger'}])
 assert.deepEqual(paths,['/category/pdf-tools','/tools/pdf-to-word','/tools/pdf-merger'])
 assert.equal(selectedPath(paths,0),'/category/pdf-tools')
 assert.equal(selectedPath(paths,moveSelection(0,3,1)),'/tools/pdf-to-word')
 assert.equal(moveSelection(2,3,1),0)
 assert.equal(moveSelection(0,3,-1),2)
 assert.equal(moveSelection(9,0,1),0)
})
