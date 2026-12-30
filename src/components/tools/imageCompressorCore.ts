type Ready = {file:File;quality:number;blob:Blob;url:string;filename:string}
export type CompressionState = {
 file:File|null;quality:number;status:'idle'|'working'|'ready'|'error';ready:Ready|null
}
type Platform = {
 createURL:(blob:Blob)=>string
 revokeURL:(url:string)=>void
 encode:(url:string,quality:number,signal:AbortSignal)=>Promise<Blob>
}
export const initialCompressionState:CompressionState={file:null,quality:75,status:'idle',ready:null}
export function createCompressionController(publish:(state:CompressionState)=>void,platform:Platform){
 let state=initialCompressionState
 let active:{abort:AbortController;source:string|null}|null=null
 const update=(next:CompressionState)=>{state=next;publish(state)}
 const release=(job:NonNullable<typeof active>)=>{
  if(job.source){platform.revokeURL(job.source);job.source=null}
 }
 function invalidate(){
  const job=active;active=null
  // State is invalidated synchronously before any old asynchronous decode/encode completes.
  const ready=state.ready
  state={...state,status:'idle',ready:null}
  if(job){job.abort.abort();release(job)}
  if(ready)platform.revokeURL(ready.url)
 }
 async function start(file:File,quality:number){
  invalidate()
  const job={abort:new AbortController(),source:null as string|null}
  active=job
  update({file,quality,status:'working',ready:null})
  const current=()=>active===job&&!job.abort.signal.aborted
  try{
   job.source=platform.createURL(file)
   const blob=await platform.encode(job.source,quality,job.abort.signal)
   if(!current())return
   if(!blob||blob.type!=='image/jpeg'||!blob.size)throw Error('JPEG encoding unavailable')
   const url=platform.createURL(blob)
   const ready={file,quality,blob,url,filename:`compressed_${file.name.replace(/\.[^/.]+$/, '')}.jpg`}
   update({file,quality,status:'ready',ready})
  }catch{
   if(current())update({file,quality,status:'error',ready:null})
  }finally{
   release(job)
   if(active===job)active=null
  }
 }
 return {
  select:(file:File)=>start(file,state.quality),
  quality:(quality:number)=>{
   if(state.file)return start(state.file,quality)
   update({...state,quality})
  },
  ready:()=>state.status==='ready'?state.ready:null,
  // Unmount cleanup deliberately does not publish another React state update.
  dispose:()=>{invalidate();state=initialCompressionState}
 }
}
type EncoderEnvironment={image:()=>HTMLImageElement;canvas:()=>HTMLCanvasElement}
export async function encodeJPEG(src:string,quality:number,signal:AbortSignal,env:EncoderEnvironment={
 image:()=>new Image(),canvas:()=>document.createElement('canvas')
}){
 const image=env.image()
 image.src=src
 await image.decode()
 if(signal.aborted)throw Error('Obsolete image')
 const width=image.naturalWidth,height=image.naturalHeight
 if(!width||!height)throw Error('Invalid image dimensions')
 const canvas=env.canvas()
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('Canvas unavailable')
 ctx.drawImage(image,0,0,width,height)
 const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',quality/100))
 if(signal.aborted||!blob||blob.type!=='image/jpeg'||!blob.size)throw Error('JPEG encoding unavailable')
 return blob
}
