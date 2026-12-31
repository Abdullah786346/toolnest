import {WordCounterTool} from '../wordCounter/WordCounterTool'
import { lazy, Suspense } from 'react'
import { isPdfTool } from '../../data/pdfTools'
import type { Tool } from '../../data'

const JpgToPdfTool = lazy(() => import('./PdfTools').then((m) => ({ default: m.JpgToPdfTool })))
const ImageCompressorTool = lazy(() => import('./ImageTools').then((m) => ({ default: m.ImageCompressorTool })))
const ImageResizerTool = lazy(() => import('./ImageTools').then((m) => ({ default: m.ImageResizerTool })))
const FormatConverterTool = lazy(() => import('./ImageTools').then((m) => ({ default: m.FormatConverterTool })))
const ImageToTextTool = lazy(() => import('./ImageTools').then((m) => ({ default: m.ImageToTextTool })))
const PercentageCalculatorTool = lazy(() => import('./CalculatorTools').then((m) => ({ default: m.PercentageCalculatorTool })))
const AgeCalculatorTool = lazy(() => import('./CalculatorTools').then((m) => ({ default: m.AgeCalculatorTool })))
const BmiCalculatorTool = lazy(() => import('./CalculatorTools').then((m) => ({ default: m.BmiCalculatorTool })))
const DiscountCalculatorTool = lazy(() => import('./CalculatorTools').then((m) => ({ default: m.DiscountCalculatorTool })))
const GstCalculatorTool = lazy(() => import('./CalculatorTools').then((m) => ({ default: m.GstCalculatorTool })))
const LoanCalculatorTool = lazy(() => import('./CalculatorTools').then((m) => ({ default: m.LoanCalculatorTool })))
const JsonFormatterTool = lazy(() => import('./DeveloperTools').then((m) => ({ default: m.JsonFormatterTool })))
const JsonValidatorTool = lazy(() => import('./DeveloperTools').then((m) => ({ default: m.JsonValidatorTool })))
const PasswordGeneratorTool = lazy(() => import('./DeveloperTools').then((m) => ({ default: m.PasswordGeneratorTool })))
const UuidGeneratorTool = lazy(() => import('./DeveloperTools').then((m) => ({ default: m.UuidGeneratorTool })))
const Base64Tool = lazy(() => import('./DeveloperTools').then((m) => ({ default: m.Base64Tool })))
const UrlEncoderTool = lazy(() => import('./DeveloperTools').then((m) => ({ default: m.UrlEncoderTool })))

const CaseConverterTool = lazy(() => import('./TextTools').then((m) => ({ default: m.CaseConverterTool })))
const RemoveDuplicatesTool = lazy(() => import('./TextTools').then((m) => ({ default: m.RemoveDuplicatesTool })))
const TextSorterTool = lazy(() => import('./TextTools').then((m) => ({ default: m.TextSorterTool })))
const LoremIpsumTool = lazy(() => import('./TextTools').then((m) => ({ default: m.LoremIpsumTool })))
const MarkdownTool = lazy(() => import('./MarkdownTool').then((m) => ({ default: m.MarkdownTool })))
const ColorConverterTool = lazy(() => import('./ColorTool').then((m) => ({ default: m.ColorConverterTool })))
const MoodleHeaderChecker = lazy(() => import('./MoodleHeaderChecker').then((m) => ({ default: m.MoodleHeaderChecker })))
const CsvToJsonTool = lazy(() => import('./CsvToJsonTool').then((m) => ({ default: m.CsvToJsonTool })))
const HtmlToPdfTool = lazy(() => import('./HtmlToPdfTool').then((m) => ({ default: m.HtmlToPdfTool })))
const PdfWorkspace = lazy(() => import('./PdfWorkspace').then((m) => ({ default: m.PdfWorkspace })))

function renderTool(tool: Tool) {
  if (isPdfTool(tool.slug)) return <PdfWorkspace key={tool.slug} slug={tool.slug} />
  switch (tool.slug) {
    case 'html-to-pdf':
      return <HtmlToPdfTool />
    case 'scan-to-pdf':
      return <JpgToPdfTool scan />
    case 'jpg-to-pdf':
      return <JpgToPdfTool />
    case 'image-to-text':
      return <ImageToTextTool />
    case 'image-compressor':
      return <ImageCompressorTool />
    case 'image-resizer':
    case 'image-cropper':
      return <ImageResizerTool />
    case 'jpg-to-png':
      return <FormatConverterTool targetFormat="png" />
    case 'png-to-jpg':
      return <FormatConverterTool targetFormat="jpg" />
    case 'webp-converter':
      return <FormatConverterTool targetFormat="webp" />
    case 'word-counter':
    case 'character-counter':
      return <WordCounterTool />
    case 'case-converter':
      return <CaseConverterTool />
    case 'remove-duplicate-lines':
      return <RemoveDuplicatesTool />
    case 'text-sorter':
      return <TextSorterTool />
    case 'lorem-ipsum-generator':
      return <LoremIpsumTool />
    case 'markdown-editor':
      return <MarkdownTool />
    case 'percentage-calculator':
      return <PercentageCalculatorTool />
    case 'age-calculator':
      return <AgeCalculatorTool />
    case 'bmi-calculator':
      return <BmiCalculatorTool />
    case 'discount-calculator':
      return <DiscountCalculatorTool />
    case 'gst-tax-calculator':
      return <GstCalculatorTool />
    case 'loan-calculator':
      return <LoanCalculatorTool />
    case 'csv-to-json':
      return <><CsvToJsonTool /><MoodleHeaderChecker /></>
    case 'json-formatter':
      return <JsonFormatterTool />
    case 'json-validator':
      return <JsonValidatorTool />
    case 'password-generator':
      return <PasswordGeneratorTool />
    case 'uuid-generator':
      return <UuidGeneratorTool />
    case 'base64-encoder-decoder':
      return <Base64Tool />
    case 'url-encoder-decoder':
      return <UrlEncoderTool />
    case 'color-converter':
      return <ColorConverterTool />
    default:
      return null
  }
}

export function ToolDispatcher({ tool }: { tool: Tool }) {
  return (
    <Suspense fallback={<div className="tool-card" style={{ padding: '24px', color: 'var(--muted)' }}>Loading {tool.name}...</div>}>
      {renderTool(tool)}
    </Suspense>
  )
}
