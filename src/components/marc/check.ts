// Deliberately restricted, non-networking XML reader for standard UTF-8 MARCXML exports.
export const MAX_FILE = 4 * 1024 * 1024
export const MAX_FILES = 6
export const MAX_TOTAL = 16 * 1024 * 1024
export const MAX_RECORDS = 5000
type Node = { tag: string; ns: string; local: string; namespaces: Record<string,string>; attrs: Record<string,string>; children: Node[]; text: string }
const fail = () => { throw new Error('Malformed or unsupported MARCXML.') }
const okChar = (cp:number) => cp===9 || cp===10 || cp===13 || (cp>=32 && cp<=0xd7ff) || (cp>=0xe000 && cp<=0xfffd) || (cp>=0x10000 && cp<=0x10ffff)
function entities(s:string) {
  let bad=false
  const output=s.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);|&/g,e=>{
    if(e==='&'){bad=true;return ''}
    const known:Record<string,string>={'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'"}
    if(known[e])return known[e]
    const n=e.startsWith('&#x')?Number.parseInt(e.slice(3,-1),16):Number(e.slice(2,-1))
    if(!okChar(n)){bad=true;return ''}
    return String.fromCodePoint(n)
  })
  if(bad)fail()
  return output
}
export function parseXML(input:string):Node {
  if(/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(input))throw new Error('DOCTYPE or ENTITY declarations are not accepted.')
  const xml=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  if(xml.length>MAX_FILE)fail()
  for(const char of xml)if(!okChar(char.codePointAt(0)!))fail()
  let i=0, total=0, root:Node|undefined
  const stack:Node[]=[]
  function text(value:string, raw=false) {
    if(!stack.length){if(/[^ \t\n]/.test(value))fail();return}
    if(!raw && value.includes(']]>'))fail()
    stack.at(-1)!.text+=raw?value:entities(value)
  }
  if(xml.startsWith('<?xml ')){
    const end=xml.indexOf('?>');if(end<0)fail()
    const declaration=xml.slice(0,end+2)
    if(!/^<\?xml\s+version\s*=\s*(["'])1\.0\1(?:\s+encoding\s*=\s*(["'])utf-8\2)?(?:\s+standalone\s*=\s*(["'])(?:yes|no)\3)?\s*\?>$/i.test(declaration))fail()
    i=end+2
  }
  const name=/[A-Za-z_][A-Za-z0-9_.-]*(?::[A-Za-z_][A-Za-z0-9_.-]*)?/y
  const spaces=/[ \t\n]*/y
  function readName(){name.lastIndex=i;const m=name.exec(xml);if(!m)fail();i=name.lastIndex;return m![0]}
  function ws(){spaces.lastIndex=i;spaces.exec(xml);const old=i;i=spaces.lastIndex;return i-old}
  while(i<xml.length){
    if(xml[i]!=='<'){const end=xml.indexOf('<',i);text(xml.slice(i,end<0?xml.length:end));i=end<0?xml.length:end;continue}
    if(xml.startsWith('<!--',i)){const end=xml.indexOf('-->',i+4);if(end<0||(xml.slice(i+4,end).includes('--')||xml[end-1]==='-'))fail();i=end+3;continue}
    if(xml.startsWith('<![CDATA[',i)){const end=xml.indexOf(']]>',i+9);if(end<0||!stack.length)fail();text(xml.slice(i+9,end),true);i=end+3;continue}
    if(xml.startsWith('</',i)){i+=2;const tag=readName();ws();if(xml[i++]!=='>'||stack.pop()?.tag!==tag)fail();continue}
    if(xml.startsWith('<!',i)||xml.startsWith('<?',i))fail()
    i++;const tag=readName(), attrs:Record<string,string>=Object.create(null)
    let closed=false
    while(i<xml.length){
      const n=ws()
      if(xml.startsWith('/>',i)){i+=2;closed=true;break}
      if(xml[i]==='>'){i++;break}
      if(!n)fail()
      const key=readName();ws();if(xml[i++]!=='=')fail();ws()
      const quote=xml[i++];if(quote!=='"'&&quote!=="'")fail()
      const end=xml.indexOf(quote,i);if(end<0||xml.slice(i,end).includes('<')||Object.hasOwn(attrs,key))fail()
      attrs[key]=entities(xml.slice(i,end));i=end+1
      if(Object.keys(attrs).length>64)fail()
    }
    const inherited=stack.at(-1)?.namespaces
    const namespaces:Record<string,string>=inherited&&!Object.keys(attrs).some(k=>k==='xmlns'||k.startsWith('xmlns:'))?inherited:Object.assign(Object.create(null),inherited)
    namespaces.xml='http://www.w3.org/XML/1998/namespace'
    for(const [key,value] of Object.entries(attrs)){
      if(key==='xmlns'||key.startsWith('xmlns:')){
        const prefix=key==='xmlns'?'':key.slice(6)
        if(prefix==='xmlns'||(prefix==='xml'&&value!==namespaces.xml)||(prefix!=='xml'&&value===namespaces.xml)||value==='http://www.w3.org/2000/xmlns/'||(prefix&&!value))fail()
        namespaces[prefix]=value
      }
    }
    const resolve=(q:string,attribute=false)=>{
      const split=q.split(':');const prefix=split.length===2?split[0]:''
      if(prefix&&!namespaces[prefix])fail()
      if(prefix==='xmlns')fail()
      return {ns:prefix?namespaces[prefix]:attribute?'':namespaces['']||'',local:split.at(-1)!}
    }
    const expanded=new Set<string>()
    for(const key of Object.keys(attrs)){
      if(key==='xmlns'||key.startsWith('xmlns:'))continue
      const a=resolve(key,true), k=a.ns+' '+a.local
      if(expanded.has(k))fail();expanded.add(k)
    }
    if(Object.keys(namespaces).length>64)fail()
    const q=resolve(tag)
    const node:Node={tag,...q,namespaces,attrs,children:[],text:''}
    if(++total>100000||stack.length>64)throw new Error('XML structure exceeds the safe analysis limit.')
    if(stack.length)stack.at(-1)!.children.push(node)
    else {if(root)fail();root=node}
    if(!closed)stack.push(node)
  }
  if(stack.length||!root)fail()
  return root!
}
const MARC='http://www.loc.gov/MARC21/slim'
const MAX_FIELDS=50000
const MAX_DETAILS=300
export type Code='FILE_TYPE'|'FILE_SIZE'|'FILE_READ_FAILED'|'INVALID_XML'|'UNSUPPORTED_ROOT'|'UNSUPPORTED_RECORD'|'NO_856'|'NO_U'|'EMPTY_U'|'REPEATED_U'|'MALFORMED_HTTP'|'OTHER_SCHEME'|'UNRECOGNIZED_URI'|'COMPLEX_U'|'SCAN_LIMIT'
export type Issue={code:Code;record:number;field:number;subfield:number}
export type Report={file:number;state:'completed'|'partial'|'not checked';records:number;fields:number;uris:number;findings:number;issues:Issue[];truncated:boolean;otherSchemes:number}
const result=(file:number):Report=>({file,state:'completed',records:0,fields:0,uris:0,findings:0,issues:[],truncated:false,otherSchemes:0})
function add(r:Report,code:Code,record=0,field=0,subfield=0){
 r.findings++
 if(r.issues.length<MAX_DETAILS)r.issues.push({code,record,field,subfield})
 else r.truncated=true
}
export function fileError(file:number,code:Code){const r=result(file);r.state='not checked';add(r,code);return r}
const is=(n:Node,name:string)=>n.ns===MARC&&n.local===name
const children=(n:Node,name:string)=>n.children.filter(x=>is(x,name))
// A URL parser accepts some browser-repairable strings; reject those explicitly.
function httpLooksValid(s:string){
 if(!/^https?:\/\/[^/?#\\\s]+/i.test(s)||/[\\\s]/u.test(s)||Array.from(s).some(c=>c.charCodeAt(0)<32||c.charCodeAt(0)===127)||/%(?![0-9a-f]{2})/i.test(s))return false
 try{const u=new URL(s);return Boolean(u.hostname)&&['http:','https:'].includes(u.protocol)}catch{return false}
}
export function auditMARC(bytes:Uint8Array,file=1):Report{
 if(!bytes.length||bytes.length>MAX_FILE)return fileError(file,'FILE_SIZE')
 let root:Node
 try{root=parseXML(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{return fileError(file,'INVALID_XML')}
 if(!is(root,'collection')&&!is(root,'record'))return fileError(file,'UNSUPPORTED_ROOT')
 if(is(root,'collection')&&(root.children.some(n=>!is(n,'record'))||root.text.trim()))return fileError(file,'UNSUPPORTED_ROOT')
 const records=is(root,'record')?[root]:root.children
 const r=result(file)
 let fieldCount=0
 for(let ri=0;ri<records.length;ri++){
  if(ri>=MAX_RECORDS){r.state='partial';add(r,'SCAN_LIMIT');break}
  const rec=records[ri];r.records++
  if((rec.attrs.type&&rec.attrs.type!=='Bibliographic')||rec.children.some(c=>!['leader','controlfield','datafield'].some(n=>is(c,n)))||rec.text.trim()){r.state='partial';add(r,'UNSUPPORTED_RECORD',ri+1);continue}
  const fields=children(rec,'datafield'), seen=new Set<string>()
  if(!fields.some(f=>f.attrs.tag==='856'))add(r,'NO_856',ri+1)
  for(let fi=0;fi<fields.length;fi++){
   if(++fieldCount>MAX_FIELDS){r.state='partial';add(r,'SCAN_LIMIT',ri+1);return r}
   const f=fields[fi]
   if(f.attrs.tag!=='856')continue
   r.fields++
   const subs=children(f,'subfield')
   if(f.children.length!==subs.length||f.text.trim()){r.state='partial';add(r,'UNSUPPORTED_RECORD',ri+1,fi+1);continue}
   if(!subs.some(s=>s.attrs.code==='u'))add(r,'NO_U',ri+1,fi+1)
   for(let si=0;si<subs.length;si++){
    const sub=subs[si];if(sub.attrs.code!=='u')continue
    r.uris++
    const report=(code:Code)=>add(r,code,ri+1,fi+1,si+1)
    if(sub.children.length){report('COMPLEX_U');continue}
    const uri=sub.text.trim()
    if(!uri){report('EMPTY_U');continue}
    if(seen.has(uri))report('REPEATED_U');else seen.add(uri)
    if(/^https?:/i.test(uri)){if(!httpLooksValid(uri))report('MALFORMED_HTTP')}
    else if(/^[a-z][a-z0-9+.-]*:/i.test(uri)){r.otherSchemes++;report('OTHER_SCHEME')}
    else report('UNRECOGNIZED_URI')
   }
  }
 }
 return r
}
export function reportCSV(reports:Report[]){
 const rows:(string|number)[][]=[['File position','Status','Code','Record position','Datafield position','Subfield position']]
 for(const r of reports){
  rows.push([r.file,r.state,'SUMMARY: '+r.findings+' findings; '+r.records+' records; '+r.fields+' 856 fields; '+r.uris+' URI subfields','','',''])
  for(const i of r.issues)rows.push([r.file,'Review',i.code,i.record||'',i.field||'',i.subfield||''])
  if(r.truncated)rows.push([r.file,'Partial details','TRUNCATED','','',''])
 }
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export const SAMPLE='<collection xmlns="'+MARC+'"><record/><record><datafield tag="856" ind1="4" ind2="0"><subfield code="u">https://example.org/demo</subfield><subfield code="u">https://example.org/demo</subfield><subfield code="u"> </subfield><subfield code="u">https:/broken.example</subfield></datafield><datafield tag="856" ind1="4" ind2="0"><subfield code="z">Fictional access note</subfield></datafield></record></collection>'
