import {readDirectory} from '../shapefile/check.ts'
import {parseXML} from '../marc/check.ts'
export const MAX_TEXT=2*1024*1024
export const MAX_DOCX=8*1024*1024
const ns=new Set(['http://schemas.openxmlformats.org/wordprocessingml/2006/main','http://purl.oclc.org/ooxml/wordprocessingml/main'])
type XMLNode=ReturnType<typeof parseXML>
const wordNode=(n:XMLNode,local:string)=>ns.has(n.ns)&&n.local===local
export function extractMainText(xml:string){
 const root=parseXML(xml)
 if(!wordNode(root,'document'))throw Error('Not a supported Word document.')
 const body=root.children.filter(n=>wordNode(n,'body'))
 if(body.length!==1)throw Error('Word document body is missing or ambiguous.')
 const parts:string[]=[]
 const skip=new Set(['del','moveFrom','drawing','pict','object','txbxContent','sdtPr','rPr','pPr','instrText'])
 const walk=(n:XMLNode)=>{
  // Only ordinary WordprocessingML body content. Foreign markup and alternate content are not interpreted.
  if(!ns.has(n.ns)||skip.has(n.local))return
  if(n.local==='r'&&n.children.some(c=>wordNode(c,'rPr')&&c.children.some(v=>wordNode(v,'vanish'))))return
  if(n.local==='t'){if(n.children.length)throw Error('Unsupported Word text structure.');parts.push(n.text);return}
  if(n.local==='tab'||n.local==='br'||n.local==='cr'){parts.push(' ');return}
  for(const c of n.children)walk(c)
  if(n.local==='p')parts.push('\n')
 }
 walk(body[0])
 return parts.join('').trim()
}
export async function readDocument(file:File){
 if(/\.txt$/i.test(file.name)){
  if(file.size>MAX_TEXT)throw Error('The TXT file exceeds 2 MiB.')
  const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
  if(text.includes('\0'))throw Error('Choose a UTF-8 plain-text file.')
  return text
 }
 if(!/\.docx$/i.test(file.name)||file.size>MAX_DOCX||!file.size)throw Error('Choose a TXT file up to 2 MiB or DOCX file up to 8 MiB.')
 const entries=await readDirectory(file)
 const names=new Set<string>()
 for(const e of entries){
  if(names.has(e.name)||e.name.includes('\\')||e.name.startsWith('/')||e.name.split('/').some(p=>p==='..'||p==='.'))throw Error('Unsupported archive structure.')
  names.add(e.name)
 }
 const xml=entries.find(e=>e.name==='word/document.xml'&&!e.directory)
 if(!xml||!names.has('[Content_Types].xml')||xml.size>MAX_TEXT||!xml.size)throw Error('Invalid or oversized main Word document.')
 const header=new DataView(await file.slice(xml.offset,xml.offset+30).arrayBuffer())
 const start=xml.offset+30+header.getUint16(26,true)+header.getUint16(28,true)
 const raw=file.slice(start,start+xml.compressed)
 const chunks:Uint8Array[]=[]
 let size=0
 if(xml.method===0){chunks.push(new Uint8Array(await raw.arrayBuffer()));size=raw.size}
 else{
  // Streaming decompression is capped by actual emitted bytes, not trusted ZIP claims.
  const reader=raw.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_TEXT||size>xml.size)throw Error('Expanded Word XML exceeds its permitted size.');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
 }
 if(size!==xml.size||size>MAX_TEXT)throw Error('ZIP size mismatch.')
 const bytes=new Uint8Array(size);let pos=0;for(const c of chunks){bytes.set(c,pos);pos+=c.length}
 return extractMainText(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
}
export function countText(text:string){
 const words=text.trim()?text.trim().split(/\s+/).length:0
 return {words,characters:text.length,charactersNoSpaces:text.replace(/\s/g,'').length,sentences:text.trim()?text.split(/[.!?]+/).filter(x=>x.trim()).length:0,paragraphs:text.trim()?text.split(/\n+/).filter(x=>x.trim()).length:0,readingTimeMin:(words/200).toFixed(1),speakingTimeMin:(words/130).toFixed(1)}
}
