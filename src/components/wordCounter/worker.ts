import {readDocument} from './read'
self.onmessage=async(event:MessageEvent<File>)=>{
 try{self.postMessage({text:await readDocument(event.data)})}
 catch{self.postMessage({error:'Could not read this document. Choose UTF-8 TXT or an unencrypted, supported DOCX within the limits, or copy and paste the text instead.'})}
}
