import {PDFDocument,PDFName,PDFNumber,PDFString} from 'pdf-lib'
export async function fictionalPDF(){
 const pdf=await PDFDocument.create()
 for(let i=0;i<7;i++)pdf.addPage([300,400])
 const ctx=pdf.context
 const style=(prefix:string|null,kind:string|null)=>ctx.obj({...prefix!==null?{P:PDFString.of(prefix)}:{},...kind?{S:PDFName.of(kind),St:PDFNumber.of(1)}:{}})
 pdf.catalog.set(PDFName.of('PageLabels'),ctx.obj({Nums:[PDFNumber.of(0),style('Cover',null),PDFNumber.of(1),style(null,'r'),PDFNumber.of(3),style(null,'D'),PDFNumber.of(5),style('A-','D')]}))
 return pdf.save()
}
