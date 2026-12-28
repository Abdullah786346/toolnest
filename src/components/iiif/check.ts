export const MAX_FILES=6
export const MAX_BYTES=2*1024*1024
export const MAX_TOTAL=8*1024*1024
const MAX_CANVASES=500,MAX_PAGES=2000,MAX_ANNOTATIONS=10000,MAX_ISSUES=300
const CONTEXT='http://iiif.io/api/presentation/3/context.json'
const ALT_CONTEXT='https://iiif.io/api/presentation/3/context.json'
export type Status='Error'|'Review'|'Unchecked'
type Section='items'|'annotations'
type Position={canvas?:number;section?:Section;page?:number;annotation?:number}
export type Issue=Position&{status:Status;code:string;message:string}
export type Report={file:number;canvases:number;pages:number;embeddedPages:number;annotations:number;targetsChecked:number;targetsMatched:number;bodiesNotChecked:number;errors:number;reviews:number;unchecked:number;issues:Issue[];issuesTruncated:boolean;partial:boolean;state:'checked'|'not checked'}
type ObjectValue=Record<string,unknown>
const object=(x:unknown):x is ObjectValue=>typeof x==='object'&&x!==null&&!Array.isArray(x)
const own=(x:ObjectValue,key:string)=>Object.hasOwn(x,key)
function absoluteHttp(value:unknown,allowFragment=true):value is string{
 if(typeof value!=='string'||!/^https?:\/\//i.test(value)||/\s/.test(value)||(!allowFragment&&value.includes('#')))return false
 try{const u=new URL(value);return !!u.hostname&&!u.username&&!u.password}catch{return false}
}
const sameBase=(value:string)=>value.split('#',1)[0]
const integer=(x:unknown)=>typeof x==='number'&&Number.isSafeInteger(x)&&x>0
const duration=(x:unknown)=>typeof x==='number'&&Number.isFinite(x)&&x>0

function baseTarget(target:unknown):{kind:'simple';base:string}|{kind:'invalid'}|{kind:'complex'}{
 if(typeof target==='string')return absoluteHttp(target)?{kind:'simple',base:sameBase(target)}:{kind:'invalid'}
 if(!object(target)||target.type!=='SpecificResource')return target===null||target===undefined?{kind:'invalid'}:{kind:'complex'}
 // Only plain source and an optional simple FragmentSelector; do not infer
 // nested selectors, arrays, refinedBy, state or other extension semantics.
 if(Object.keys(target).some(k=>!['type','source','selector','id'].includes(k)))return {kind:'complex'}
 if(own(target,'selector')){
  const s=target.selector
  if(!object(s)||s.type!=='FragmentSelector'||typeof s.value!=='string'||Object.keys(s).some(k=>!['type','value','conformsTo'].includes(k)))return {kind:'complex'}
 }
 const source=target.source
 if(object(source)&&(Object.keys(source).some(k=>!['id','type'].includes(k))||(own(source,'type')&&source.type!=='Canvas')))return {kind:'complex'}
 const id=object(source)?source.id:source
 return absoluteHttp(id)?{kind:'simple',base:sameBase(id)}:{kind:'invalid'}
}

const emptyReport=(file:number):Report=>({file,canvases:0,pages:0,embeddedPages:0,annotations:0,targetsChecked:0,targetsMatched:0,bodiesNotChecked:0,errors:0,reviews:0,unchecked:0,issues:[],issuesTruncated:false,partial:false,state:'not checked'})
export function fileError(file:number,code:'FILE_TYPE'|'FILE_READ_FAILED'):Report{
 const r=emptyReport(file);r.errors=1;r.issues=[{status:'Error',code,message:code==='FILE_TYPE'?'Choose a .json or .jsonld file.':'Could not read the local file.'}];return r
}
export function checkManifest(bytes:Uint8Array,file:number):Report{
 const r=emptyReport(file)
 const add=(status:Status,code:string,message:string,pos:Position={})=>{
  if(status==='Error')r.errors++;else if(status==='Review')r.reviews++;else r.unchecked++
  if(r.issues.length<MAX_ISSUES)r.issues.push({status,code,message,...pos});else r.issuesTruncated=true
 }
 if(!bytes.length||bytes.length>MAX_BYTES){add('Error','FILE_SIZE','Choose a non-empty UTF-8 JSON file of at most 2 MiB.');return r}
 let value:unknown
 try{value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{add('Error','INVALID_JSON','Invalid JSON or unsupported encoding.');return r}
 if(!object(value)){add('Error','NOT_MANIFEST','The root must be a Presentation 3 Manifest object.');return r}
 const context=value['@context']
 const contexts=Array.isArray(context)?context:[context]
 if(contexts.some(c=>typeof c==='string'&&/iiif\.io\/api\/presentation\/(?:2|4)(?:[./]|$)/i.test(c))||value['@type']==='sc:Manifest'){
  add('Unchecked','UNSUPPORTED_VERSION','Presentation 2 or 4 is outside this Presentation 3 preflight.');return r
 }
 if(value.type!=='Manifest'||![CONTEXT,ALT_CONTEXT].includes(contexts.at(-1) as string)){
  add('Error','NOT_PRESENTATION3_MANIFEST','Expected a Manifest with the Presentation 3 context as the final context.');return r
 }
 r.state='checked'
 if(contexts.at(-1)===ALT_CONTEXT)add('Review','NONCANONICAL_CONTEXT','The specification identifies the HTTP Presentation 3 context URI. Review this HTTPS variant.')
 if(contexts.length>1)add('Unchecked','EXTENSION_CONTEXTS','Additional JSON-LD contexts were not resolved or validated.')
 if(!Array.isArray(value.items)||!value.items.length){
  add('Error','MANIFEST_ITEMS','A Manifest needs a non-empty items array of Canvases.');return r
 }
 const ids=new Map<string,Position>()
 function definitionId(id:unknown,pos:Position,kind:string,withoutFragment=false){
  if(!absoluteHttp(id,!withoutFragment)){
   add('Error','INVALID_ID',kind+' ID must be an absolute HTTP(S) URI'+(withoutFragment?' without a fragment.':'.'),pos);return false
  }
  if(ids.has(id))add('Review','DUPLICATE_DEFINITION_ID','Repeated structural resource ID within this manifest; review repeated definitions and intentional reuse.',pos)
  else ids.set(id,pos)
  return true
 }
 definitionId(value.id,{},'Manifest')
 // Scope is intentionally limited: not a JSON-LD processor, no arbitrary traversal.
 if(!object(value.label)||!Object.values(value.label).some(v=>Array.isArray(v)&&v.some(x=>typeof x==='string'&&x.trim())))add('Error','MANIFEST_LABEL','Manifest label lacks a non-empty language-map string.')
 if(own(value,'annotations'))add('Unchecked','MANIFEST_ANNOTATIONS','Manifest-level commentary pages are outside this canvas-only target check.')
 if(own(value,'structures'))add('Unchecked','RANGES_UNCHECKED','Ranges and their targets were not traversed.')
 if(value.items.length>MAX_CANVASES){r.partial=true;add('Unchecked','CANVAS_LIMIT','Canvas limit reached; only the first 500 canvas positions were scanned.')}
 let pageLimit=false,annotationLimit=false
 for(let ci=0;ci<Math.min(value.items.length,MAX_CANVASES);ci++){
  r.canvases++
  const canvas=value.items[ci],pos:Position={canvas:ci+1}
  if(!object(canvas)||canvas.type!=='Canvas'){add('Error','NOT_CANVAS','Manifest item is not a Canvas object.',pos);continue}
  const canvasValid=definitionId(canvas.id,pos,'Canvas',true)
  const hasWidth=own(canvas,'width'),hasHeight=own(canvas,'height'),hasDuration=own(canvas,'duration')
  if(hasWidth!==hasHeight)add('Error','SPATIAL_PAIR','Spatial Canvas width and height must be supplied together.',pos)
  if((hasWidth&&!integer(canvas.width))||(hasHeight&&!integer(canvas.height)))add('Error','INVALID_SPATIAL_DIMENSION','Canvas width and height must be positive integers when present.',pos)
  if(hasDuration&&!duration(canvas.duration))add('Error','INVALID_DURATION','Canvas duration must be a positive finite number when present.',pos)
  if(!hasWidth&&!hasHeight&&!hasDuration)add('Error','MISSING_DIMENSION','Canvas needs spatial extent and/or temporal duration.',pos)
  for(const section of ['items','annotations'] as const){
   if(!own(canvas,section)){
    if(section==='items')add('Review','CANVAS_ITEMS_ABSENT','No painting Annotation Page items listed; check whether the empty Canvas is intentional.',{...pos,section})
    continue
   }
   const pages=canvas[section]
   if(!Array.isArray(pages)){add('Error','INVALID_PAGE_LIST','Canvas page list must be an array.',{...pos,section});continue}
   if(section==='items'&&!pages.length)add('Review','CANVAS_ITEMS_EMPTY','No painting Annotation Pages listed; review the intended Canvas content.',{...pos,section})
   for(let pi=0;pi<pages.length;pi++){
    if(r.pages>=MAX_PAGES){if(!pageLimit){r.partial=true;pageLimit=true;add('Unchecked','PAGE_LIMIT','Global page limit reached; remaining pages were not checked.')}break}
    r.pages++
    const page=pages[pi],pagePos={...pos,section,page:pi+1}
    if(!object(page)||page.type!=='AnnotationPage'){add('Unchecked','UNSUPPORTED_PAGE','Page is not an AnnotationPage object. Referenced or malformed resources were not dereferenced.',pagePos);continue}
    if(!own(page,'items')){
     if(!absoluteHttp(page.id))add('Error','INVALID_REFERENCE_ID','Referenced Annotation Page lacks an absolute HTTP(S) ID.',pagePos)
     add('Unchecked','REFERENCED_PAGE','Referenced Annotation Page was not fetched; targets remain unchecked.',pagePos);continue
    }
    definitionId(page.id,pagePos,'Annotation Page')
    if(!Array.isArray(page.items)){add('Error','INVALID_ANNOTATION_LIST','Embedded Annotation Page items must be an array.',pagePos);continue}
    r.embeddedPages++
    for(let ai=0;ai<page.items.length;ai++){
     if(r.annotations>=MAX_ANNOTATIONS){if(!annotationLimit){r.partial=true;annotationLimit=true;add('Unchecked','ANNOTATION_LIMIT','Global annotation limit reached; remaining annotations were not checked.')}break}
     r.annotations++
     const ann=page.items[ai],ap={...pagePos,annotation:ai+1}
     if(!object(ann)||ann.type!=='Annotation'){add('Error','NOT_ANNOTATION','Embedded entry is not an Annotation object.',ap);continue}
     // Annotation identifiers may be other valid absolute URIs under the Web
     // Annotation model; record supported HTTP IDs, but do not reject others.
     if(typeof ann.id==='string'&&absoluteHttp(ann.id))definitionId(ann.id,ap,'Annotation')
     else if(typeof ann.id!=='string'||!ann.id.trim())add('Review','ANNOTATION_ID_MISSING','Annotation ID is missing or not a non-empty string; review the annotation model.',ap)
     else add('Unchecked','ANNOTATION_ID_OTHER','Non-HTTP Annotation ID was not checked for definition identity.',ap)
     if(own(ann,'body'))r.bodiesNotChecked++
     const target=baseTarget(ann.target)
     if(target.kind==='complex'){add('Unchecked','COMPLEX_TARGET','Target array or complex object/selector is outside the supported target subset.',ap);continue}
     if(target.kind==='invalid'){add('Review','TARGET_MISSING_OR_INVALID','Annotation target is missing or is not a supported absolute HTTP(S) URI.',ap);continue}
     if(!canvasValid){add('Unchecked','CANVAS_ID_UNCHECKED','Cannot compare this target against the invalid containing Canvas ID.',ap);continue}
     r.targetsChecked++
     if(target.base===canvas.id)r.targetsMatched++
     else add('Review','TARGET_CANVAS_MISMATCH','Target base URI differs from the containing Canvas ID; review cross-Canvas or unintended target.',ap)
    }
   }
  }
 }
 return r
}
export function reportCSV(reports:Report[]){
 const rows:(string|number)[][]=[['File position','Status','Code','Canvas position','Canvas section','Page position','Annotation position']]
 for(const r of reports){
  rows.push([r.file,r.state,'SUMMARY: '+r.errors+' errors; '+r.reviews+' reviews; '+r.unchecked+' unchecked; '+r.bodiesNotChecked+' bodies not checked','','','',''])
  for(const i of r.issues)rows.push([r.file,i.status,i.code,i.canvas??'',i.section??'',i.page??'',i.annotation??''])
  if(r.issuesTruncated)rows.push([r.file,'Unchecked','ISSUE_DETAILS_TRUNCATED','','','',''])
 }
 // Only fixed codes, counters and array positions; never raw uploaded data.
 return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export const SAMPLE=JSON.stringify({
 '@context':CONTEXT,id:'https://example.org/manifest',type:'Manifest',label:{en:['Fictional preflight example']},
 items:[
  {id:'https://example.org/canvas/1',type:'Canvas',width:1000,height:800,items:[{id:'https://example.org/page/1',type:'AnnotationPage',items:[{id:'https://example.org/annotation/1',type:'Annotation',motivation:'painting',body:{id:'https://example.org/placeholder.jpg',type:'Image'},target:'https://example.org/canvas/2#xywh=0,0,100,100'}]}]},
  {id:'https://example.org/canvas/2',type:'Canvas',width:600,items:[{id:'https://example.org/page/external',type:'AnnotationPage'}]},
 ]
},null,2)
