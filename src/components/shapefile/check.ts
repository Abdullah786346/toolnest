export const MAX_FILES=8
export const MAX_BYTES=256*1024*1024
export const MAX_TOTAL=512*1024*1024
const MAX_DIRECTORY=4*1024*1024
const MAX_ENTRIES=4000
const END=0x06054b50, CENTRAL=0x02014b50, LOCAL=0x04034b50
const view=(bytes:ArrayBuffer)=>new DataView(bytes)
class ZipCheckError extends Error {}
const reject=(message:string):never=>{throw new ZipCheckError(message)}
const required=['shp','shx','dbf','prj'] as const
const extensions=[...required,'cpg'] as const
type Ext=typeof extensions[number]
type Entry={name:string;size:number;directory:boolean;method:number;compressed:number;offset:number;flags:number}
type Layer={id:number;stem:string;parts:Ext[];missing:Ext[];issues:string[];cpg:boolean}
export type Report={id:number;name:string;entries:number;layers:Layer[];issues:string[];error?:string}
const u16=(d:DataView,o:number)=>d.getUint16(o,true)
const u32=(d:DataView,o:number)=>d.getUint32(o,true)

function readName(bytes:Uint8Array,flags:number){
  if(!(flags&0x800)&&bytes.some(b=>b>=128))reject('Unsupported filename encoding: use ASCII or ZIP UTF-8 filenames.')
  let text=''
  try{text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)}catch{reject('Invalid UTF-8 filename.')}
  return text
}
function extraFields(d:DataView,start:number,end:number){
  for(let p=start;p<end;){
    if(p+4>end)reject('Truncated ZIP extra field.')
    const type=u16(d,p),size=u16(d,p+2);p+=4
    if(p+size>end)reject('Truncated ZIP extra field.')
    if(type===1)reject('ZIP64 archives are not supported.')
    if(type===0x7075)reject('Alternate Unicode filename metadata is not supported. Repack using standard UTF-8 filenames.')
    p+=size
  }
}
export async function readDirectory(zip:Blob):Promise<Entry[]>{
  if(zip.size<22||zip.size>MAX_BYTES)reject('Archive size outside supported range.')
  const tailOffset=Math.max(0,zip.size-65557)
  const tail=view(await zip.slice(tailOffset).arrayBuffer())
  let end=-1
  for(let p=tail.byteLength-22;p>=0;p--)if(u32(tail,p)===END&&p+22+u16(tail,p+20)===tail.byteLength){end=p;break}
  if(end<0)reject('ZIP end-of-directory record not found. Archive may be invalid or truncated.')
  const disk=u16(tail,end+4),cdDisk=u16(tail,end+6),diskCount=u16(tail,end+8),count=u16(tail,end+10),length=u32(tail,end+12),offset=u32(tail,end+16)
  if([disk,cdDisk,diskCount,count].includes(65535)||[length,offset].includes(0xffffffff))reject('ZIP64 archives are not supported.')
  if(disk||cdDisk||diskCount!==count)reject('Multi-disk ZIP archives are not supported.')
  if(count>MAX_ENTRIES||length>MAX_DIRECTORY)reject('Directory exceeds 4 MiB or 4,000 entries.')
  if(offset+length!==tailOffset+end||offset+length>zip.size||count*46>length)reject('Invalid or unsupported central directory bounds.')
  const cdArray=await zip.slice(offset,offset+length).arrayBuffer(),cd=view(cdArray)
  const entries:Entry[]=[]
  let p=0
  const locations=new Set<number>()
  for(let i=0;i<count;i++){
    if(p+46>cd.byteLength||u32(cd,p)!==CENTRAL)reject('Invalid or truncated central directory entry.')
    const flags=u16(cd,p+8),method=u16(cd,p+10),compressed=u32(cd,p+20),size=u32(cd,p+24),nl=u16(cd,p+28),xl=u16(cd,p+30),cl=u16(cd,p+32),startDisk=u16(cd,p+34),local=u32(cd,p+42)
    if(startDisk===65535||[compressed,size,local].includes(0xffffffff))reject('ZIP64 entries are not supported.')
    if(startDisk)reject('Multi-disk ZIP entries are not supported.')
    if(flags&(1|0x40|0x2000)||method===99)reject('Encrypted ZIP archives are not supported.')
    if(flags&~0x80e||![0,8].includes(method))reject('Unsupported ZIP flags or compression method.')
    if(p+46+nl+xl+cl>cd.byteLength||!nl||nl>1024)reject('Invalid or oversized central directory filename.')
    if(local+30+compressed>offset||locations.has(local))reject('Invalid or overlapping local header reference.')
    locations.add(local)
    const name=readName(new Uint8Array(cdArray,p+46,nl),flags)
    extraFields(cd,p+46+nl,p+46+nl+xl)
    // A Unix symbolic link is not a regular shapefile component.
    const host=cd.getUint8(p+5),mode=u32(cd,p+38)>>>16
    if(host===3&&(mode&0xf000)===0xa000)reject('Symbolic-link entries are not supported.')
    if(method===0&&compressed!==size)reject('Stored ZIP entry has inconsistent declared sizes.')
    const directory=name.endsWith('/')||!!(u32(cd,p+38)&0x10)
    entries.push({name,size,directory,method,compressed,offset:local,flags})
    p+=46+nl+xl+cl
  }
  if(p!==cd.byteLength)reject('Unexpected central directory data.')
  // Read local header metadata only; never read or decompress entry payload.
  const sorted=[...entries].sort((a,b)=>a.offset-b.offset)
  for(let i=0;i<sorted.length;i++){
    const e=sorted[i]
    const boundary=sorted[i+1]?.offset??offset
    if(e.offset+30>boundary)reject('Truncated or overlapping local ZIP headers.')
    const header=view(await zip.slice(e.offset,e.offset+30).arrayBuffer())
    if(header.byteLength!==30||u32(header,0)!==LOCAL)reject('Local ZIP header missing or invalid.')
    const nl=u16(header,26),xl=u16(header,28),lf=u16(header,6)
    if(lf!==e.flags||u16(header,8)!==e.method||!nl||nl>1024||e.offset+30+nl+xl+e.compressed>boundary)reject('Central and local header metadata disagree or payload is truncated.')
    const payload=await zip.slice(e.offset+30,e.offset+30+nl+xl).arrayBuffer()
    const localName=readName(new Uint8Array(payload,0,nl),lf)
    extraFields(view(payload),nl,nl+xl)
    if(localName!==e.name)reject('Central and local filenames disagree.')
    if(!(lf&8)&&(u32(header,18)!==e.compressed||u32(header,22)!==e.size))reject('Central and local declared sizes disagree.')
  }
  return entries
}

