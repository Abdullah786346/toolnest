import Papa from 'papaparse'

export const MAX_BYTES = 2 * 1024 * 1024
export const MAX_ROWS = 5000
const MAX_CELL = 20000
const MAX_NAME = 100
export const HEADERS = [
  'Variable / Field Name','Form Name','Section Header','Field Type','Field Label',
  'Choices, Calculations, OR Slider Labels','Field Note','Text Validation Type OR Show Slider Number',
  'Text Validation Min','Text Validation Max','Identifier?','Branching Logic (Show field only if...)',
  'Required Field?','Custom Alignment','Question Number (surveys only)','Matrix Group Name','Matrix Ranking?','Field Annotation',
] as const
type Header=typeof HEADERS[number]
const nameKey=HEADERS[0], formKey=HEADERS[1], typeKey=HEADERS[3], labelKey=HEADERS[4], choicesKey=HEADERS[5]
const normalHeader=(s:string)=>s.trim().replace(/\s+/g,' ').toLowerCase()
const knownHeaders=new Map(HEADERS.map(h=>[normalHeader(h),h]))
const requiredHeaders=HEADERS.slice(0,16)
const fieldTypes=new Set(['text','notes','dropdown','radio','checkbox','calc','file','slider','yesno','truefalse','descriptive','sql','signature'])
const choiceTypes=new Set(['dropdown','radio','checkbox'])
export class DictionaryError extends Error {}
const reject=(reason:string):never=>{throw new DictionaryError(reason)}
type Field={name:string;row:number;values:Partial<Record<Header,string>>}
export type Dictionary={headers:Header[];fields:Field[]}
type ChoiceSummary={added:number;removed:number;labelsChanged:number;orderChanged:boolean;formattingOnly:boolean;ambiguous:boolean}
type Change={kind:'Added'|'Removed'|'Changed';variable:string;currentRow?:number;draftRow?:number;columns:Header[];choices?:ChoiceSummary}
export type Result={currentCount:number;draftCount:number;added:number;removed:number;changed:number;unchanged:number;reordered:boolean;currentOnlyHeaders:Header[];draftOnlyHeaders:Header[];ambiguousChoices:number;choiceWarnings:{variable:string;currentRow?:number;draftRow?:number}[];changes:Change[]}

// Strict RFC-style quoting guard. Papa Parse handles escaped quotes, multiline cells
// and actual tokenization, but some permissive parsers accept invalid mid-cell quotes.
function checkQuotes(s:string){
 let state:'start'|'unquoted'|'quoted'|'closed'='start'
 for(let i=0;i<s.length;i++){
  const c=s[i]
  if(state==='quoted'){
   if(c==='"'){if(s[i+1]==='"')i++;else state='closed'}
   continue
  }
  if(c===','||c==='\n'||c==='\r'){state='start';continue}
  if(state==='closed')reject('Malformed CSV quoting: only a delimiter may follow a closing quote.')
  if(c==='"'){
   if(state!=='start')reject('Malformed CSV quoting: quote inside an unquoted field.')
   state='quoted'
  }else state='unquoted'
 }
 if(state==='quoted')reject('Malformed CSV quoting: unclosed quoted field.')
}
export function readDictionary(bytes:Uint8Array):Dictionary{
 if(!bytes.length||bytes.length>MAX_BYTES)reject('Choose a non-empty dictionary CSV of at most 2 MiB.')
 let text=''
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{reject('Unsupported encoding: export a UTF-8 CSV.')}
 if(text.includes('\u0000'))reject('Invalid CSV data or unsupported encoding.')
 checkQuotes(text)
 const parsed=Papa.parse<string[]>(text,{delimiter:',',header:false,dynamicTyping:false,skipEmptyLines:true})
 if(parsed.errors.length)reject('Malformed CSV: the parser reported invalid rows or quoting.')
 const [rawHeaders,...rows]=parsed.data
 if(!rawHeaders||rawHeaders.length>HEADERS.length||!rows.length||rows.length>MAX_ROWS)reject('Unsupported dictionary header or row count (1–5,000 fields).')
 const headers=rawHeaders.map(h=>knownHeaders.get(normalHeader(h)))
 if(headers.some(h=>!h)||new Set(headers).size!==headers.length||requiredHeaders.some(h=>!headers.includes(h)))reject('Not a recognized REDCap data dictionary header. Use the original dictionary export, not participant records; unknown, duplicate or incomplete headers are not supported.')
 const supported=headers as Header[]
 const fields:Field[]=[]
 const names=new Set<string>()
 for(let i=0;i<rows.length;i++){
  const row=rows[i]
  if(row.length!==supported.length||row.some(v=>v.length>MAX_CELL))reject('Malformed or oversized CSV field in data row '+(i+1)+'.')
  const values:Partial<Record<Header,string>>={}
  supported.forEach((h,j)=>{values[h]=row[j]})
  const name=values[nameKey]||'',form=values[formKey]||'',type=values[typeKey]||''
  const validName=(v:string)=>v.length<=MAX_NAME&&/^[a-z][a-z0-9_]*$/.test(v)
  if(!validName(name)||!validName(form)||!fieldTypes.has(type)||!values[labelKey]?.trim())reject('Unsupported or incomplete field definition in data row '+(i+1)+'. Check the original REDCap dictionary format.')
  if(names.has(name))reject('Duplicate variable name in data row '+(i+1)+'. Resolve the ambiguity in the source dictionary.')
  names.add(name)
  fields.push({name,row:i+1,values})
 }
 return {headers:supported,fields}
}

