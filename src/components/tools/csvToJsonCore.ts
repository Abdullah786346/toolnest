// Papa Parse 5.7.1 emits the end cursor of each logical record when skipEmptyLines is false.
// Its string parser strips one leading BOM before reporting cursor offsets.
export function createCsvCollector(input:string){
 const source=input.replace(/^\uFEFF/,'')
 let previous=0
 let keys:string[]|null=null
 let error=''
 let dataRows=0
 const records:Record<string,string>[]=[]
 function add(row:string[],cursor:number,linebreak:string,parseError?:string){
  if(error)return
  if(parseError){error=parseError;return}
  if(!Number.isSafeInteger(cursor)||cursor<previous||cursor>source.length||!['\n','\r','\r\n'].includes(linebreak)){
   error='Could not verify the CSV record boundaries.'
   return
  }
  const raw=source.slice(previous,cursor)
  previous=cursor
  // An empty logical record is different from a record that explicitly contains "".
  // Match only an empty span or exactly the parser's newline, never trim field text.
  if(row.length===1&&row[0]===''&&(raw===''||raw===linebreak))return
  if(raw===''){error='Could not verify the CSV record boundaries.';return}
  if(!keys){
   keys=row.map(v=>v.trim())
   if(!keys.length||keys.some(key=>!key)||new Set(keys).size!==keys.length)
    error='The first row must contain unique, nonempty column names.'
   return
  }
  dataRows++
  if(row.length!==keys.length){
   error=`Data row ${dataRows} has ${row.length} fields. The header has ${keys.length}.`
   return
  }
  records.push(Object.fromEntries(keys.map((key,index)=>[key,row[index]])))
 }
 function finish(){
  if(error)return {error,output:''}
  if(previous!==source.length)return {error:'Could not verify the complete CSV input.',output:''}
  if(!keys)return {error:'The first row must contain unique, nonempty column names.',output:''}
  return {error:'',output:JSON.stringify(records,null,2)}
 }
 return {add,finish,get error(){return error}}
}
