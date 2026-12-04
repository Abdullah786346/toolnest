const existingWorkflows: Workflow[] = [
  {
    slug: 'photos',
    title: 'Photo toolkit',
    description: 'Get editable text from a screenshot, shrink a JPEG, or turn a stack of photos into a PDF.',
    steps: [
      {
        tool: 'image-to-text',
        title: 'Copy text from a photo',
        detail: 'Start with a sharp JPG, PNG, or WebP. Extract the English text, then compare names, numbers, and punctuation with the original.',
        article: 'ocr-english-text-from-photo',
      },
      {
        tool: 'image-compressor',
        title: 'Make a smaller image',
        detail: 'Lower the quality until the download fits your upload limit. Check that small details are still readable. The output is a JPEG.',
        article: 'reduce-photo-file-size-for-upload',
      },
      {
        tool: 'jpg-to-pdf',
        title: 'Put photos into one PDF',
        detail: 'Choose your images, set their order and page orientation, then check the downloaded PDF before sending it.',
        article: 'convert-multiple-jpg-to-one-pdf',
      },
    ],
  },
  {
    slug: 'text-cleanup',
    title: 'Text cleanup toolkit',
    description: 'Clean a pasted list, sort its entries, or check a draft against a word or character limit.',
    steps: [
      {
        tool: 'remove-duplicate-lines',
        title: 'Remove repeated entries',
        detail: 'Paste one item per line. Choose whether case and spaces matter, then remove repeats while keeping the first occurrence.',
        article: 'remove-duplicate-lines-from-list',
      },
      {
        tool: 'text-sorter',
        title: 'Sort a list',
        detail: 'Put the cleaned entries in alphabetical order. Remove any heading first so it stays in place.',
        article: 'sort-lines-alphabetically-online',
      },
      {
        tool: 'word-counter',
        title: 'Check a length limit',
        detail: 'Paste your final draft to check words and characters. Use the receiving form’s counter for the final check when one is available.',
        article: 'check-word-count-and-speaking-time',
      },
    ],
  },
]

export type Workflow = {
  slug: string
  title: string
  description: string
  steps: { tool: string; title: string; detail: string; article?: string }[]
}