function parseChoices(text:string){
 const result=new Map<string,string>()
 if(!text.trim())return null
 for(const item of text.split('|')){
  const comma=item.indexOf(',')
  if(comma<1)return null
  const code=item.slice(0,comma).trim(),label=item.slice(comma+1).trim()
  // Keep textual code identity (including leading zeroes); unsupported dynamic,
  // escaped, empty or duplicate syntax is not automatically reinterpreted.
  if(!/^[+-]?[A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(code)||!label||result.has(code)||/[\\{}]/.test(code))return null
  result.set(code,label)
 }
 return result
}
function choiceDiff(oldValue:string,newValue:string):ChoiceSummary{
 const a=parseChoices(oldValue),b=parseChoices(newValue)
 if(!a||!b)return {added:0,removed:0,labelsChanged:0,orderChanged:false,formattingOnly:false,ambiguous:true}
 let added=0,removed=0,labelsChanged=0
 for(const [code,label] of a){if(!b.has(code))removed++;else if(b.get(code)!==label)labelsChanged++}
 for(const code of b.keys())if(!a.has(code))added++
 const commonA=[...a.keys()].filter(c=>b.has(c)),commonB=[...b.keys()].filter(c=>a.has(c))
 const orderChanged=commonA.some((c,i)=>c!==commonB[i])
 return {added,removed,labelsChanged,orderChanged,formattingOnly:oldValue!==newValue&&!added&&!removed&&!labelsChanged&&!orderChanged,ambiguous:false}
}
export function compareDictionaries(current:Dictionary,draft:Dictionary):Result{
 const oldFields=new Map(current.fields.map(f=>[f.name,f]))
 const newFields=new Map(draft.fields.map(f=>[f.name,f]))
 const shared=HEADERS.filter(h=>h!==nameKey&&current.headers.includes(h)&&draft.headers.includes(h))
 const changes:Change[]=[]
 let added=0,removed=0,changed=0,unchanged=0
 for(const old of current.fields){
  const next=newFields.get(old.name)
  if(!next){removed++;changes.push({kind:'Removed',variable:old.name,currentRow:old.row,columns:[]});continue}
  const columns=shared.filter(h=>old.values[h]!==next.values[h])
  const oldChoice=choiceTypes.has(old.values[typeKey]||''),newChoice=choiceTypes.has(next.values[typeKey]||'')
  let choices:ChoiceSummary|undefined
  if(oldChoice&&newChoice){
   const diff=choiceDiff(old.values[choicesKey]||'',next.values[choicesKey]||'')
   if(columns.includes(choicesKey)||diff.ambiguous)choices=diff
  }
  if(columns.length){changed++;changes.push({kind:'Changed',variable:old.name,currentRow:old.row,draftRow:next.row,columns,choices})}
  else unchanged++
 }
 for(const next of draft.fields)if(!oldFields.has(next.name)){
  added++;changes.push({kind:'Added',variable:next.name,draftRow:next.row,columns:[]})
 }
 // Flag malformed choice definitions even if added/removed/unchanged, independently
 // of whether the surrounding field changed. Count distinct affected variables.
 const ambiguous=new Set<string>()
 for(const dictionary of [current,draft])for(const f of dictionary.fields)if(choiceTypes.has(f.values[typeKey]||'')&&!parseChoices(f.values[choicesKey]||''))ambiguous.add(f.name)
 const choiceWarnings=[...ambiguous].map(variable=>({variable,currentRow:oldFields.get(variable)?.row,draftRow:newFields.get(variable)?.row}))
 const oldOrder=current.fields.filter(f=>newFields.has(f.name)).map(f=>f.name)
 const newOrder=draft.fields.filter(f=>oldFields.has(f.name)).map(f=>f.name)
 return {currentCount:current.fields.length,draftCount:draft.fields.length,added,removed,changed,unchanged,reordered:oldOrder.some((f,i)=>f!==newOrder[i]),currentOnlyHeaders:current.headers.filter(h=>!draft.headers.includes(h)),draftOnlyHeaders:draft.headers.filter(h=>!current.headers.includes(h)),ambiguousChoices:ambiguous.size,choiceWarnings,changes}
}

export async function readFileDictionary(file:File):Promise<Dictionary>{
 if(!/\.csv$/i.test(file.name)||!file.size||file.size>MAX_BYTES)reject('Choose a non-empty .csv dictionary export of at most 2 MiB.')
 try{return readDictionary(new Uint8Array(await file.arrayBuffer()))}catch(e){if(e instanceof DictionaryError)throw e;return reject('Could not read the local dictionary file.')}
}
export function positionReport(result:Result){
 const rows:(string|number)[][]=[['Change','Current data row','Draft data row','Changed metadata columns','Choice codes added','Choice codes removed','Choice labels changed','Common choice order changed','Choice syntax ambiguous']]
 rows.push(['Summary: '+result.added+' added, '+result.removed+' removed, '+result.changed+' changed, '+result.unchanged+' unchanged','','','','','','','',''])
 if(result.reordered)rows.push(['Common variable order changed','','','','','','','',''])
 for(const w of result.choiceWarnings)rows.push(['Ambiguous choice syntax',w.currentRow??'',w.draftRow??'','','','','','','true'])
 if(result.currentOnlyHeaders.length||result.draftOnlyHeaders.length)rows.push(['Column sets differ; only shared columns compared','','',[...result.currentOnlyHeaders,...result.draftOnlyHeaders].join('; '),'','','','',''])
 for(const c of result.changes)rows.push([c.kind,c.currentRow??'',c.draftRow??'',c.columns.join('; '),c.choices?.ambiguous?'':c.choices?.added??'',c.choices?.ambiguous?'':c.choices?.removed??'',c.choices?.ambiguous?'':c.choices?.labelsChanged??'',c.choices?.ambiguous?'':c.choices?String(c.choices.orderChanged):'',c.choices?String(c.choices.ambiguous):''])
 // All cells are controlled static labels, numbers and known header names;
 // no uploaded filenames, variables, field definitions, formulas or choices.
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export function sampleDictionaries(){
 const make=(name:string,type:string,label:string,choice='',branch='')=>{
  const values=HEADERS.map(()=>'' as string);values[0]=name;values[1]='fictional_form';values[3]=type;values[4]=label;values[5]=choice;values[11]=branch;return values
 }
 const current=[HEADERS,make('sample_id','text','Fictional identifier'),make('preferred_colour','radio','Preferred colour','1, Blue | 2, Green'),make('colour_note','text','Colour note','','[preferred_colour] = 1'),make('old_note','text','Old sample note')]
 const draft=[HEADERS,make('sample_id','text','Fictional identifier'),make('preferred_colour','radio','Preferred colour','1, Green | 2, Blue'),make('colour_note','text','Colour note','','[preferred_colour] = 2'),make('new_note','text','New sample note')]
 return {current:Papa.unparse(current),draft:Papa.unparse(draft)}
}
