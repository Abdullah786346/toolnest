// Task-specific copy reflects the tools' actual inputs, outputs, and limitations.
// This is also consumed during prerendering so crawlers see the same content as users.
export type ToolSeo = {
  title: string
  description: string
  intro: string
  steps: [string, string, string]
  note: string
}

export const toolSeo: Record<string, ToolSeo> = {
  'image-compressor': {
    title: 'Image Compressor – JPG, PNG & WebP to JPEG | ToolNest',
    description: 'Compress JPG, PNG or WebP to JPEG online. Adjust image quality, compare file sizes and preview before downloading. No file upload to a server.',
    intro: 'Use this image compressor when a website, email or application form needs a smaller picture. It converts the selected image to JPEG at your chosen quality without changing its pixel dimensions.',
    steps: ['Choose a JPG, PNG or WebP from your device.', 'Move the quality slider until the displayed file size is acceptable. Check the preview for unreadable text or blurry details.', 'Download the compressed JPEG and check the actual file size against your upload limit.'],
    note: 'JPEG does not preserve transparency, and an already optimized image may not become smaller. If a form also specifies width or height, resize the image first.',
  },
  'word-counter': {
    title: 'Online Word Counter: Count Words in Text, TXT & DOCX',
    description: 'Paste text or select a TXT or Word DOCX file to count words and characters online. Estimate reading and speaking time. Free, no sign-up.',
    intro: 'Count words in text, a UTF-8 TXT file or the main body text of a Word DOCX document. Check an essay, application, article or speech before submitting it.',
    steps: ['Type or paste your text, or select a supported TXT or DOCX file to load editable text locally.', 'Check the words and characters (with and without whitespace), then review the reading or speaking estimate.', 'Edit until you meet your target, then copy the final text.'],
    note: 'Reading and speaking times use approximate rates of 200 and 130 words per minute. Different platforms may count punctuation, emoji or words differently. The DOCX reader extracts ordinary main-body text, not all Word features; verify exact counts in Word or the receiving form.',
  },
  'image-to-text': {
    title: 'Image to Text Converter – Free English OCR | ToolNest',
    description: 'Extract editable English text from JPG, PNG or WebP images using free browser-based OCR. Review, copy or download the text without uploading photos.',
    intro: 'Turn a screenshot, photographed note or scanned English document into editable text. OCR is most reliable when the photo is sharp, straight and evenly lit.',
    steps: ['Choose a JPG, PNG or WebP with readable English text, or try the sample image.', 'Wait for OCR to finish, then compare names, numbers and punctuation with the source photo.', 'Correct any recognition errors and copy the text or download a plain-text file.'],
    note: 'This tool recognizes English text rather than translating an image. Handwriting, tilted pages and low-resolution screenshots may need manual corrections.',
  },
  'pdf-compressor': {
    title: 'Compress PDF Online – Keep Selectable Text | ToolNest',
    description: 'Reduce PDF file size by optimizing PDF streams locally. Compare the original and resulting sizes without rasterizing text. Free, no account.',
    intro: 'Optimize a PDF before emailing it or submitting a form. The compressor optimizes PDF streams rather than flattening pages into images, so the document keeps its selectable text.',
    steps: ['Select the PDF you want to compress.', 'Click Compress PDF and compare the measured file sizes.', 'Download the result and reopen it to confirm your pages and text are intact.'],
    note: 'Savings depend on the source file. Already optimized or image-heavy PDFs may show little or no reduction; the tool does not promise a specific file size.',
  },
  'pdf-merger': {
    title: 'Merge PDF Files Online – Set Page Order | ToolNest',
    description: 'Combine two or more PDFs into one file, arrange them in your chosen order and download the merged document. Free browser-based PDF merger.',
    intro: 'Combine a form, supporting pages and other PDFs into one document in the order you want: useful for applications, reports, and email attachments.',
    steps: ['Select at least two PDF files.', 'Arrange the input files in reading order and remove any unwanted files.', 'Merge PDFs, download the result and check the page order in your PDF viewer.'],
    note: 'The merger copies pages, but review document-level features such as bookmarks, interactive forms or signatures before sending an important file.',
  },
  'pdf-splitter': {
    title: 'Split PDF Online – Separate Pages or Ranges | ToolNest',
    description: 'Split a PDF into individual pages or custom page ranges. Download separate PDF files in a ZIP, privately in your browser without signing up.',
    intro: 'Use the PDF splitter when you need several separate files instead of one long document, such as splitting a report into chapters or sending selected ranges to different recipients.',
    steps: ['Select the original PDF.', 'Leave Page groups blank for individual pages, or enter ranges such as 1–3, 4–6.', 'Click Split PDF and open the ZIP download to check each separate file.'],
    note: 'If you need several nonconsecutive pages together in one new PDF instead of separate files, use Extract PDF Pages.',
  },
  'pdf-to-word': {
    title: 'PDF to Word Converter – Extract Editable Text | ToolNest',
    description: 'Extract selectable text from a PDF into an editable Word document. Convert locally, with no server uploads. Does not reproduce the original layout.',
    intro: 'Convert a text-based PDF to a Word document when your goal is to edit or reuse the written content rather than recreate the exact visual layout.',
    steps: ['Select a PDF that contains selectable text.', 'Click Create Word document to extract the text.', 'Download the Word document and review paragraph order and formatting before editing.'],
    note: 'This is text extraction, not a full layout-preserving conversion: images, columns and original typography are not reproduced. For an image-only English scan, OCR PDF can help create searchable text first.',
  },
  'pdf-to-excel': {
    title: 'PDF to Excel – Export Text Lines to XLSX | ToolNest',
    description: 'Export selectable PDF text to an Excel workbook with page and line numbers. Free local browser tool; does not automatically reconstruct tables.',
    intro: 'Export selectable PDF text lines to a worksheet when you need to organize, review or search text from a document in Excel.',
    steps: ['Select a PDF with readable, selectable text.', 'Click Create Excel workbook to extract its text lines and corresponding page numbers.', 'Download the workbook and arrange columns or tables as needed.'],
    note: 'The output is a text-line export with page and line numbers, not automatic table recognition. Scanned or complex multi-column PDFs require additional work.',
  },
  'pdf-to-powerpoint': {
    title: 'PDF to PowerPoint – Convert Pages to PPTX | ToolNest',
    description: 'Turn each PDF page into a PowerPoint image slide. Create a PPTX in your browser without sending the PDF to a server or creating an account.',
    intro: 'Turn a PDF into a PowerPoint presentation when you want to display the original pages as slides. Each PDF page becomes an image on its own slide.',
    steps: ['Select the PDF presentation or document from your device.', 'Click Create PowerPoint and let the tool render the pages.', 'Download the PPTX and open it in slideshow mode to verify slide order and readability.'],
    note: 'The slide contents are images, so text and graphics are not individually editable. For editing text, use PDF to Word; for inserting a small selection of pages, export them as JPGs.',
  },
  'csv-to-json': {
    title: 'CSV to JSON Converter – Keep Leading Zeros | ToolNest',
    description: 'Convert comma-separated CSV with headers to a JSON array. Preserve text values and leading zeros, check row lengths, and download valid JSON locally.',
    intro: 'Convert CSV rows with column headers into a JSON array of objects. Values are preserved as strings, so identifiers such as 00501 do not lose their leading zeros.',
    steps: ['Paste comma-separated text with unique, nonempty column names in the first row.', 'Click Convert to JSON. Fix any duplicate headers or data rows with the wrong number of fields.', 'Review the JSON output or download the converted.json file.'],
    note: 'This converter expects comma-delimited CSV and does not automatically coerce strings into numbers, booleans or dates. Check how your receiving application expects to interpret data.',
  },
}
