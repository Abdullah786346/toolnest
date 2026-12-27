import { groupEntries, MAX_FILE, MAX_FILES, MAX_TOTAL, scanMoodle } from './check'
self.onmessage = async (event:MessageEvent<File[]>)=>{
  const files=event.data
  if(files.length>MAX_FILES||files.reduce((n,f)=>n+f.size,0)>MAX_TOTAL){self.postMessage({error:'Batch exceeds safe limits.'});return}
  const scans=[]
  const errors: {file:string;fileIndex:number;message:string}[]=[]
  for(let i=0;i<files.length;i++){
    const f=files[i]
    try {
      if(f.size>MAX_FILE)throw new Error('File exceeds 4 MiB.')
      scans.push(scanMoodle(f.name,new Uint8Array(await f.arrayBuffer()),i+1))
    }catch(e){errors.push({file:f.name,fileIndex:i+1,message:e instanceof Error?e.message:'Unable to read XML.'})}
  }
  self.postMessage({groups:groupEntries(scans),summaries:scans.map(({file,fileIndex,total,checked,skipped,reason})=>({file,fileIndex,total,checked,skipped,reason})),errors})
}
