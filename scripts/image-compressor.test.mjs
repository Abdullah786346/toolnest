import test from 'node:test'
import assert from 'node:assert/strict'
import {createCompressionController,encodeJPEG} from '../src/components/tools/imageCompressorCore.ts'
const jpeg=(value)=>new Blob([value],{type:'image/jpeg'})
const image=(name)=>new File(['fictional'],name,{type:'image/png'})
function harness(){
 let counter=0
 const urls=new Map(),revoked=[],pending=[],states=[]
 const c=createCompressionController(s=>states.push(s),{
  createURL:blob=>{const u='blob:'+ ++counter;urls.set(u,blob);return u},
  revokeURL:url=>{assert.ok(urls.delete(url),'revoke exactly once');revoked.push(url)},
  encode:(url,quality,signal)=>new Promise((resolve,reject)=>pending.push({url,quality,signal,resolve,reject})),
 })
 return {c,urls,revoked,pending,states}
}
test('failed second image immediately invalidates prior JPEG and never renames it',async()=>{
 const {c,urls,pending,states}=harness()
 const first=c.select(image('red.png'));pending[0].resolve(jpeg('red'));await first
 assert.equal(c.ready().filename,'compressed_red.jpg')
 assert.equal(await c.ready().blob.text(),'red')
 const second=c.select(image('invalid.png'))
 assert.equal(c.ready(),null);assert.equal(states.at(-1).status,'working')
 pending[1].reject(Error('decode failed'));await second
 assert.equal(c.ready(),null);assert.equal(states.at(-1).status,'error');assert.equal(urls.size,0)
 const retry=c.select(image('blue.png'));pending[2].resolve(jpeg('blue'));await retry
 assert.equal(c.ready().filename,'compressed_blue.jpg');assert.equal(await c.ready().blob.text(),'blue');c.dispose();assert.equal(urls.size,0)
})
test('inverted quality callbacks and stale errors cannot overwrite latest current result',async()=>{
 const {c,urls,pending,states}=harness()
 const base=c.select(image('photo.png'))
 const old=c.quality(20),newer=c.quality(90)
 assert.equal(c.ready(),null);assert.equal(pending[0].signal.aborted,true);assert.equal(pending[1].signal.aborted,true)
 pending[2].resolve(jpeg('90'));await newer
 pending[1].resolve(jpeg('20'));await old
 pending[0].reject(Error('old decode'));await base
 assert.equal(c.ready().quality,90);assert.equal(await c.ready().blob.text(),'90');assert.equal(states.at(-1).status,'ready')
 assert.equal(urls.size,1);c.dispose();assert.equal(urls.size,0)
})
test('valid replacement and dispose invalidate stale callbacks and release every URL',async()=>{
 const {c,urls,pending,states}=harness()
 const a=c.select(image('first.png'));const b=c.select(image('next.webp'))
 pending[1].resolve(jpeg('new'));await b
 pending[0].resolve(jpeg('old'));await a
 assert.equal(c.ready().filename,'compressed_next.jpg')
 const p=c.quality(30);const count=states.length;c.dispose()
 pending[2].resolve(jpeg('late'));await p
 assert.equal(states.length,count);assert.equal(c.ready(),null);assert.equal(urls.size,0)
})
test('null, wrong MIME, empty result and thrown URL/encoder fail closed',async()=>{
 const {c,pending,states,urls}=harness()
 for(const bad of [null,new Blob(['png'],{type:'image/png'}),jpeg('')]){
  const p=c.select(image('bad.png'));pending.at(-1).resolve(bad);await p
  assert.equal(c.ready(),null);assert.equal(states.at(-1).status,'error');assert.equal(urls.size,0)
 }
 const output=[];const broken=createCompressionController(s=>output.push(s),{createURL:()=>{throw Error('failed')},revokeURL:()=>{},encode:async()=>jpeg('x')})
 await broken.select(image('bad.png'));assert.equal(output.at(-1).status,'error');assert.equal(broken.ready(),null)
})
test('actual encoder uses natural dimensions, JPEG MIME and requested quality; handles decode and canvas failures',async()=>{
 const calls=[];const img={naturalWidth:32,naturalHeight:16,decode:async()=>{},src:''}
 const canvas={width:0,height:0,getContext:()=>({drawImage:(...args)=>calls.push(args)}),toBlob:(cb,mime,q)=>{calls.push([mime,q]);cb(jpeg('ok'))}}
 const env={image:()=>img,canvas:()=>canvas};const signal=new AbortController().signal
 const result=await encodeJPEG('blob:source',90,signal,env);assert.equal(result.type,'image/jpeg')
 assert.equal(canvas.width,32);assert.equal(canvas.height,16);assert.deepEqual(calls[0],[img,0,0,32,16]);assert.deepEqual(calls[1],['image/jpeg',0.9])
 await assert.rejects(encodeJPEG('blob:source',20,signal,{...env,image:()=>({...img,decode:async()=>{throw Error('corrupt')}})}))
 await assert.rejects(encodeJPEG('blob:source',20,signal,{...env,canvas:()=>({...canvas,getContext:()=>null})}))
 await assert.rejects(encodeJPEG('blob:source',20,signal,{...env,canvas:()=>({...canvas,toBlob:cb=>cb(null)})}))
 await assert.rejects(encodeJPEG('blob:source',20,signal,{...env,canvas:()=>({...canvas,toBlob:()=>{throw Error('canvas')}})}))
})
