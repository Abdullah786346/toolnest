import { PDFCheckBox, PDFDocument, PDFDropdown, PDFOptionList, PDFRadioGroup, PDFTextField, StandardFonts, degrees, rgb, type PDFPage } from 'pdf-lib'
import JSZip from 'jszip'
import type { PdfToolSlug } from '../data/pdfTools'

type PdfResult = { blob?: Blob; filename?: string; summary?: string }
type Options = Record<string, string>

export async function inspectPdfForm(file: File) {
  const document = await PDFDocument.load(await file.arrayBuffer())
  return document.getForm().getFields().flatMap<{ key: string; initial: string; choices?: string[] }>((field) => {
    const key = field.getName()
    if (field instanceof PDFTextField) return [{ key, initial: field.getText() ?? '', choices: undefined }]
    if (field instanceof PDFCheckBox) return [{ key, initial: field.isChecked() ? 'Checked' : 'Unchecked', choices: ['Unchecked', 'Checked'] }]
    if (field instanceof PDFDropdown || field instanceof PDFOptionList) return [{ key, initial: field.getSelected()[0] ?? '', choices: ['', ...field.getOptions()] }]
    if (field instanceof PDFRadioGroup) return [{ key, initial: field.getSelected() ?? '', choices: ['', ...field.getOptions()] }]
    return []
  }).map((field) => ({ ...field, label: field.key }))
}

const pdf = (bytes: Uint8Array) => new Blob([bytes.slice()], { type: 'application/pdf' })
const stem = (name: string) => name.replace(/\.pdf$/i, '')

export function pageGroups(value: string, count: number) {
  if (!value.trim()) return Array.from({ length: count }, (_, index) => [index])

  return value.trim().split(',').map((term) => {
    const match = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(term.trim())
    if (!match) throw new Error('Enter page numbers or ranges separated by commas, such as 1, 3–5.')
    const start = Number(match[1])
    const end = Number(match[2] ?? start)
    if (start < 1 || end < start || end > count) {
      throw new Error(`Use page numbers from 1 to ${count}, with ranges in ascending order.`)
    }
    return Array.from({ length: end - start + 1 }, (_, index) => start + index - 1)
  })
}

async function copyPages(source: PDFDocument, indexes: number[]) {
  if (!indexes.length) throw new Error('Keep at least one page in the output.')
  const result = await PDFDocument.create()
  for (const page of await result.copyPages(source, indexes)) result.addPage(page)
  return result
}

function runQpdf(file: File, args: string[]) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const worker = new Worker(new URL('./pdfWorker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }: MessageEvent<{ bytes?: Uint8Array; error?: string }>) => {
      worker.terminate()
      if (data.bytes) resolve(data.bytes)
      else reject(new Error(data.error))
    }
    worker.onerror = () => {
      worker.terminate()
      reject(new Error('The PDF engine could not run in this browser.'))
    }
    worker.postMessage({ file, args })
  })
}

function formatSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

