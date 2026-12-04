type PdfOption =
  | { key: string; label: string; type: 'text' | 'password' | 'number'; placeholder?: string; initial?: string; required?: boolean }
  | { key: string; label: string; type: 'select'; choices: readonly string[] }

const pages = { key: 'pages', label: 'Pages', type: 'text', placeholder: 'All pages, or e.g. 1, 3–5' } as const

export const pdfTools = {
  'pdf-merger': { name: 'PDF Merger', action: 'Merge PDFs', description: 'Combine PDF pages into one document in the order you select.', minFiles: 2 },
  'pdf-compressor': { name: 'PDF Compressor', action: 'Compress PDF', description: 'Optimize PDF streams and compare the actual file size without rasterizing text.' },
  'pdf-splitter': { name: 'Split PDF', action: 'Split PDF', description: 'Save individual pages or page ranges as separate PDFs in a ZIP.', fields: [{ ...pages, label: 'Page groups', placeholder: 'Leave blank for each page, or enter 1–3, 4–6' }] },
  'extract-pdf-pages': { name: 'Extract PDF Pages', action: 'Extract pages', description: 'Copy selected pages into a new PDF.', fields: [{ ...pages, required: true, placeholder: 'e.g. 2, 4–6' }] },
  'remove-pdf-pages': { name: 'Remove PDF Pages', action: 'Remove pages', description: 'Create a copy of a PDF without the pages you select.', fields: [{ ...pages, required: true, placeholder: 'e.g. 2, 4–6' }] },
  'organize-pdf': { name: 'Organize PDF', action: 'Reorder pages', description: 'Arrange PDF pages in a new order and omit pages you don’t need.', fields: [{ ...pages, label: 'New page order', required: true, placeholder: 'e.g. 3, 1, 2' }] },
  'rotate-pdf': { name: 'Rotate PDF', action: 'Rotate pages', description: 'Rotate all or selected PDF pages in 90-degree steps.', fields: [pages, { key: 'angle', label: 'Rotation clockwise', type: 'select', choices: ['90', '180', '270'] }] },
  'crop-pdf': { name: 'Crop PDF', action: 'Crop pages', description: 'Trim visible margins from PDF pages. Cropping can hide content without removing it from the file.', fields: [pages,
    ...['Top', 'Right', 'Bottom', 'Left'].map((side) => ({ key: side.toLowerCase(), label: `${side} margin (PDF points)`, type: 'number' as const, initial: '0', required: true })),
  ] },
  'pdf-page-numbers': { name: 'Add PDF Page Numbers', action: 'Add page numbers', description: 'Number PDF pages and choose a starting number and position.', fields: [
    { key: 'start', label: 'Start at', type: 'number', initial: '1', required: true },
    { key: 'position', label: 'Position', type: 'select', choices: ['Bottom center', 'Bottom right', 'Top right'] },
  ] },
  'watermark-pdf': { name: 'Watermark PDF', action: 'Add watermark', description: 'Add a translucent text watermark to a PDF.', fields: [{ key: 'text', label: 'Watermark text', type: 'text', placeholder: 'e.g. DRAFT', required: true }, pages] },
  'edit-pdf': { name: 'Add Text to PDF', action: 'Add text', description: 'Place a text note on a PDF page at the position you select.', fields: [
    { key: 'text', label: 'Text', type: 'text', required: true },
    { key: 'page', label: 'Page number', type: 'number', initial: '1', required: true },
    { key: 'position', label: 'Position', type: 'select', choices: ['Top left', 'Bottom left', 'Bottom right'] },
  ] },
  'sign-pdf': { name: 'Sign PDF', action: 'Add typed signature', description: 'Place your typed name on a PDF as a visual signature. This does not add a digital certificate or request signatures.', fields: [
    { key: 'text', label: 'Name to sign with', type: 'text', required: true },
    { key: 'page', label: 'Page number', type: 'number', initial: '1', required: true },
    { key: 'position', label: 'Position', type: 'select', choices: ['Bottom right', 'Bottom left', 'Top left'] },
  ] },
  'repair-pdf': { name: 'Repair PDF', action: 'Try repair', description: 'Try to rebuild a damaged PDF. Recovery depends on how much of the file can be read.' },
  'protect-pdf': { name: 'Protect PDF', action: 'Encrypt PDF', description: 'Require a password to open your PDF using AES-256 encryption.', fields: [{ key: 'password', label: 'New password', type: 'password', required: true }] },
  'unlock-pdf': { name: 'Unlock PDF', action: 'Remove password', description: 'Remove password protection from a PDF you can already open with its current password.', fields: [{ key: 'password', label: 'Current PDF password', type: 'password', required: true }] },
  'pdf-to-jpg': { name: 'PDF to JPG', action: 'Convert to JPG', description: 'Render PDF pages to JPG images. Multiple pages download together as a ZIP.', fields: [pages] },
  'pdf-to-powerpoint': { name: 'PDF to PowerPoint', action: 'Create PowerPoint', description: 'Turn each PDF page into an image slide in a PowerPoint file. Slide contents remain images.' },
  'pdf-to-word': { name: 'PDF to Word', action: 'Create Word document', description: 'Extract selectable PDF text to an editable Word document. Page layout and images are not reproduced.' },
  'pdf-to-excel': { name: 'PDF to Excel', action: 'Create Excel workbook', description: 'Export selectable PDF text lines to an Excel worksheet, with page and line numbers.' },
  'pdf-to-markdown': { name: 'PDF to Markdown', action: 'Download Markdown', description: 'Extract selectable PDF text into a Markdown file with a heading for each page.' },
  'ocr-pdf': { name: 'OCR PDF', action: 'Make PDF searchable', description: 'Recognize English text in scanned pages and create a searchable PDF from rendered copies of those pages.' },
  'redact-pdf': { name: 'Redact PDF Area', action: 'Apply redaction', description: 'Black out a rectangular area on selected pages. Rebuilds the entire PDF from images and discards the original text, forms, links and attachments.', fields: [
    { ...pages, label: 'Pages to redact' },
    ...['Left', 'Top', 'Width', 'Height'].map((name) => ({ key: name.toLowerCase(), label: `${name} (% of page)`, type: 'number' as const, required: true })),
  ] },
  'pdf-forms': { name: 'Fill PDF Forms', action: 'Fill PDF form', description: 'Fill an existing interactive PDF form. Supports text fields, checkboxes, dropdowns, option lists and radio buttons.' },
  'compare-pdf': { name: 'Compare PDF Text', action: 'Compare text', description: 'Compare selectable text on matching pages of two PDFs and download a report. Visual changes aren’t compared.', minFiles: 2, maxFiles: 2 },
} satisfies Record<string, { name: string; action: string; description: string; minFiles?: number; maxFiles?: number; fields?: readonly PdfOption[] }>

export type PdfToolSlug = keyof typeof pdfTools
export const getPdfTool = (slug: PdfToolSlug): { name: string; action: string; description: string; minFiles?: number; maxFiles?: number; fields?: readonly PdfOption[] } => pdfTools[slug]
export const isPdfTool = (slug: string): slug is PdfToolSlug => Object.hasOwn(pdfTools, slug)
