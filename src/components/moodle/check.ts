// Deliberately restricted, non-networking XML reader for standard UTF-8 Moodle exports.
export const MAX_FILE = 4 * 1024 * 1024
export const MAX_FILES = 6
export const MAX_TOTAL = 16 * 1024 * 1024
export const MAX_QUESTIONS = 10000
type Node = { tag: string; attrs: Record<string,string>; children: Node[]; text: string }
const fail = () => { throw new Error('Malformed or unsupported Moodle XML. Export a fresh UTF-8 Moodle XML file.') }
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
    if(!stack.length){if(value.trim())fail();return}
    if(!raw && value.includes(']]>'))fail()
    stack.at(-1)!.text+=raw?value:entities(value)
  }
  if(xml.startsWith('<?xml ')){
    const end=xml.indexOf('?>');if(end<0)fail()
    const declaration=xml.slice(0,end+2)
    if(!/^<\?xml\s+version\s*=\s*(["'])1\.0\1(?:\s+encoding\s*=\s*(["'])utf-8\2)?(?:\s+standalone\s*=\s*(["'])(?:yes|no)\3)?\s*\?>$/i.test(declaration))fail()
    i=end+2
  }
  const name=/[A-Za-z_][A-Za-z0-9_.-]*/y
  const spaces=/[ \t\n]*/y
  function readName(){name.lastIndex=i;const m=name.exec(xml);if(!m)fail();i=name.lastIndex;return m![0]}
  function ws(){spaces.lastIndex=i;spaces.exec(xml);const old=i;i=spaces.lastIndex;return i-old}
  while(i<xml.length){
    if(xml[i]!=='<'){const end=xml.indexOf('<',i);text(xml.slice(i,end<0?xml.length:end));i=end<0?xml.length:end;continue}
    if(xml.startsWith('<!--',i)){const end=xml.indexOf('-->',i+4);if(end<0||xml.slice(i+4,end).includes('--'))fail();i=end+3;continue}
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
      const end=xml.indexOf(quote,i);if(end<0||xml.slice(i,end).includes('<')||Object.hasOwn(attrs,key)||key==='xmlns')fail()
      attrs[key]=entities(xml.slice(i,end));i=end+1
    }
    const node:Node={tag,attrs,children:[],text:''}
    if(++total>100000||stack.length>64)throw new Error('XML structure exceeds the safe analysis limit.')
    if(stack.length)stack.at(-1)!.children.push(node)
    else {if(root)fail();root=node}
    if(!closed)stack.push(node)
  }
  if(stack.length||!root||root.tag!=='quiz')fail()
  return root!
}
const children=(n:Node,tag:string)=>n.children.filter(c=>c.tag===tag)
const child=(n:Node,tag:string)=>children(n,tag)[0]
const field=(n:Node|undefined,tag:string)=>n&&child(n,tag)?.text||''
const label=(s:string)=>s.trim().slice(0,300)
const compact=(s:string)=>s.normalize('NFC').replace(/\s+/gu,' ').trim()
function plain(n:Node|undefined,format:string) {
  if(!n||n.children.length)return null
  let s=n.text
  if(s.length>16000||/https?:\/\/|@@PLUGINFILE@@|data:|\bwww\./i.test(s))return null
  if(format==='html'){
    // Only simple attribute-free formatting and block separators; avoid
    // pretending equations, media, links, complex HTML or CSS are equivalent.
    s=s.replace(/<\/?(?:p|div|br)\s*\/?>/gi,' ').replace(/<\/?(?:b|strong|i|em|u)\s*>/gi,'').replace(/&nbsp;|&#160;/gi,' ')
    if(/[<>]/.test(s)||/&[#a-z]/i.test(s))return null
  } else if(format!=='plain_text')return null
  return compact(s)
}
function hasFiles(n:Node):boolean{
  const queue=[n]
  while(queue.length){const item=queue.pop()!;if(['image','image_base64','file'].includes(item.tag))return true;for(const x of item.children)queue.push(x)}
  return false
}
export type Entry={file:string; fileIndex:number; category:string; name:string; ordinal:number; type:string; stem:string; signature:string}
export type Scan={file:string; fileIndex:number; checked:number; skipped:number; total:number; reason:string; entries:Entry[]}
export type Item=Omit<Entry,'stem'|'signature'>
export type Group={id:number; type:string; status:'Matching supported answer signatures'|'Same stem; answer signatures differ'; items:Item[]}
export function scanMoodle(file:string,bytes:Uint8Array,fileIndex=1):Scan {
  if(!/\.xml$/i.test(file)||!bytes.length||bytes.length>MAX_FILE)throw new Error('Use a non-empty .xml export of at most 4 MiB.')
  const data=new TextDecoder('utf-8',{fatal:true}).decode(bytes)
  const root=parseXML(data)
  if(root.children.some(c=>c.tag!=='question')||root.text.trim())fail()
  const result:Scan={file,fileIndex,checked:0,skipped:0,total:0,reason:'',entries:[]}
  let category='Not exported'
  for(const q of root.children){
    const type=q.attrs.type
    if(type==='category'){category=label(field(child(q,'category'),'text'))||'Not exported';continue}
    if(++result.total>MAX_QUESTIONS)throw new Error('Question count exceeds 10,000 per file.')
    const question=child(q,'questiontext')
    const format=question?.attrs.format||'html'
    const stem=plain(question&&child(question,'text'),format)
    const answers=children(q,'answer')
    if(!['multichoice','truefalse','shortanswer'].includes(type)||!stem||!answers.length||hasFiles(q)||children(q,'questiontext').length!==1||!question||children(question,'text').length!==1||children(q,'name').length!==1||answers.some(a=>children(a,'text').length!==1)){
      result.skipped++;continue
    }
    // Keep answer case, number and order, fraction, and question-type setting.
    // No answer values or stem are returned in the eventual diagnostic.
    const settings=type==='multichoice'?[field(q,'single'),field(q,'shuffleanswers')]:type==='shortanswer'?[field(q,'usecase')]:[]
    const values=answers.map(a=>[plain(child(a,'text'),a.attrs.format||format),a.attrs.fraction])
    if(values.some(([value,fraction])=>value===null||value===''||!fraction||!/^[-+]?\d+(?:\.\d+)?$/.test(fraction))){result.skipped++;continue}
    result.checked++
    result.entries.push({file,fileIndex,category,name:label(field(child(q,'name'),'text'))||'(Unnamed)',ordinal:result.total,type,stem,signature:JSON.stringify([settings,values])})
  }
  if(!result.total)result.reason='No question entries found.'
  return result
}
export function groupEntries(scans:Scan[]):Group[] {
  const keys=new Map<string,Entry[]>()
  for(const scan of scans)for(const e of scan.entries){
    const key=JSON.stringify([e.type,e.stem]);const values=keys.get(key)||[];values.push(e);keys.set(key,values)
  }
  const groups:Group[]=[]
  for(const list of keys.values())if(list.length>1){
    const status = new Set(list.map(e=>e.signature)).size===1?'Matching supported answer signatures':'Same stem; answer signatures differ'
    groups.push({id:groups.length+1,type:list[0].type,status,items:list.map(({file,fileIndex,category,name,ordinal,type})=>({file,fileIndex,category,name,ordinal,type}))})
  }
  return groups
}
export function reportCSV(groups:Group[]){
  const quote=(value:unknown)=>{
    let s=String(value);if(/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s
    return '"'+s.replaceAll('"','""')+'"'
  }
  return '\uFEFF'+[['Group','Status','File index','File','Category','Question name','Question ordinal','Type'],...groups.flatMap(g=>g.items.map(i=>[g.id,g.status,i.fileIndex,i.file,i.category,i.name,i.ordinal,i.type]))].map(r=>r.map(quote).join(',')).join('\r\n')
}
const syntheticQuestion=(name:string,correct:string)=>'<question type="truefalse"><name><text>'+name+'</text></name><questiontext format="html"><text><![CDATA[<p>Water freezes at 0°C at standard pressure.</p>]]></text></questiontext><answer fraction="'+(correct==='true'?'100':'0')+'"><text>true</text></answer><answer fraction="'+(correct==='true'?'0':'100')+'"><text>false</text></answer></question>'
export const SAMPLE='<?xml version="1.0" encoding="UTF-8"?><quiz><question type="category"><category><text>Practice</text></category></question>'+syntheticQuestion('Sample A','true')+syntheticQuestion('Sample B','true')+syntheticQuestion('Sample C','false')+'</quiz>'
