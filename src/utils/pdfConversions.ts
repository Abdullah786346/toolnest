import { getDocument, GlobalWorkerOptions, type PDFPageProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { PDFDocument } from 'pdf-lib'
import JSZip from 'jszip'
import { pageGroups } from './pdfOperations'

GlobalWorkerOptions.workerSrc = workerUrl

async function render(page: PDFPageProxy) {
  const full = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: Math.min(2, 2400 / Math.max(full.width, full.height)) })
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  await page.render({ canvas, viewport, background: '#ffffff' }).promise
  return canvas
}

type Conversion = 'pdf-to-jpg' | 'pdf-to-powerpoint' | 'pdf-to-word' | 'pdf-to-excel' | 'pdf-to-markdown' | 'compare-pdf' | 'ocr-pdf' | 'redact-pdf'

export async function convertPdf(mode: Conversion, files: File[], options: Record<string, string>, progress: (message: string) => void) {
  const open = async (file: File) => getDocument({ data: await file.arrayBuffer(), useSystemFonts: true })
  const tasks: Awaited<ReturnType<typeof open>>[] = []
  const filename = files[0].name.replace(/\.pdf$/i, '')
  try {
    for (const file of files) tasks.push(await open(file))
    const [pdf, other] = await Promise.all(tasks.map((task) => task.promise))
    const indexes = [...new Set(pageGroups(options.pages ?? '', pdf.numPages).flat())]
    const text = async (source: typeof pdf, pages: number[]) => {
      const result: string[] = []
      for (const [index, number] of pages.entries()) {
        progress(`Reading page ${index + 1} of ${pages.length}…`)
        const page = await source.getPage(number + 1)
        const content = await page.getTextContent()
        result.push(content.items.map((item) => 'str' in item ? item.str + (item.hasEOL ? '\n' : '') : '').join('').trim())
        page.cleanup()
      }
      return result
    }

    if (mode === 'ocr-pdf' || mode === 'redact-pdf') {
      const output = await PDFDocument.create()
      const [left, top, width, height] = ['left', 'top', 'width', 'height'].map((key) => Number(options[key]) / 100)
      if (mode === 'redact-pdf' && (![left, top, width, height].every(Number.isFinite) ||
          left < 0 || top < 0 || width <= 0 || height <= 0 || left + width > 1 || top + height > 1)) {
        throw new Error('Enter positive width and height and keep the rectangle inside the page.')
      }
      const worker = mode === 'ocr-pdf' ? await (await import('./imageOcr')).createEnglishOcrWorker() : undefined
      try {
        for (let index = 0; index < pdf.numPages; index++) {
          progress(`Processing page ${index + 1} of ${pdf.numPages}…`)
          const page = await pdf.getPage(index + 1)
          const canvas = await render(page)
          if (worker) {
            const { data } = await worker.recognize(canvas, {}, { pdf: true, text: false })
            if (!data.pdf) throw new Error('The OCR engine could not create a searchable page.')
            const recognized = await PDFDocument.load(Uint8Array.from(data.pdf))
            const [copy] = await output.copyPages(recognized, [0])
            output.addPage(copy)
          } else {
            if (indexes.includes(index)) {
              const context = canvas.getContext('2d')!
              context.fillStyle = '#000000'
              const x = Math.floor(canvas.width * left)
              const y = Math.floor(canvas.height * top)
              context.fillRect(x, y, Math.ceil(canvas.width * (left + width)) - x, Math.ceil(canvas.height * (top + height)) - y)
            }
            const image = await output.embedPng(canvas.toDataURL('image/png'))
            const viewport = page.getViewport({ scale: 1 })
            output.addPage([viewport.width, viewport.height]).drawImage(image, { x: 0, y: 0, width: viewport.width, height: viewport.height })
          }
          page.cleanup()
        }
      } finally {
        await worker?.terminate()
      }
      return { blob: new Blob([(await output.save()).slice()], { type: 'application/pdf' }),
        filename: `${filename}-${mode === 'ocr-pdf' ? 'searchable' : 'redacted'}.pdf` }
    }

    if (mode === 'pdf-to-jpg' || mode === 'pdf-to-powerpoint') {
      const zip = new JSZip()
      const presentation = mode === 'pdf-to-powerpoint' ? new (await import('pptxgenjs')).default() : undefined
      if (presentation) presentation.layout = 'LAYOUT_WIDE'
      for (const [index, number] of indexes.entries()) {
        progress(`Rendering page ${index + 1} of ${indexes.length}…`)
        const page = await pdf.getPage(number + 1)
        const canvas = await render(page)
        if (presentation) {
          const scale = Math.min(13.333 / canvas.width, 7.5 / canvas.height)
          const w = canvas.width * scale
          const h = canvas.height * scale
          presentation.addSlide().addImage({ data: canvas.toDataURL('image/jpeg', 0.92), x: (13.333 - w) / 2, y: (7.5 - h) / 2, w, h })
        } else {
          const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Could not create a JPG image.')), 'image/jpeg', 0.92))
          const name = `${filename}-page-${number + 1}.jpg`
          if (indexes.length === 1) return { blob, filename: name }
          zip.file(name, blob)
        }
        page.cleanup()
      }
      if (presentation) return { blob: await presentation.write({ outputType: 'blob' }) as Blob, filename: `${filename}.pptx` }
      return { blob: await zip.generateAsync({ type: 'blob' }), filename: `${filename}-jpg.zip` }
    }

    const pages = await text(pdf, indexes)
    if (mode === 'compare-pdf') {
      const otherPages = await text(other, Array.from({ length: other.numPages }, (_, index) => index))
      if (!pages.some(Boolean) || !otherPages.some(Boolean)) {
        throw new Error('Both PDFs need selectable text. Use OCR PDF first for scanned documents.')
      }
      const changes = Array.from({ length: Math.max(pages.length, otherPages.length) }, (_, index) => index)
        .filter((index) => pages[index] !== otherPages[index])
      const report = changes.map((index) => `Page ${index + 1}\n--- ${files[0].name}\n${pages[index] ?? '[Page absent]'}\n+++ ${files[1].name}\n${otherPages[index] ?? '[Page absent]'}`).join('\n\n')
      const summary = changes.length ? `${changes.length} pages with text differences` : 'No selectable text differences detected'
      return { blob: new Blob([`${summary}\n\n${report}`], { type: 'text/plain' }), filename: 'pdf-comparison.txt', summary }
    }

    if (!pages.some(Boolean)) throw new Error('This PDF has no selectable text to export.')
    if (mode === 'pdf-to-word') {
      const { Document, Packer, Paragraph } = await import('docx')
      const document = new Document({ sections: pages.map((page) => ({ children: page.split('\n').map((line) => new Paragraph(line)) })) })
      return { blob: await Packer.toBlob(document), filename: `${filename}.docx` }
    }
    if (mode === 'pdf-to-excel') {
      const { default: writeExcel } = await import('write-excel-file/browser')
      const rows = [['Page', 'Line', 'Text'], ...pages.flatMap((page, index) => page.split('\n').map((line, number) => [index + 1, number + 1, line]))]
      return { blob: await writeExcel(rows).toBlob(), filename: `${filename}.xlsx` }
    }
    const markdown = pages.map((page, index) => `## Page ${index + 1}\n\n${page}`).join('\n\n')
    return { blob: new Blob([markdown], { type: 'text/markdown;charset=utf-8' }), filename: `${filename}.md` }
  } finally {
    await Promise.allSettled(tasks.map((task) => task.destroy()))
  }
}
