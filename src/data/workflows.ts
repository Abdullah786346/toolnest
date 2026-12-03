export const workflows = [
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
] as const

export type Workflow = (typeof workflows)[number]
