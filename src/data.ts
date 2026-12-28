import { pdfTools } from './data/pdfTools'
import { toolSeo } from './data/toolSeo'
import {
  Braces, FileImage, FileText, Image, KeyRound, ScanText, Scale, ShieldCheck, Sparkles, TextCursorInput, Type, Palette, FileCode,
} from 'lucide-react'
import type { ComponentType } from 'react'

export type Tool = {
  name: string
  slug: string
  category: string
  description: string
  icon: ComponentType<{ size?: number; strokeWidth?: number }>
  seoTitle: string
  seoDescription: string
  popular?: boolean
}

const buildSeoTitle = (name: string) => {
  const full = `${name} — Free Online Tool | onlinetoolnest.tech`
  if (full.length <= 60) return full
  const compact = `${name} — Free | onlinetoolnest.tech`
  if (compact.length <= 60) return compact
  return `${name} | onlinetoolnest.tech`
}

const tool = (name: string, slug: string, category: string, description: string, icon: Tool['icon'], popular = false, customSeoTitle?: string, customSeoDesc?: string): Tool => ({
  name, slug, category, description, icon, popular,
  seoTitle: toolSeo[slug]?.title || customSeoTitle || buildSeoTitle(name),
  seoDescription: toolSeo[slug]?.description || customSeoDesc || `${description} Free, private, browser-based ${name.toLowerCase()} with no file uploads or signup required.`,
})

