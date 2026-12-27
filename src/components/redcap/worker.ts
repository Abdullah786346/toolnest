import { compareDictionaries, readFileDictionary, DictionaryError } from './compare'
self.onmessage=async (event:MessageEvent<{current:File;draft:File}>)=>{
 const {current,draft}=event.data
 let stage='Current'
 try{
  const before=await readFileDictionary(current)
  stage='Draft'
  const after=await readFileDictionary(draft)
  stage='Comparison'
  self.postMessage({result:compareDictionaries(before,after)})
 }catch(e){self.postMessage({error:stage+': '+(e instanceof DictionaryError?e.message:'Could not complete the local comparison.')})}
}