const pathSafe=(name:string)=>!/^[/\\]|^[A-Za-z]:|\\/.test(name)&&!name.split('/').some(p=>p==='..'||p==='.')&&![...name].some(c=>c.charCodeAt(0)<32||c.charCodeAt(0)===127)
export function classify(entries:Pick<Entry,'name'|'size'|'directory'>[],id:number,name:string):Report{
  const r:Report={id,name,entries:entries.length,layers:[],issues:[]}
  const exact=new Set<string>(),folded=new Map<string,string>()
  const grouped=new Map<string,Map<Ext,number[]>>()
  for(const e of entries){
    if(!pathSafe(e.name)){if(!r.issues.includes('Unsafe or nonstandard entry path'))r.issues.push('Unsafe or nonstandard entry path');continue}
    if(exact.has(e.name)&&!r.issues.includes('Duplicate archive entry path'))r.issues.push('Duplicate archive entry path')
    exact.add(e.name)
    const lower=e.name.toLowerCase()
    if(folded.has(lower)&&folded.get(lower)!==e.name&&!r.issues.includes('Case-colliding archive entry paths'))r.issues.push('Case-colliding archive entry paths')
    folded.set(lower,e.name)
    if(e.directory)continue
    const i=e.name.lastIndexOf('.'),ext=e.name.slice(i+1).toLowerCase() as Ext
    if(i<0||!extensions.includes(ext))continue
    const stem=e.name.slice(0,i)
    if(!stem||stem.endsWith('/')){if(!r.issues.includes('Unnamed shapefile component'))r.issues.push('Unnamed shapefile component');continue}
    const group=grouped.get(stem)??new Map<Ext,number[]>()
    const sizes=group.get(ext)??[];sizes.push(e.size);group.set(ext,sizes);grouped.set(stem,group)
  }
  const variants=new Map<string,number>()
  for(const stem of grouped.keys())variants.set(stem.toLowerCase(),(variants.get(stem.toLowerCase())??0)+1)
  for(const [stem,components] of grouped){
    const missing=required.filter(ext=>!components.has(ext))
    const issues:string[]=[]
    if(stem.includes('/'))issues.push('Nested folder: move each complete layer to the ZIP root')
    if((variants.get(stem.toLowerCase())??0)>1)issues.push('Case mismatch between component stems or paths')
    if(!components.has('shp'))issues.push('Orphaned components: no matching .shp')
    for(const [ext,sizes] of components){
      if(sizes.length>1)issues.push('Duplicate .'+ext+' component')
      if(sizes.includes(0))issues.push('Zero-length .'+ext+' component')
    }
    r.layers.push({id:r.layers.length+1,stem,parts:extensions.filter(ext=>components.has(ext)),missing,issues,cpg:components.has('cpg')})
  }
  if(!r.layers.length)r.issues.push('No shapefile components identified')
  return r
}
export async function checkZip(zip:File,id:number):Promise<Report>{
  try{
    if(!/\.zip$/i.test(zip.name))reject('Choose a .zip archive.')
    return classify(await readDirectory(zip),id,zip.name)
  }catch(e){return {id,name:zip.name,entries:0,layers:[],issues:[],error:e instanceof ZipCheckError?e.message:'Could not inspect ZIP metadata.'}}
}
export function reportCSV(reports:Report[]){
  const rows:(string|number)[][]=[['Archive position','Layer position','Status','Components present','Missing profile components','Notes']]
  for(const r of reports){
    if(r.error){rows.push([r.id,'','Not checked','','',r.error]);continue}
    if(r.issues.length)rows.push([r.id,'','Archive review','','',r.issues.join('; ')])
    for(const l of r.layers)rows.push([r.id,l.id,l.missing.length||l.issues.length||r.issues.length?'Review':'No package issues detected',l.parts.map(e=>'.'+e).join(' '),l.missing.map(e=>'.'+e).join(' '),l.issues.join('; ')+(l.cpg?'':(l.issues.length?'; ':'')+'.cpg not listed (optional)')])
  }
  return '\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
// Generates a genuine stored ZIP with one dummy byte in each named entry.
// It is deliberately not a valid shapefile and exists only to test packaging.
export function sampleZip(names=['roads.shp','roads.shx','roads.dbf','roads.prj','nested/plots.shp','nested/plots.dbf','nested/plots.prj']):Blob{
  const encoder=new TextEncoder(),locals:Uint8Array<ArrayBuffer>[]=[],central:Uint8Array<ArrayBuffer>[]=[]
  let localOffset=0,cdLength=0
  for(const name of names){
    const n=encoder.encode(name),a=new Uint8Array(31+n.length),c=new Uint8Array(46+n.length)
    const av=new DataView(a.buffer),cv=new DataView(c.buffer)
    av.setUint32(0,LOCAL,true);av.setUint16(4,20,true);av.setUint16(6,0x800,true);av.setUint32(14,0x8cdc1683,true);av.setUint32(18,1,true);av.setUint32(22,1,true);av.setUint16(26,n.length,true);a.set(n,30);a[a.length-1]=120
    cv.setUint32(0,CENTRAL,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint32(16,0x8cdc1683,true);cv.setUint32(20,1,true);cv.setUint32(24,1,true);cv.setUint16(28,n.length,true);cv.setUint32(42,localOffset,true);c.set(n,46)
    locals.push(a);central.push(c);localOffset+=a.length;cdLength+=c.length
  }
  const end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,END,true);ev.setUint16(8,names.length,true);ev.setUint16(10,names.length,true);ev.setUint32(12,cdLength,true);ev.setUint32(16,localOffset,true)
  return new Blob([...locals,...central,end],{type:'application/zip'})
}
