import test from 'node:test'
import assert from 'node:assert/strict'
import JSZip from 'jszip'
import {countText,extractMainText,readDocument,MAX_TEXT} from '../src/components/wordCounter/read.ts'
const doc=s=>'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+s+'</w:body></w:document>'
const p=s=>'<w:p>'+s+'</w:p>'
const run=s=>'<w:r><w:t>'+s+'</w:t></w:r>'
async function fixture(xml,compression='DEFLATE'){
 const z=new JSZip();z.file('[Content_Types].xml','<Types/>');z.file('word/document.xml',xml);z.file('word/header1.xml',doc(p(run('Ignored header'))))
 return new File([await z.generateAsync({type:'uint8array',compression})],'fictional.docx')
}
test('count text and timing, blank and whitespace-only paragraphs',()=>{
 assert.deepEqual(countText('One two.\n\nThree!'),{words:3,characters:16,charactersNoSpaces:13,sentences:2,paragraphs:2,readingTimeMin:'0.0',speakingTimeMin:'0.0'})
 assert.equal(countText('  \n ').words,0)
})
test('ordinary main document runs, paragraphs, tables and skip deleted/hidden runs',()=>{
 const xml=doc(p(run('Hel')+run('lo &amp; world')+'<w:del>'+run('deleted')+'</w:del><w:r><w:rPr><w:vanish/></w:rPr><w:t>hidden</w:t></w:r>')+'<w:tbl><w:tr><w:tc>'+p(run('Table text'))+'</w:tc></w:tr></w:tbl>')
 assert.equal(extractMainText(xml),'Hello & world\nTable text')
})
test('DOCX stored and deflated body only; local text import with UTF-8',async()=>{
 for(const compression of ['STORE','DEFLATE'])assert.equal(await readDocument(await fixture(doc(p(run('Fictional example'))),compression)),'Fictional example')
 assert.equal(await readDocument(new File(['Urdu مثال'],'text.txt')),'Urdu مثال')
})
test('unsafe, malformed, invalid encoding, unsupported file and oversized document rejected',async()=>{
 for(const xml of ['<!DOCTYPE w:document SYSTEM "https://example.org/a">'+doc(''),'<w:document>','<other/>',doc(p(run('a'.repeat(MAX_TEXT))))])await assert.rejects(readDocument(await fixture(xml)))
 await assert.rejects(readDocument(new File(['abc'],'old.doc')))
 await assert.rejects(readDocument(new File([new Uint8Array([255])],'bad.txt')))
 await assert.rejects(readDocument(new File([new Uint8Array(MAX_TEXT+1)],'large.txt')))
})
