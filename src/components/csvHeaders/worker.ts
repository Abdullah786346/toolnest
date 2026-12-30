import {readHeader,MAX_FILES,MAX_RECORD} from './model'
import type {HeaderResult,Delimiter} from './model'
self.onmessage=async(event:MessageEvent<{files:File[];delimiter:Delimiter;record:number}>)=>{
 const {files,delimiter,record}=event.data
 if(!files.length||files.length>MAX_FILES||!Number.isInteger(record)||record<1||record>MAX_RECORD){self.postMessage({error:'Choose 1–50 files and a header record from 1 to 10.'});return}
 const results:HeaderResult[]=[]
 for(let i=0;i<files.length;i++){
  results.push(await readHeader(files[i],i+1,delimiter,record))
  self.postMessage(i+1===files.length?{results,complete:true}:{checked:i+1})
 }
}
