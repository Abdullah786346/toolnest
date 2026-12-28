import {auditMARC,fileError,MAX_FILE,MAX_FILES,MAX_TOTAL} from './check'
import type {Report} from './check'
self.onmessage=async(event:MessageEvent<File[]>)=>{
 const files=event.data
 if(files.length>MAX_FILES||files.reduce((sum,f)=>sum+f.size,0)>MAX_TOTAL){self.postMessage({error:'Batch exceeds the supported limit.'});return}
 const reports:Report[]=[]
 for(let i=0;i<files.length;i++){
  const f=files[i];let r:Report
  try{r=!/\.xml$/i.test(f.name)?fileError(i+1,'FILE_TYPE'):f.size>MAX_FILE?fileError(i+1,'FILE_SIZE'):auditMARC(new Uint8Array(await f.arrayBuffer()),i+1)}
  catch{r=fileError(i+1,'FILE_READ_FAILED')}
  reports.push(r);self.postMessage({reports:[...reports],complete:i+1===files.length})
 }
}