export const tools: Tool[] = [
  tool('Image to Text Converter', 'image-to-text', 'Image Tools', 'Extract text from images online for free. Convert JPG, PNG, and photos into editable text with client-side OCR.', ScanText, true, 'Image to Text Converter Online Free | onlinetoolnest.tech', 'Convert image to text online for free with onlinetoolnest.tech. Extract text from JPG, PNG, and photos instantly in your browser. 100% free OCR tool with no signup required.'),
  tool('PDF Page Label Range Mapper', 'pdf-page-label-range-mapper', 'PDF Tools', 'Map stored PDF page labels to 1-based physical page ranges before extraction.', FileText, false, 'PDF Page Label Range Mapper | ToolNest', 'Find physical PDF page positions for Roman numerals, restarted numbers and prefixed page labels before extracting or splitting a PDF.'),
  ...Object.entries(pdfTools).map(([slug, definition]) => tool(definition.name, slug, 'PDF Tools', definition.description, FileText, slug === 'pdf-compressor')),
  tool('HTML to PDF', 'html-to-pdf', 'PDF Tools', 'Turn pasted HTML into a printable document. Save it as a PDF using the browser print dialog. Supports basic HTML formatting.', FileCode),
  tool('Scan to PDF', 'scan-to-pdf', 'PDF Tools', 'Take photos of pages with a supported phone camera or upload existing scans, then save them as a PDF.', FileImage),
  tool('JPG to PDF', 'jpg-to-pdf', 'PDF Tools', 'Convert JPG images into a clean PDF document.', FileImage),
  tool('Image Compressor', 'image-compressor', 'Image Tools', 'Compress images for faster websites and smaller uploads.', Image, true),
  tool('PNG to JPG Converter', 'png-to-jpg', 'Image Tools', 'Convert PNG images to JPG in your browser. Transparent areas are filled with white.', FileImage),
  tool('JPG to PNG Converter', 'jpg-to-png', 'Image Tools', 'Convert JPG or JPEG images to PNG while keeping the original dimensions.', FileImage),
  tool('WebP Converter', 'webp-converter', 'Image Tools', 'Convert JPG or PNG images to WebP for websites and apps.', FileImage),
  tool('Image Resizer', 'image-resizer', 'Image Tools', 'Set the width and height in pixels and download a resized PNG. Keep the original proportions with the aspect ratio lock.', Image),
  tool('Word Counter', 'word-counter', 'Text Tools', 'Count words in text, TXT or Word DOCX files, plus characters and reading or speaking time.', TextCursorInput, true),
  tool('Remove Duplicate Lines', 'remove-duplicate-lines', 'Text Tools', 'Clean repeated lines from lists and pasted text.', Sparkles),
  tool('Text Sorter', 'text-sorter', 'Text Tools', 'Sort lines alphabetically for cleaner lists.', Scale),
  tool('Lorem Ipsum Generator', 'lorem-ipsum-generator', 'Text Tools', 'Generate placeholder copy for designs and prototypes.', Type),
  tool('Markdown Editor & Preview', 'markdown-editor', 'Text Tools', 'Live Markdown editor with HTML preview and download options.', FileCode, true),
  tool('JSON Formatter', 'json-formatter', 'Developer Tools', 'Format and inspect JSON data with readable indentation.', Braces, true),
  tool('JSON Validator', 'json-validator', 'Developer Tools', 'Check JSON syntax and get clear validation feedback.', ShieldCheck),
  tool('UUID Generator', 'uuid-generator', 'Developer Tools', 'Generate random UUIDs for apps, APIs, and databases.', KeyRound),
  tool('CSV to JSON Converter', 'csv-to-json', 'Developer Tools', 'Turn comma-separated data with a header row into JSON. Preserve text values and leading zeros.', FileCode),
  tool('Base64 Encoder and Decoder', 'base64-encoder-decoder', 'Developer Tools', 'Encode UTF-8 text to standard Base64 or decode Base64 text in your browser.', Braces),
  tool('URL Encoder and Decoder', 'url-encoder-decoder', 'Developer Tools', 'Percent-encode a query parameter value or decode percent escapes in a URL component.', FileCode),
  tool('Text Case Converter', 'case-converter', 'Text Tools', 'Change text to uppercase, lowercase, title case, sentence case, camelCase, kebab-case, or snake_case.', Type),
  tool('MARCXML 856 Link Field Auditor', 'marcxml-856-auditor', 'Developer Tools', 'Audit local MARCXML bibliographic exports for missing, empty, repeated and malformed-looking electronic access links.', FileCode, false, 'MARCXML 856 Link Field Auditor | ToolNest', 'Check local MARCXML records for missing 856 or $u fields, empty and duplicate URI values and malformed HTTP links before import.'),
  tool('IIIF Presentation 3 Manifest Checker', 'iiif-manifest-checker', 'Developer Tools', 'Check local IIIF Presentation 3 JSON manifests for Canvas IDs, dimensions and simple annotation target mismatches before publishing.', FileCode, false, 'IIIF Presentation 3 Manifest JSON Checker | ToolNest', 'Check local IIIF Presentation 3 Manifest JSON files in batches: Canvas IDs, spatial or temporal dimensions and embedded annotation target mismatches.'),
  tool('REDCap Data Dictionary Comparison Tool', 'redcap-data-dictionary-compare', 'Developer Tools', 'Compare authorized non-sensitive REDCap metadata CSV dictionaries for added, removed and changed field definitions before import.', FileCode, false, 'REDCap Data Dictionary Comparison Tool | ToolNest', 'Compare current and draft REDCap CSV data dictionaries locally by variable name: added and removed fields, changed definitions and choice codes.'),
  tool('Shapefile ZIP Package Checker', 'shapefile-zip-checker', 'Developer Tools', 'Inspect shapefile ZIP metadata for missing SHP, SHX, DBF or PRJ files, mismatched names and nested folders before ArcGIS Online upload.', FileCode, false, 'Shapefile ZIP Package Checker | ToolNest', 'Check multiple shapefile ZIP archives for missing SHP, SHX, DBF or PRJ files, mismatched names and nested folders before ArcGIS Online upload. Local directory-only check.'),
  tool('Color Code Converter', 'color-converter', 'Developer Tools', 'Convert colors between HEX, RGB, HSL, and CSS formats.', Palette),
]

export const categories = [
  { name: 'PDF Tools', slug: 'pdf-tools', icon: FileText, tone: 'coral' },
  { name: 'Image Tools', slug: 'image-tools', icon: Image, tone: 'cyan' },
  { name: 'Text Tools', slug: 'text-tools', icon: Type, tone: 'violet' },
  { name: 'Developer Tools', slug: 'developer-tools', icon: Braces, tone: 'blue' },
].map((category) => ({ ...category, count: tools.filter((item) => item.category === category.name).length }))
