import { checkZip, MAX_FILES, MAX_TOTAL } from './check'
self.onmessage=async (event:MessageEvent<File[]>)=>{
  const files=event.data
  if(files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_TOTAL){self.postMessage({error:'Batch exceeds limits.'});return}
  const reports=[]
  for(let i=0;i<files.length;i++){
    reports.push(await checkZip(files[i],i+1))
    self.postMessage({reports:[...reports],complete:i+1===files.length})
  }
}
