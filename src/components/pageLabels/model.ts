export const MAX_BYTES=32*1024*1024
export const MAX_PAGES=2000
export type Mapping={pages:number;labels:string[]|null}
export function validateMapping(pages:number,labels:unknown):Mapping{
 if(!Number.isSafeInteger(pages)||pages<1||pages>MAX_PAGES)throw Error('PDF page count exceeds the supported limit.')
 if(labels===null)return {pages,labels:null}
 if(!Array.isArray(labels)||labels.length!==pages||labels.some(l=>typeof l!=='string'||l.length>256))throw Error('Unsupported or inconsistent PDF page labels.')
 return {pages,labels}
}
export function matches(labels:string[],query:string,allowEmpty=false){
 if(!query&&!allowEmpty)return []
 return labels.flatMap((label,i)=>label===query?[i+1]:[])
}
export function selected(matches:number[],choice:string){
 if(matches.length===1)return matches[0]
 if(!/^[1-9]\d*$/.test(choice))return null
 const n=Number(choice);return matches.includes(n)?n:null
}
export function physicalRange(start:number|null,end:number|null,pages:number){
 if(start===null||end===null||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<1||end<start||end>pages)return null
 return start===end?String(start):start+'-'+end
}
export function physicalInput(s:string){return /^[1-9]\d*$/.test(s)?Number(s):null}