export async function processPdf(mode: PdfToolSlug, files: File[], options: Options, onProgress: (message: string) => void): Promise<PdfResult> {
  const file = files[0]
  const base = stem(file.name)
  if (mode === 'pdf-compressor' || mode === 'protect-pdf' || mode === 'unlock-pdf' || mode === 'repair-pdf') {

    const args = mode === 'pdf-compressor'
      ? ['--object-streams=generate', '--recompress-flate', '--compression-level=9', '--stream-data=compress']
      : mode === 'protect-pdf'
        ? ['--encrypt', options.password, crypto.randomUUID(), '256', '--']
        : mode === 'unlock-pdf'
          ? [`--password=${options.password}`, '--decrypt']
          : []
    const bytes = await runQpdf(file, args)
    if (mode === 'pdf-compressor' && bytes.byteLength >= file.size) {
      return { summary: `The original is ${formatSize(file.size)}. Lossless optimization could not make it smaller.` }
    }
    return {
      blob: pdf(bytes),
      filename: `${base}-${{ 'pdf-compressor': 'compressed', 'protect-pdf': 'protected', 'unlock-pdf': 'unlocked', 'repair-pdf': 'recovered' }[mode]}.pdf`,
      summary: mode === 'pdf-compressor' ? `${formatSize(file.size)} → ${formatSize(bytes.byteLength)}` : undefined,
    }
  }

  if (mode === 'pdf-to-jpg' || mode === 'pdf-to-powerpoint' || mode === 'pdf-to-word' ||
      mode === 'pdf-to-excel' || mode === 'pdf-to-markdown' || mode === 'compare-pdf' || mode === 'ocr-pdf' || mode === 'redact-pdf') {
    const { convertPdf } = await import('./pdfConversions')
    return convertPdf(mode, files, options, onProgress)
  }

  if (mode === 'pdf-merger') {
    const output = await PDFDocument.create()
    for (const input of files) {
      const document = await PDFDocument.load(await input.arrayBuffer())
      const pages = await output.copyPages(document, document.getPageIndices())
      pages.forEach((page) => output.addPage(page))
    }
    return { blob: pdf(await output.save()), filename: 'merged.pdf', summary: `${output.getPageCount()} pages` }
  }

  const document = await PDFDocument.load(await file.arrayBuffer())
  if (mode === 'pdf-forms') {
    const form = document.getForm()
    for (const [name, value] of Object.entries(options)) {
      const field = form.getField(name)
      if (field instanceof PDFTextField) field.setText(value)
      if (field instanceof PDFCheckBox) {
        if (value === 'Checked') field.check()
        else field.uncheck()
      }
      if (field instanceof PDFDropdown || field instanceof PDFOptionList || field instanceof PDFRadioGroup) {
        if (value) field.select(value)
        else field.clear()
      }
    }
    return { blob: pdf(await document.save()), filename: `${base}-filled.pdf` }
  }
  const groups = pageGroups(options.pages ?? '', document.getPageCount())
  const indexes = groups.flat()
  let result = document
  if (mode === 'pdf-splitter') {
    const zip = new JSZip()
    for (const [index, group] of groups.entries()) {
      onProgress(`Creating file ${index + 1} of ${groups.length}…`)
      const part = await copyPages(document, group)
      zip.file(`${base}-part-${index + 1}.pdf`, await part.save())
    }
    return { blob: await zip.generateAsync({ type: 'blob' }), filename: `${base}-split.zip`, summary: `${groups.length} PDF files` }
  }

  if (mode === 'organize-pdf' || mode === 'extract-pdf-pages' || mode === 'remove-pdf-pages') {
    const keep = mode === 'remove-pdf-pages' ? document.getPageIndices().filter((index) => !indexes.includes(index)) : indexes
    result = await copyPages(document, keep)
  }

  const selected = [...new Set(indexes)].map((index) => document.getPage(index))
  if (mode === 'rotate-pdf') {
    selected.forEach((page) => page.setRotation(degrees((page.getRotation().angle + Number(options.angle)) % 360)))
  }

  if (mode === 'crop-pdf') {
    const [top, right, bottom, left] = ['top', 'right', 'bottom', 'left'].map((side) => Number(options[side]))
    if ([top, right, bottom, left].some((margin) => !Number.isFinite(margin) || margin < 0)) throw new Error('Margins must be zero or greater.')
    for (const page of selected) {
      const box = page.getCropBox()
      const width = box.width - left - right
      const height = box.height - top - bottom
      if (width <= 0 || height <= 0) throw new Error('The crop margins must leave a visible area on each selected page.')
      page.setCropBox(box.x + left, box.y + bottom, width, height)
    }
  }

  if (mode === 'pdf-page-numbers' || mode === 'watermark-pdf' || mode === 'edit-pdf' || mode === 'sign-pdf') {
    const font = await document.embedFont(mode === 'sign-pdf' ? StandardFonts.TimesRomanItalic : StandardFonts.Helvetica)
    const draw = (page: PDFPage, text: string, position: string, size: number) => {
      const box = page.getCropBox()
      const maxWidth = Math.max(1, box.width - 32)
      const width = font.widthOfTextAtSize(text, size)
      if (width > maxWidth) size *= maxWidth / width
      const textWidth = font.widthOfTextAtSize(text, size)
      const x = position.endsWith('right') ? box.width - textWidth - 16 : position.endsWith('center') ? (box.width - textWidth) / 2 : 16
      const y = position.startsWith('Top') ? box.height - size - 16 : position.startsWith('Middle') ? (box.height - size) / 2 : 16

      page.drawText(text, {
        x: box.x + x, y: box.y + y, font, size,
        opacity: mode === 'watermark-pdf' ? 0.25 : 1,
        color: rgb(0.14, 0.20, 0.18),
      })
    }
    try {
      if (mode === 'pdf-page-numbers') {
        const start = Number(options.start)
        if (!Number.isSafeInteger(start) || start < 1) throw new Error('Start at a positive whole number.')
        selected.forEach((page, index) => draw(page, String(start + index), options.position, 10))
      } else if (mode === 'watermark-pdf') {
        selected.forEach((page) => draw(page, options.text, 'Middle center', 40))
      } else {
        const [index] = pageGroups(options.page, document.getPageCount()).flat()
        draw(document.getPage(index), options.text, options.position, mode === 'sign-pdf' ? 22 : 14)
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('cannot encode')) {
        throw new Error('Some characters are unavailable in the built-in PDF font.')
      }
      throw error
    }
  }

  return { blob: pdf(await result.save()), filename: `${base}-${mode}.pdf`, summary: `${result.getPageCount()} pages` }
}