export const homepageWorkflows: Workflow[] = [
  {
    slug: 'prepare-a-pdf-for-email',
    title: 'Prepare a PDF for email',
    description: 'Put attachments in order and check whether the final PDF fits your email size limit.',
    steps: [
      { tool: 'pdf-merger', title: 'Combine related documents', detail: 'Put the cover page first, then place supporting documents in reading order. Open the merged copy and check the page count.', article: 'combine-pdf-files-in-page-order' },
      { tool: 'pdf-compressor', title: 'Check the final file size', detail: 'Optimize the merged file and compare the measured size with your email limit. Already optimized files may stay the same size.', article: 'reduce-pdf-file-size-for-email' },
    ],
  },
  {
    slug: 'build-an-application-packet',
    title: 'Build an application packet',
    description: 'Take scans, combine them with existing PDFs, and arrange the result for easy review.',
    steps: [
      { tool: 'scan-to-pdf', title: 'Scan paper documents', detail: 'Photograph each sheet straight on under good light. Review the corners and small print before saving.' },
      { tool: 'pdf-merger', title: 'Combine scans and existing PDFs', detail: 'Add the application form before the supporting documents and download one packet.' },
      { tool: 'organize-pdf', title: 'Check the final sequence', detail: 'Use the page order requested by the receiving organization. Reopen the final PDF to confirm every required page is present.' },
    ],
  },
  {
    slug: 'share-selected-pdf-pages',
    title: 'Share selected PDF pages',
    description: 'Create a smaller copy containing only the pages your recipient needs.',
    steps: [
      { tool: 'extract-pdf-pages', title: 'Make one PDF from selected pages', detail: 'Use page positions from the PDF viewer. The printed page numbers may differ when the document has a cover or introduction.' },
      { tool: 'pdf-splitter', title: 'Create separate files for separate recipients', detail: 'Enter one range per file. Unzip the downloads and review the page count before sharing.' },
    ],
  },
  {
    slug: 'prepare-images-for-a-website',
    title: 'Prepare images for a website',
    description: 'Match the layout dimensions, then convert photographs into compact WebP files.',
    steps: [
      { tool: 'image-resizer', title: 'Set image dimensions', detail: 'Keep the aspect ratio locked unless the destination requires an exact size. Choose dimensions that suit the largest place where the image will appear.' },
      { tool: 'webp-converter', title: 'Export a WebP copy', detail: 'Compare the new file size with the original and inspect fine details at the size visitors will see.' },
    ],
  },
  {
    slug: 'meet-an-image-upload-limit',
    title: 'Meet an image upload limit',
    description: 'Prepare a photo for a form that requires a particular format, size, or pixel width.',
    steps: [
      { tool: 'image-resizer', title: 'Match the required width and height', detail: 'Read the form requirements before editing. Check that the subject and any small text remain legible at the new dimensions.' },
      { tool: 'image-compressor', title: 'Make a smaller JPEG', detail: 'Use JPEG when the form accepts it and you do not need transparency. Compare the actual download size to the upload limit.', article: 'reduce-photo-file-size-for-upload' },
    ],
  },
  {
    slug: 'make-a-scan-searchable',
    title: 'Make a scan searchable',
    description: 'Create a searchable PDF from scanned English pages or copy text out of a standalone image.',
    steps: [
      { tool: 'ocr-pdf', title: 'Add searchable text to scanned pages', detail: 'Use a clear English scan. Search the download for a word you can see on the page and confirm that it matches the original.' },
      { tool: 'image-to-text', title: 'Copy text from a single screenshot', detail: 'Use the image tool when the source is a photo or screenshot. Review names and numbers against the original before reusing the text.', article: 'ocr-english-text-from-photo' },
    ],
  },
  {
    slug: 'fill-and-protect-a-pdf-form',
    title: 'Fill and protect a PDF form',
    description: 'Complete an interactive PDF form and protect the finished copy with an opening password.',
    steps: [
      { tool: 'pdf-forms', title: 'Fill the interactive fields', detail: 'Complete text fields and selections, then reopen the saved document to check that your answers appear.' },
      { tool: 'protect-pdf', title: 'Set an opening password', detail: 'Test the protected copy before sending it. If the recipient needs the password, share it through a separate channel.' },
    ],
  },
  {
    slug: 'publish-a-markdown-draft',
    title: 'Publish a Markdown draft',
    description: 'Check a draft against its length limit and preview headings, lists, and links before publishing.',
    steps: [
      { tool: 'word-counter', title: 'Check the word count', detail: 'Count the draft as plain text if the publisher excludes Markdown markers from the limit.' },
      { tool: 'markdown-editor', title: 'Preview the formatted draft', detail: 'Check heading levels, list indentation, links, and fenced code blocks in the preview.', article: 'write-a-readme-in-markdown' },
    ],
  },
  {
    slug: 'review-json-before-sharing',
    title: 'Review JSON before sharing',
    description: 'Find syntax errors and format the payload so someone else can review it.',
    steps: [
      { tool: 'json-validator', title: 'Check the syntax', detail: 'Look for trailing commas, unquoted keys, unescaped quotation marks, and mismatched brackets.', article: 'validate-json-and-fix-syntax-errors' },
      { tool: 'json-formatter', title: 'Format the valid payload', detail: 'Choose consistent indentation and review the formatted keys. Remove credentials or private values before sharing the payload.', article: 'format-and-minify-json' },
    ],
  },
  {
    slug: 'prepare-pdf-pages-for-a-presentation',
    title: 'Prepare PDF pages for a presentation',
    description: 'Export specific pages as images or turn an entire PDF into a deck of image slides.',
    steps: [
      { tool: 'pdf-to-jpg', title: 'Export individual pages as JPGs', detail: 'Choose only the pages you plan to insert. Keep slide text large enough to read from the back of the room.' },
      { tool: 'pdf-to-powerpoint', title: 'Turn the document into slides', detail: 'Each PDF page becomes one image slide. Check the fit and readability in slideshow mode.' },
    ],
  },
]

export const workflows = [...existingWorkflows, ...homepageWorkflows]
