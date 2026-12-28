import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { toolSeo } from '../src/data/toolSeo.ts'

const routes=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8')).routes
const sitemap=readFileSync(new URL('../public/sitemap.xml',import.meta.url),'utf8')
const firstStaticMatch=(path)=>routes.find(route=>route.src&&new RegExp(route.src).test(path))
test('retired PDF to PPT path and normalized variants redirect directly to the canonical converter',()=>{
 for(const path of ['/tools/pdf-to-ppt','/tools/pdf-to-ppt/','/tools/pdf-to-ppt///','/tools/pdf-to-ppt/index.html']){
  const route=firstStaticMatch(path)
  assert.equal(route.status,308,path)
  assert.equal(route.headers.Location,'/tools/pdf-to-powerpoint',path)
 }
 assert.ok(routes.indexOf(firstStaticMatch('/tools/pdf-to-ppt'))<routes.findIndex(r=>r.handle==='filesystem'))
 assert.notEqual(firstStaticMatch('/tools/pdf-to-powerpoint')?.status,308)
 assert.notEqual(firstStaticMatch('/tools/pdf-to-pptx')?.headers?.Location,'/tools/pdf-to-powerpoint')
 assert.notEqual(firstStaticMatch('/pakistan/ufone/codes')?.headers?.Location,'/tools/pdf-to-powerpoint')
 assert.equal(routes.at(-1).status,404)
 assert.match(sitemap, /<loc>https:\/\/www\.onlinetoolnest\.tech\/tools\/pdf-to-powerpoint<\/loc>/)
 assert.doesNotMatch(sitemap, /<loc>https:\/\/www\.onlinetoolnest\.tech\/tools\/pdf-to-ppt<\/loc>/)
})
test('snippet titles are honest about tool input/output and timing features',()=>{
 assert.equal(toolSeo['image-compressor'].title,'Image Compressor – JPG, PNG & WebP to JPEG | ToolNest')
 assert.match(toolSeo['image-compressor'].description,/Compress JPG, PNG or WebP to JPEG/)
 assert.equal(toolSeo['word-counter'].title,'Online Word Counter & Speaking Time Calculator | ToolNest')
 assert.match(toolSeo['word-counter'].description,/reading and speaking time/)
 assert.match(toolSeo['pdf-to-powerpoint'].note,/not individually editable/)
})
