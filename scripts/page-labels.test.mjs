import test from 'node:test'
import assert from 'node:assert/strict'
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs'
import {fictionalPDF} from '../src/components/pageLabels/sample.ts'
import {validateMapping,matches,selected,physicalRange,physicalInput} from '../src/components/pageLabels/model.ts'
test('original seven-page PDF parses with actual PDF.js labels',async()=>{
 const t=getDocument({data:await fictionalPDF(),useWorkerFetch:false,disableFontFace:true})
 try{const pdf=await t.promise;const m=validateMapping(pdf.numPages,await pdf.getPageLabels());assert.deepEqual(m.labels,['Cover','i','ii','1','2','A-1','A-2']);assert.equal(physicalRange(selected(matches(m.labels,'1'),''),selected(matches(m.labels,'2'),''),7),'4-5');assert.equal(physicalRange(selected(matches(m.labels,'A-1'),''),selected(matches(m.labels,'A-2'),''),7),'6-7')}finally{await t.destroy()}
})
test('exact, duplicate and empty labels require explicit choices',()=>{
 const labels=['i','1','1','','A-1','a-1',' 1']
 assert.deepEqual(matches(labels,'1'),[2,3]);assert.equal(selected(matches(labels,'1'),''),null);assert.equal(selected(matches(labels,'1'),'3'),3);assert.equal(selected(matches(labels,'1'),'4'),null)
 assert.deepEqual(matches(labels,'A-1'),[5]);assert.deepEqual(matches(labels,' 1'),[7]);assert.deepEqual(matches(labels,''),[]);assert.deepEqual(matches(labels,'',true),[4])
})
test('absent metadata separate from empty stored labels, malformed and limits',()=>{
 assert.deepEqual(validateMapping(2,null),{pages:2,labels:null});assert.deepEqual(validateMapping(1,['']),{pages:1,labels:['']})
 for(const [p,l] of [[0,null],[2001,null],[2,['1']],[1,[null]],[1,['a'.repeat(257)]]])assert.throws(()=>validateMapping(p,l))
})
test('only valid one-based non-reversed physical ranges',()=>{
 assert.equal(physicalRange(4,5,7),'4-5');assert.equal(physicalRange(4,4,7),'4')
 for(const [a,b] of [[null,1],[5,4],[0,1],[1,8],[1.5,3]])assert.equal(physicalRange(a,b,7),null)
 assert.equal(physicalInput('02'),null);assert.equal(physicalInput('2'),2)
})
test('actual PDF.js absent metadata and malformed file handling',async()=>{
 const {PDFDocument}=await import('pdf-lib')
 const pdf=await PDFDocument.create();pdf.addPage()
 const t=getDocument({data:await pdf.save(),useWorkerFetch:false,disableFontFace:true})
 try{const p=await t.promise;assert.deepEqual(validateMapping(p.numPages,await p.getPageLabels()),{pages:1,labels:null})}finally{await t.destroy()}
 const bad=getDocument({data:new TextEncoder().encode('not a PDF'),stopAtErrors:true})
 try{await assert.rejects(bad.promise)}finally{await bad.destroy()}
})
