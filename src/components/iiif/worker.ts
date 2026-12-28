import {checkManifest,fileError,MAX_BYTES,MAX_FILES,MAX_TOTAL} from './check'
import type {Report} from './check'
self.onmessage=async (event:MessageEvent<File[]>)=>{
 const files=event.data
 if(files.length>MAX_FILES||files.reduce((sum,f)=>sum+f.size,0)>MAX_TOTAL){self.postMessage({error:'Batch exceeds the supported limit.'});return}
 const reports:Report[]=[]
 for(let i=0;i<files.length;i++){
  const file=files[i]
  let report:Report
  try{report=!/\.(json|jsonld)$/i.test(file.name)?fileError(i+1,'FILE_TYPE'):checkManifest(file.size<=MAX_BYTES?new Uint8Array(await file.arrayBuffer()):new Uint8Array(0),i+1)}
  catch{report=fileError(i+1,'FILE_READ_FAILED')}
  reports.push(report);self.postMessage({reports:[...reports],complete:i+1===files.length})
 }
}
