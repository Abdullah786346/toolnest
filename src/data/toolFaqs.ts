import type { Tool } from '../data'

export interface FaqItem {
  question: string
  answer: string
}

export const TOOL_SPECIFIC_FAQS: Record<string, FaqItem[]> = {
  'image-to-text': [
    {
      question: 'How do I convert an image to text online for free?',
      answer:
        'Upload your image (JPG, PNG, or WebP) to the onlinetoolnest.tech Image to Text Converter. The browser OCR engine recognizes English text locally and displays the extracted result in an editable workspace.',
    },
    {
      question: 'Does this Image to Text Converter upload my photos to any server?',
      answer:
        'No. onlinetoolnest.tech processes images 100% locally in your web browser. Your private photos, documents, and extracted text never leave your device.',
    },
    {
      question: 'Can I copy or download the extracted text?',
      answer:
        'Yes. You can copy the extracted text directly to your clipboard or download it as a plain .txt file with no signup or watermark.',
    },
    {
      question: 'What image formats are supported for text extraction?',
      answer:
        'Standard web image formats are supported, including JPG, JPEG, PNG, WebP, GIF, and BMP files.',
    },
  ],
  'pdf-compressor': [
    {
      question: 'How do I reduce PDF file size without losing quality?',
      answer:
        'Choose a PDF and select Compress PDF. The tool losslessly optimizes PDF streams in your browser and shows the measured size of the result.',
    },
    {
      question: 'How much can my PDF file size be reduced?',
      answer:
        'Savings depend on how the PDF was created. A PDF that is already optimized may stay the same size. Compression preserves image resolution and selectable text.',
    },
    {
      question: 'Does PDF compression upload my documents to the cloud?',
      answer:
        'No. onlinetoolnest.tech processes PDF files locally in your browser session. No document data leaves your device.',
    },
    {
      question: 'Is there a file size limit or fee for compressing PDFs?',
      answer:
        'There are no subscription paywalls or artificial quotas. Practical file size limits depend only on your device memory.',
    },
  ],
  'pdf-merger': [
    {
      question: 'How do I combine multiple PDF files into one document?',
      answer:
        'Upload two or more PDF documents into the PDF Merger, arrange them in your preferred order, and click Merge PDFs to download a single combined file.',
    },
    {
      question: 'Can I reorder or delete files before merging?',
      answer:
        'Yes. You can review all selected files in the sequence list and remove or add documents before generating your final merged PDF.',
    },
    {
      question: 'Will merging PDFs preserve original page formatting?',
      answer:
        'The tool copies pages with their formatting and images intact. Review document-level features such as bookmarks, forms, and signatures after merging.',
    },
    {
      question: 'Are my PDFs uploaded to a server when merging?',
      answer:
        'No. Merging runs entirely client-side inside your browser with no file uploads.',
    },
  ],
  'pdf-splitter': [
    {
      question: 'How do I split a PDF into separate files?',
      answer:
        'Choose a PDF and enter page groups such as 1–3, 5, 8–10. Each group becomes a separate PDF inside a ZIP download. Leave the field blank to create one file per page.',
    },
    {
      question: 'How do I keep non-consecutive pages in a single PDF?',
      answer:
        'Use Extract PDF Pages and enter the individual pages and ranges in the exact order you want them in the new document.',
    },
    {
      question: 'Does Split PDF add watermarks to output files?',
      answer:
        'No. All output PDFs are clean and free of watermarks or branding stamps.',
    },
  ],
  'extract-pdf-pages': [
    {
      question: 'How do I extract specific pages from a PDF?',
      answer:
        'Upload your PDF, enter the page numbers or ranges you want (for example, 2, 4–6), and select Extract pages to download a new PDF containing only those pages.',
    },
    {
      question: 'Does extracting pages modify my original PDF file?',
      answer:
        'No. Your original file stays untouched on your device. The tool creates a new PDF copy containing only the selected pages.',
    },
    {
      question: 'Is my PDF uploaded anywhere during extraction?',
      answer:
        'No. Page extraction executes locally in your browser without uploading your document.',
    },
  ],
  'remove-pdf-pages': [
    {
      question: 'How do I delete unwanted pages from a PDF?',
      answer:
        'Select your PDF, enter the pages or ranges to remove (such as 2, 4–6), and click Remove pages to download a new PDF without those pages.',
    },
    {
      question: 'Are the remaining pages kept in their original order?',
      answer:
        'Yes. Every page you do not specify for removal stays in its original order and layout.',
    },
    {
      question: 'Can I remove pages from sensitive documents safely?',
      answer:
        'Yes. Processing happens 100% locally in your browser, so confidential files never leave your device.',
    },
  ],
  'organize-pdf': [
    {
      question: 'How do I reorder pages inside a PDF?',
      answer:
        'Upload your PDF, type the new page sequence (for example, 3, 1, 2), and select Reorder pages to download the rearranged PDF.',
    },
    {
      question: 'Can I also drop pages while reordering?',
      answer:
        'Yes. Any page numbers you omit from the new page order field are excluded from the output PDF.',
    },
  ],
  'rotate-pdf': [
    {
      question: 'How do I permanently rotate PDF pages?',
      answer:
        'Upload your PDF, optionally specify which pages to rotate (leave blank for all pages), pick 90, 180, or 270 degrees clockwise, and click Rotate pages to download a permanently rotated copy.',
    },
    {
      question: 'Can I rotate only a single page in a multi-page PDF?',
      answer:
        'Yes. Enter the specific page number or range in the Pages field before choosing your rotation angle.',
    },
  ],
  'crop-pdf': [
    {
      question: 'How does PDF margin cropping work?',
      answer:
        'Enter the top, right, bottom, and left margin values in PDF points (1 inch = 72 PDF points), optionally select specific pages, and download the cropped PDF.',
    },
    {
      question: 'Does cropping permanently delete hidden content outside the crop area?',
      answer:
        'No. PDF cropping trims visible page margins and can hide content without deleting it from the file. For permanent removal of sensitive content, use Redact PDF Area instead.',
    },
  ],
  'pdf-page-numbers': [
    {
      question: 'Where can I place page numbers on my PDF?',
      answer:
        'Choose between Bottom center, Bottom right, or Top right, and set any starting number (for example, 1 or 5 for continuing a multi-file packet).',
    },
    {
      question: 'Are existing text and images affected when numbering pages?',
      answer:
        'No. Page numbers are stamped cleanly on top of each page without re-encoding your original content.',
    },
  ],
  'watermark-pdf': [
    {
      question: 'How do I add a text watermark to a PDF?',
      answer:
        'Upload your PDF, type the watermark text (for example, DRAFT or CONFIDENTIAL), optionally limit it to selected pages, and download the watermarked PDF.',
    },
    {
      question: 'Will the watermark cover my underlying text?',
      answer:
        'No. The watermark is applied translucently so underlying text and visuals stay legible.',
    },
  ],
  'edit-pdf': [
    {
      question: 'What kind of text can I add to a PDF?',
      answer:
        'You can place a short text note on any chosen page number at the Top left, Bottom left, or Bottom right position, directly in your browser.',
    },
    {
      question: 'Does adding text upload my PDF to an external server?',
      answer:
        'No. Your document is edited locally inside browser memory and downloaded straight to your device.',
    },
  ],
  'sign-pdf': [
    {
      question: 'How does Sign PDF work?',
      answer:
        'Upload your PDF, enter the name to sign with, choose a page number and placement (Bottom right, Bottom left, or Top left), and download the signed copy.',
    },
    {
      question: 'Does this add a cryptographic digital certificate or e-signature request?',
      answer:
        'No. It places your typed name as a visual signature on the page and does not issue digital certificates or send signature requests to other parties.',
    },
  ],
  'repair-pdf': [
    {
      question: 'When should I try Repair PDF?',
      answer:
        'Use Repair PDF when a file shows warnings, fails to open properly in a viewer, or has damaged cross-reference tables. The tool attempts to rebuild readable pages into a clean PDF.',
    },
    {
      question: 'Will Repair PDF recover every corrupted file?',
      answer:
        'Recovery depends on how much of the original file structure can still be read. Severely truncated or encrypted files may not be recoverable.',
    },
  ],
  'protect-pdf': [
    {
      question: 'What encryption does Protect PDF use?',
      answer:
        'Protect PDF encrypts your document locally in your browser using AES-256 encryption so a password is required to open it.',
    },
    {
      question: 'Does onlinetoolnest.tech store my PDF password?',
      answer:
        'Never. Both the file and password stay strictly inside your browser memory. Be sure to save your password safely, because it cannot be recovered later.',
    },
  ],
  'unlock-pdf': [
    {
      question: 'Can Unlock PDF crack an unknown password?',
      answer:
        'No. You must enter the PDF’s current password to decrypt it and download an unlocked copy without the password prompt.',
    },
    {
      question: 'Is it safe to enter my PDF password in this tool?',
      answer:
        'Yes. Decryption runs 100% locally in your browser; neither your password nor your PDF is sent over the network.',
    },
  ],
  'pdf-to-jpg': [
    {
      question: 'How do I convert PDF pages into JPG images?',
      answer:
        'Upload your PDF, optionally enter specific page numbers or ranges, and select Convert to JPG. Multiple pages download together in a single ZIP archive.',
    },
    {
      question: 'Can I convert just a few pages instead of the whole PDF?',
      answer:
        'Yes. Enter the pages or ranges you want in the Pages field before converting.',
    },
  ],
  'pdf-to-powerpoint': [
    {
      question: 'How does PDF to PowerPoint convert my pages?',
      answer:
        'Upload your PDF and click Create PowerPoint. Each PDF page is rendered onto its own slide inside a downloadable .pptx file.',
    },
    {
      question: 'Is the text inside the converted PowerPoint slides editable?',
      answer:
        'No. Each PDF page is placed as an image slide to keep the visual layout exact; slide contents remain images inside the .pptx deck.',
    },
    {
      question: 'Is my confidential PDF uploaded to a server?',
      answer:
        'No. Conversion runs completely client-side inside your browser so your slides never leave your device.',
    },
  ],
  'pdf-to-word': [
    {
      question: 'How does PDF to Word work?',
      answer:
        'The tool extracts selectable text from your PDF and saves it into an editable Word (.docx) document directly in your browser.',
    },
    {
      question: 'Will images and exact page layouts be preserved?',
      answer:
        'No. This tool focuses on clean selectable text extraction; complex page layouts, tables, and embedded images are not reproduced.',
    },
    {
      question: 'What if my PDF is a scanned image with no selectable text?',
      answer:
        'Run the document through OCR PDF first to recognize text inside scanned pages.',
    },
  ],
  'pdf-to-excel': [
    {
      question: 'What does PDF to Excel export?',
      answer:
        'It extracts selectable text lines from your PDF into an Excel (.xlsx) worksheet, organized with page and line numbers.',
    },
    {
      question: 'Does it work on scanned PDFs?',
      answer:
        'Only selectable PDF text is extracted. For scanned documents without embedded text, run OCR PDF first.',
    },
  ],
  'pdf-to-markdown': [
    {
      question: 'How is the exported Markdown formatted?',
      answer:
        'PDF to Markdown extracts selectable PDF text and outputs a clean .md file with a heading for each page, ready for documentation or note-taking apps.',
    },
    {
      question: 'Does it require uploading my document?',
      answer:
        'No. Extraction runs locally in your browser with zero server uploads.',
    },
  ],
  'ocr-pdf': [
    {
      question: 'How does OCR PDF make a scanned document searchable?',
      answer:
        'It renders each scanned page in your browser, recognizes English text using client-side OCR, and builds a new searchable PDF you can select text from and search.',
    },
    {
      question: 'Which language does OCR PDF support?',
      answer:
        'Currently the built-in browser OCR model supports English text recognition for crisp, printed scans.',
    },
    {
      question: 'Are scanned documents uploaded to any cloud OCR API?',
      answer:
        'No. Recognition runs locally inside your browser using WebAssembly so sensitive scans stay private.',
    },
  ],
  'redact-pdf': [
    {
      question: 'How do I permanently redact an area on a PDF page?',
      answer:
        'Choose the pages to redact, specify Left, Top, Width, and Height as percentages of the page, and apply redaction to black out that area permanently.',
    },
    {
      question: 'Does Redact PDF truly remove underlying text?',
      answer:
        'Yes. Unlike simple black box annotations, this tool rebuilds the entire PDF from rendered images, discarding original underlying text, forms, links, and attachments.',
    },
  ],
  'pdf-forms': [
    {
      question: 'Which PDF form field types are supported?',
      answer:
        'Fill PDF Forms supports interactive text fields, checkboxes, dropdowns, option lists, and radio buttons.',
    },
    {
      question: 'Is personal information typed into a PDF form sent to a server?',
      answer:
        'No. Everything you enter stays in your browser memory and is saved straight into the downloaded PDF copy.',
    },
  ],
  'compare-pdf': [
    {
      question: 'How does Compare PDF Text work?',
      answer:
        'Upload two PDFs and select Compare text. The tool compares selectable text on matching pages and generates a downloadable difference report.',
    },
    {
      question: 'Does it compare visual layout changes or images?',
      answer:
        'No. It compares selectable text only; visual layout, font, or image differences are not detected.',
    },
  ],
  'html-to-pdf': [
    {
      question: 'How do I save HTML as a PDF in this tool?',
      answer:
        'Paste your HTML snippet, preview the formatted output, and save it as a PDF using your browser’s built-in Print to PDF dialog.',
    },
    {
      question: 'Is my HTML markup sent to a rendering server?',
      answer:
        'No. The HTML is rendered locally in your browser with sanitization before printing.',
    },
  ],
  'scan-to-pdf': [
    {
      question: 'Can I scan paper pages directly from my phone?',
      answer:
        'Yes. On supported mobile browsers you can capture photos of pages with your camera or upload existing scans, reorder them, and save them into a single PDF.',
    },
    {
      question: 'Are scanned photos uploaded to cloud storage?',
      answer:
        'No. Your photos are combined into a PDF locally on your device.',
    },
  ],
  'jpg-to-pdf': [
    {
      question: 'How do I convert multiple JPG and PNG images into a PDF?',
      answer:
        'Select or drag and drop your photos into the JPG to PDF tool, reorder the pages using the up/down arrows, select orientation (Portrait/Landscape) and page size (A4/Letter), then click Convert to PDF.',
    },
    {
      question: 'Can I change the order of images before generating the PDF?',
      answer:
        'Yes. You can move pages up, move them down, or remove individual images before creating the final PDF.',
    },
    {
      question: 'Can I choose between A4 and US Letter page sizes?',
      answer:
        'Yes. Choose between A4 and US Letter page formats with proportional image centering.',
    },
  ],
  'image-compressor': [
    {
      question: 'How does client-side image compression work?',
      answer:
        'It uses HTML5 Canvas in your browser to re-encode images at your chosen quality level without uploading photos to a server.',
    },
    {
      question: 'What image formats can I compress?',
      answer:
        'You can open JPG, PNG, and WebP photos and compare the original and compressed file sizes side by side before downloading.',
    },
    {
      question: 'Will compressing an image reduce its pixel dimensions?',
      answer:
        'No. Image compression reduces file size while preserving width and height in pixels. Use Image Resizer when you need smaller pixel dimensions.',
    },
  ],
  'image-resizer': [
    {
      question: 'How do I resize an image to specific pixel dimensions?',
      answer:
        'Upload your image, type your target width or height in pixels, and click Download to save the resized copy as a PNG.',
    },
    {
      question: 'Can I lock the aspect ratio while resizing?',
      answer:
        'Yes. Keep the aspect ratio lock enabled so changing width automatically updates height proportionally without stretching the photo.',
    },
    {
      question: 'Does enlarging an image add sharpness?',
      answer:
        'No. Resizing changes pixel count, and enlarging a small source image cannot recover detail that is missing from the original.',
    },
  ],
  'jpg-to-png': [
    {
      question: 'How do I convert a JPG picture to PNG format?',
      answer:
        'Upload your JPG or JPEG file and click Download as PNG. The conversion runs locally while preserving original pixel dimensions.',
    },
    {
      question: 'Why convert JPG to PNG?',
      answer:
        'PNG uses lossless encoding, making it useful for screenshots, logos, or graphics where you want to avoid additional JPEG compression artifacts.',
    },
  ],
  'png-to-jpg': [
    {
      question: 'How do I convert a PNG image to JPG?',
      answer:
        'Upload your PNG file and click Download as JPG. Transparent areas are filled with a clean white background before exporting.',
    },
    {
      question: 'Should I keep PNG when transparency matters?',
      answer:
        'Yes. JPG does not support transparency, so keep the PNG (or convert to WebP) if you need a transparent background.',
    },
  ],
  'webp-converter': [
    {
      question: 'What are the benefits of converting images to WebP?',
      answer:
        'WebP often delivers smaller file sizes than PNG or JPG while still supporting transparency. Compare the downloaded result with your original for size and visual quality.',
    },
    {
      question: 'Do modern browsers support WebP?',
      answer:
        'Yes. Current versions of Chrome, Safari, Firefox, and Edge support displaying WebP images. Export requires browser WebP encoding support.',
    },
  ],
  'word-counter': [
    {
      question: 'How does the Word Counter calculate words and characters?',
      answer:
        'It parses pasted text in real time to count words, characters with and without spaces, sentences, and paragraphs.',
    },
    {
      question: 'How are reading time and speaking time estimated?',
      answer:
        'Reading time uses an average speed of 200 words per minute (WPM), while speaking time uses 130 WPM.',
    },
    {
      question: 'Is my pasted text private?',
      answer:
        'Yes. All text counting executes locally in browser memory and is never sent to any server.',
    },
  ],
  'case-converter': [
    {
      question: 'What text cases can I convert between?',
      answer:
        'Case Converter supports UPPERCASE, lowercase, Title Case, Sentence case, camelCase, kebab-case, and snake_case in one click.',
    },
    {
      question: 'Does Case Converter work on code identifiers as well as headings?',
      answer:
        'Yes. Use camelCase, snake_case, and kebab-case for variable names, URL slugs, and CSS classes.',
    },
  ],
  'remove-duplicate-lines': [
    {
      question: 'How do I remove duplicate lines from a text list?',
      answer:
        'Paste your list, choose options such as trimming whitespace or case sensitivity, and remove repeated entries instantly.',
    },
    {
      question: 'Does it preserve the original order of unique lines?',
      answer:
        'Yes. The first occurrence of each unique line is kept in its original order while subsequent duplicates are removed.',
    },
  ],
  'text-sorter': [
    {
      question: 'How can I sort text lines alphabetically?',
      answer:
        'Paste your list and choose Sort A → Z or Sort Z → A. You can also sort by length, reverse the list, or shuffle lines.',
    },
    {
      question: 'Does Text Sorter handle international accents?',
      answer:
        'Yes. Locale-aware string comparison orders accented characters cleanly.',
    },
  ],
  'lorem-ipsum-generator': [
    {
      question: 'What is Lorem Ipsum used for?',
      answer:
        'Lorem Ipsum is standardized placeholder text used in design mockups, wireframes, and typography previews before final copy is ready.',
    },
    {
      question: 'How many paragraphs can I generate?',
      answer:
        'Generate 1 to 10 paragraphs instantly and copy the result straight into your design or prototype.',
    },
  ],
  'markdown-editor': [
    {
      question: 'Can I preview Markdown as formatted HTML while typing?',
      answer:
        'Yes. The split Markdown editor renders a live sanitized HTML preview as you write headings, lists, links, tables, and code blocks.',
    },
    {
      question: 'Can I download or copy my finished Markdown?',
      answer:
        'Yes. Copy or download your draft directly from the browser without creating an account or storing notes on a server.',
    },
  ],
  'json-formatter': [
    {
      question: 'How do I beautify and format compact JSON?',
      answer:
        'Paste your JSON string and choose 2-space or 4-space indentation to pretty-print it with readable formatting.',
    },
    {
      question: 'Can I minify JSON to shrink payload size?',
      answer:
        'Yes. Use Minify / Compact to strip unnecessary whitespace and newlines while keeping valid JSON.',
    },
    {
      question: 'Is sensitive API JSON sent to a backend server?',
      answer:
        'No. Parsing and formatting run strictly in client-side JavaScript.',
    },
  ],
  'json-validator': [
    {
      question: 'How does the JSON Validator check syntax?',
      answer:
        'Paste your JSON to verify quotes, commas, brackets, and data types. Invalid input surfaces the exact parse error message so you can fix it quickly.',
    },
    {
      question: 'What summary details are shown for valid JSON?',
      answer:
        'For valid payloads, the validator reports the root type (Object or Array), top-level property count, and byte size.',
    },
  ],
  'csv-to-json': [
    {
      question: 'Does the CSV to JSON converter require a header row?',
      answer: 'Yes. Give each column a unique name in the first row so each data row becomes one JSON object.',
    },
    {
      question: 'Will CSV values keep leading zeros?',
      answer: 'Yes. CSV fields are exported as JSON strings, so identifiers like 00501 preserve their leading zeros.',
    },
    {
      question: 'Can CSV values contain commas inside quotes?',
      answer: 'Yes. Wrap fields containing commas in double quotes, and escape literal quotes with two double quotes.',
    },
  ],
  'base64-encoder-decoder': [
    {
      question: 'What is Base64 encoding used for?',
      answer:
        'Base64 turns UTF-8 text or binary data into ASCII characters so it can safely travel across HTTP headers, emails, and JSON payloads.',
    },
    {
      question: 'Does Base64 handle emoji and non-ASCII UTF-8 text?',
      answer:
        'Yes. Text is encoded and decoded as UTF-8 bytes before Base64 conversion so international characters round-trip accurately.',
    },
  ],
  'url-encoder-decoder': [
    {
      question: 'Why should query parameter values be URL-encoded?',
      answer:
        'Characters like spaces, ampersands, question marks, and slashes carry special meaning in URLs. Percent-encoding converts them safely (%20, %26, etc.) so servers parse parameters accurately.',
    },
    {
      question: 'Can I decode percent-encoded URLs back to plain text?',
      answer:
        'Yes. Switch to the decode option to convert percent-escaped components back to readable text.',
    },
  ],
  'uuid-generator': [
    {
      question: 'What is a Version 4 UUID?',
      answer:
        'A Version 4 UUID is a 128-bit Universally Unique Identifier generated with cryptographically strong randomness for databases, APIs, and test data.',
    },
    {
      question: 'Can I generate multiple UUIDs in one click?',
      answer:
        'Yes. Generate between 1 and 25 UUIDs at once with optional uppercase formatting and hyphen removal.',
    },
  ],
  'color-converter': [
    {
      question: 'Which color formats does Color Code Converter support?',
      answer:
        'Convert colors instantly between HEX, RGB, HSL, and ready-to-paste CSS color strings directly in your browser.',
    },
    {
      question: 'Can I preview the converted color visually?',
      answer:
        'Yes. A live swatch displays the exact color as you adjust or paste values so you can confirm contrast and hue before copying.',
    },
  ],
}

/**
 * Returns tailored FAQ questions and answers for any tool.
 */
export function getToolFaqs(tool: Tool): FaqItem[] {
  if (TOOL_SPECIFIC_FAQS[tool.slug]) {
    return TOOL_SPECIFIC_FAQS[tool.slug]
  }

  return [
    {
      question: `How do I use ${tool.name}?`,
      answer: `Enter or select your input inside the ${tool.name} workspace above, adjust any options, and copy or download the result directly in your browser.`,
    },
    {
      question: `Is ${tool.name} free and private?`,
      answer: `Yes. ${tool.name} runs locally in your browser with no file uploads, signup requirements, or usage fees.`,
    },
  ]
}
