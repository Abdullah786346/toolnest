export const MAX_FILES=50
export const MAX_PREFIX=256*1024
export const MAX_COLUMNS=2048
export const MAX_RECORD=10
export type Delimiter=','|';'|'\t'|'|'
export type HeaderResult={file:number;header:string[]|null;error?:string}
export function parseHeader(text:string,delimiter:Delimiter,record=1,complete=true):string[]{
 if(![',',';','\t','|'].includes(delimiter)||!Number.isSafeInteger(record)||record<1||record>MAX_RECORD)throw Error('Unsupported delimiter or header record.')
 text=text.replace(/^\uFEFF/,'')
 let row=1,field='',fields:string[]=[],state:'start'|'plain'|'quote'|'closed'='start'
 const push=()=>{fields.push(field);if(fields.length>MAX_COLUMNS)throw Error('Too many columns.');field='';state='start'}
 const finish=()=>{push();if(row===record)return fields;row++;fields=[];return null}
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='\0')throw Error('Invalid text encoding or binary data.')
  if(state==='quote'){
   if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else state='closed'}else field+=c
   continue
  }
  if(c===delimiter){push();continue}
  if(c==='\r'||c==='\n'){
   if(c==='\r'&&text[i+1]==='\n')i++
   const result=finish();if(result)return result
   continue
  }
  if(state==='closed')throw Error('Unexpected text after closing quote.')
  if(c==='"'){if(state!=='start')throw Error('Unexpected quote in unquoted field.');state='quote'}
  else{state='plain';field+=c}
 }
 if(!complete)throw Error('Selected header was not complete within the first 256 KiB.')
 if(state==='quote')throw Error('Unterminated quoted field.')
 // A terminal line break ends the prior record; it does not create a new empty record.
 if(row!==record||(!field&&!fields.length&&state==='start'))throw Error('Selected header record is missing.')
 push();return fields
}
export async function readHeader(file:File,position:number,delimiter:Delimiter,record:number):Promise<HeaderResult>{
 try{
  if(!/\.(csv|tsv)$/i.test(file.name))throw Error('Choose a CSV or TSV file.')
  if(!file.size)throw Error('File is empty.')
  const complete=file.size<=MAX_PREFIX
  const bytes=await file.slice(0,MAX_PREFIX).arrayBuffer()
  // Stream mode only permits a truncated multibyte character at the read boundary.
  const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes,{stream:!complete})
  return {file:position,header:parseHeader(text,delimiter,record,complete)}
 }catch(e){return {file:position,header:null,error:e instanceof Error&&['Choose a CSV or TSV file.','File is empty.','Unsupported delimiter or header record.','Too many columns.','Selected header was not complete within the first 256 KiB.','Unexpected quote in unquoted field.','Unexpected text after closing quote.','Unterminated quoted field.','Selected header record is missing.','Invalid text encoding or binary data.'].includes(e.message)?e.message:'Could not read supported UTF-8 text.'}}
}
type Group={positions:number[]}
function groups(values:string[],normalize:(s:string)=>string=(s)=>s){
 const map=new Map<string,Group>()
 values.forEach((v,i)=>{const key=normalize(v),g=map.get(key)||{positions:[]};g.positions.push(i+1);map.set(key,g)})
 return map
}
export function inspect(header:string[],reference:string[],normalized:boolean){
 const own=groups(header),ref=groups(reference)
 const missing:number[]=[],extra:number[]=[]
 for(const [key,g] of ref){missing.push(...g.positions.slice(own.get(key)?.positions.length||0))}
 for(const [key,g] of own){extra.push(...g.positions.slice(ref.get(key)?.positions.length||0))}
 const same=header.length===reference.length&&header.every((v,i)=>v===reference[i])
 const duplicates=[...own.values()].filter(g=>g.positions.length>1).map(g=>g.positions)
 const empty=header.flatMap((s,i)=>s===''?[i+1]:[])
 const collisions=normalized?[...groups(header,s=>s.trim().toLowerCase()).values()].filter(g=>new Set(g.positions.map(p=>header[p-1])).size>1).map(g=>g.positions):[]
 const sort=(a:number[])=>a.sort((a,b)=>a-b)
 return {same,reordered:!same&&!missing.length&&!extra.length,missing:sort(missing),extra:sort(extra),duplicates,empty,collisions}
}
export function positionalCSV(results:HeaderResult[],reference:number,normalized:boolean){
 const ref=results.find(r=>r.file===reference)?.header
 if(!ref)return ''
 const rows:(number|string)[][]=[['File position','Reference file position','Code','Column positions']]
 const add=(file:number,code:string,positions:number[]=[])=>rows.push([file,reference,code,positions.join(';')])
 for(const r of results){
  if(!r.header){add(r.file,'NOT_CHECKED');continue}
  const c=inspect(r.header,ref,normalized)
  add(r.file,c.same?'EXACT_ORDER_MATCH':c.reordered?'REORDERED':'DIFFERENT_HEADERS')
  if(c.missing.length)add(r.file,'MISSING_REFERENCE_COLUMNS',c.missing)
  if(c.extra.length)add(r.file,'EXTRA_FILE_COLUMNS',c.extra)
  if(c.empty.length)add(r.file,'EMPTY_HEADER',c.empty)
  for(const d of c.duplicates)add(r.file,'DUPLICATE_HEADER',d)
  for(const d of c.collisions)add(r.file,'TRIM_CASE_COLLISION',d)
 }
 // Fixed ASCII codes and numeric positions only; no user-controlled text or spreadsheet formulas.
 return rows.map(r=>r.map(v=>'"'+String(v)+'"').join(',')).join('\r\n')
}
