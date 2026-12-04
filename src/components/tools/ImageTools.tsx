import { useEffect, useRef, useState } from 'react'
import { FileUp, Download, Copy, RotateCcw, Check, Sparkles } from 'lucide-react'
import { useToast } from '../common/Toast'

export function ImageToTextTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [extractedText, setExtractedText] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [copied, setCopied] = useState(false)
  const { showToast } = useToast()
  const extraction = useRef<AbortController | null>(null)

  useEffect(() => () => extraction.current?.abort(), [])
  useEffect(() => () => {
    if (imageSrc) URL.revokeObjectURL(imageSrc)
  }, [imageSrc])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    processImage(file)
  }

  const processImage = async (file: File) => {
    extraction.current?.abort()
    const job = new AbortController()
    extraction.current = job
    setFileName(file.name)
    setImageSrc(URL.createObjectURL(file))
    setExtractedText('')
    setIsProcessing(true)

    try {
      const { recognizeImageText } = await import('../../utils/imageOcr')
      const text = await recognizeImageText(file, job.signal)
      if (job.signal.aborted) return
      setExtractedText(text)
      if (text) {
        showToast('Text extracted from image', '', 'success')
      } else {
        showToast('No readable text found', 'Try a sharper image with clear English text.', 'info')
      }
    } catch {
      if (!job.signal.aborted) {
        showToast('Could not read this image', 'Try a clear JPG, PNG, or WebP image.', 'error')
      }
    } finally {
      if (!job.signal.aborted) setIsProcessing(false)
    }
  }

  const loadSampleImage = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 600
    canvas.height = 240
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 600, 240)
    ctx.fillStyle = '#0f172a'
    ctx.font = 'bold 22px sans-serif'
    ctx.fillText('onlinetoolnest.tech Image to Text Converter', 40, 60)
    ctx.font = '16px sans-serif'
    ctx.fillStyle = '#334155'
    ctx.fillText('100% Free Online OCR Tool for extracting text from images.', 40, 110)
    ctx.fillText('Fast, secure, and browser-based with zero registration.', 40, 145)
    ctx.fillText('Copy or download extracted text in seconds!', 40, 180)

    canvas.toBlob((blob) => {
      if (!blob) return
      const sampleFile = new File([blob], 'sample_document.png', { type: 'image/png' })
      processImage(sampleFile)
    })
  }

  const handleCopy = () => {
    if (!extractedText) return
    navigator.clipboard.writeText(extractedText)
    setCopied(true)
    showToast('Extracted text copied to clipboard!', '', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!extractedText) return
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `extracted_text_${fileName ? fileName.replace(/\.[^/.]+$/, '') : 'ocr'}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('Downloaded text document (.txt)', '', 'success')
  }

  const handleReset = () => {
    extraction.current?.abort()
    setImageSrc(null)
    setFileName('')
    setExtractedText('')
    setIsProcessing(false)
  }

  const wordCount = extractedText.trim() ? extractedText.trim().split(/\s+/).length : 0
  const charCount = extractedText.length

  return (
    <div className="tool-functional-container">
      {!imageSrc ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label className="drop-zone file-upload-card" htmlFor="img-to-text-file">
            <FileUp size={38} className="text-emerald" />
            <strong className="upload-title">Upload Image to Convert to Text</strong>
            <span className="upload-sub">
              Choose a JPG, PNG, or WebP image with readable English text
            </span>
            <input id="img-to-text-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
          </label>

          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>- or test with a sample image -</span>
            <br />
            <button
              type="button"
              className="button button-ghost btn-sm"
              onClick={loadSampleImage}
              style={{ marginTop: '8px' }}
            >
              <Sparkles size={14} /> Try Sample Text Image
            </button>
          </div>
        </div>
      ) : (
        <div className="tool-settings-card">
          <div className="dev-editors-split">
            <div className="editor-pane">
              <div className="pane-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Source Photo: {fileName}</span>
                <button type="button" className="text-btn btn-danger" onClick={handleReset}>
                  <RotateCcw size={12} /> Upload New
                </button>
              </div>
              <div
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: '8px',
                  background: 'var(--paper)',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: '240px',
                  maxHeight: '340px',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={imageSrc}
                  alt="Source for text extraction"
                  style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain', borderRadius: '6px' }}
                />
              </div>
            </div>

            <div className="editor-pane">
              <div className="pane-header" style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Extracted Text Result</span>
                {isProcessing && <span className="text-emerald">Extracting OCR text...</span>}
              </div>
              <textarea
                className="code-textarea"
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                placeholder={isProcessing ? 'Reading characters from image...' : 'Extracted text will appear here...'}
                rows={10}
              />
              <div className="stats-inline">
                <span>Words: <strong>{wordCount}</strong></span>
                <span>Characters: <strong>{charCount}</strong></span>
              </div>
            </div>
          </div>

          <div className="action-row" style={{ marginTop: '18px' }}>
            <button
              type="button"
              className="button button-primary"
              onClick={handleCopy}
              disabled={!extractedText || isProcessing}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied!' : 'Copy Extracted Text'}</span>
            </button>

            <button
              type="button"
              className="button button-ghost"
              onClick={handleDownload}
              disabled={!extractedText || isProcessing}
            >
              <Download size={16} /> Download .TXT File
            </button>

            <button type="button" className="button button-ghost btn-danger" onClick={handleReset}>
              <RotateCcw size={16} /> Clear Workspace
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function ImageCompressorTool() {
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [origFile, setOrigFile] = useState<File | null>(null)
  const [quality, setQuality] = useState<number>(75)
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null)
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setOrigFile(file)
    const url = URL.createObjectURL(file)
    setImageSrc(url)
    processCompression(url, quality)
  }

  const processCompression = (src: string, q: number) => {
    const img = new Image()
    img.src = src
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(img, 0, 0)
      canvas.toBlob(
        (blob) => {
          if (!blob) return
          setCompressedBlob(blob)
          if (compressedUrl) URL.revokeObjectURL(compressedUrl)
          setCompressedUrl(URL.createObjectURL(blob))
        },
        'image/jpeg',
        q / 100
      )
    }
  }

  const handleQualityChange = (newQ: number) => {
    setQuality(newQ)
    if (imageSrc) {
      processCompression(imageSrc, newQ)
    }
  }

  const handleDownload = () => {
    if (!compressedUrl || !origFile) return
    const a = document.createElement('a')
    a.href = compressedUrl
    a.download = `compressed_${origFile.name.replace(/\.[^/.]+$/, '')}.jpg`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="tool-functional-container">
      <label className="drop-zone file-upload-card" htmlFor="img-compress-file">
        <FileUp size={36} className="text-emerald" />
        <strong className="upload-title">{origFile ? origFile.name : 'Upload image to compress'}</strong>
        <span className="upload-sub">
          {origFile
            ? `Original: ${(origFile.size / 1024).toFixed(1)} KB`
            : 'Supports JPG, PNG, WebP (Real client-side compression)'}
        </span>
        <input id="img-compress-file" type="file" accept="image/*" onChange={handleFile} />
      </label>

      {imageSrc && (
        <div className="tool-settings-card">
          <div className="settings-row">
            <span className="settings-label">Quality Level: <strong>{quality}%</strong></span>
            <input
              type="range"
              min={10}
              max={95}
              value={quality}
              onChange={(e) => handleQualityChange(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          {origFile && compressedBlob && (
            <div className="compression-stat-box">
              <div className="stat-col">
                <span className="stat-label">Original:</span>
                <strong className="stat-val">{(origFile.size / 1024).toFixed(1)} KB</strong>
              </div>
              <div className="stat-arrow">→</div>
              <div className="stat-col">
                <span className="stat-label">Compressed:</span>
                <strong className="stat-val text-emerald">{(compressedBlob.size / 1024).toFixed(1)} KB</strong>
              </div>
              <div className="stat-col">
                <span className="stat-label">Saved:</span>
                <strong className="stat-val text-lime">
                  {Math.max(0, Math.round((1 - compressedBlob.size / origFile.size) * 100))}%
                </strong>
              </div>
            </div>
          )}

          {compressedUrl && (
            <div className="image-preview-box">
              <img src={compressedUrl} alt="Compressed preview" className="preview-img" />
            </div>
          )}

          <div className="action-row">
            <button type="button" className="button button-primary btn-lg" onClick={handleDownload}>
              <Download size={16} /> Download Compressed Image
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const imageFileTypes = 'image/jpeg,image/png,image/webp'

async function readImage(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

async function downloadImage(
  image: HTMLImageElement,
  filename: string,
  mimeType: string,
  width = image.naturalWidth,
  height = image.naturalHeight,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas unavailable')

  if (mimeType === 'image/jpeg') {
    context.fillStyle = '#fff'
    context.fillRect(0, 0, width, height)
  }
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, width, height)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, 0.9))
  if (!blob || blob.type !== mimeType) throw new Error('Image format unavailable')

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ImageResizerTool() {
  const [file, setFile] = useState<{ name: string; url: string } | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [targetW, setTargetW] = useState<number | ''>('')
  const [targetH, setTargetH] = useState<number | ''>('')
  const [lockAspect, setLockAspect] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const { showToast } = useToast()

  useEffect(() => {
    if (!file) return
    let current = true
    readImage(file.url).then((decoded) => {
      if (!current) return
      setImage(decoded)
      setTargetW(decoded.naturalWidth)
      setTargetH(decoded.naturalHeight)
    }).catch(() => {
      if (current) showToast('Could not read this image', 'Choose a valid JPG, PNG, or WebP file.', 'error')
    })
    return () => {
      current = false
      URL.revokeObjectURL(file.url)
    }
  }, [file, showToast])

  const canResize = typeof targetW === 'number' && typeof targetH === 'number' &&
    Number.isSafeInteger(targetW) && Number.isSafeInteger(targetH) && targetW > 0 && targetH > 0

  const handleDownload = async () => {
    if (!image || !file || !canResize) return
    setIsExporting(true)
    try {
      const stem = file.name.replace(/\.[^/.]+$/, '')
      await downloadImage(image, `${stem}-${targetW}x${targetH}.png`, 'image/png', targetW, targetH)
    } catch {
      showToast('Could not resize the image', 'Try smaller output dimensions.', 'error')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="tool-functional-container">
      <label className="drop-zone file-upload-card" htmlFor="img-resize-file">
        <FileUp size={36} className="text-emerald" />
        <strong className="upload-title">{file?.name ?? 'Upload an image to resize'}</strong>
        <span className="upload-sub">
          {image ? `Original: ${image.naturalWidth} × ${image.naturalHeight} px` : 'Choose a JPG, PNG, or WebP image'}
        </span>
        <input id="img-resize-file" type="file" accept={imageFileTypes} disabled={isExporting} onChange={(event) => {
          const selected = event.currentTarget.files?.[0]
          if (!selected) return
          setImage(null)
          setFile({ name: selected.name, url: URL.createObjectURL(selected) })
          event.currentTarget.value = ''
        }} />
      </label>

      {image && (
        <div className="tool-settings-card">
          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="img-resize-width">Width (px)</label>
              <input id="img-resize-width" type="number" min={1} step={1} value={targetW} onChange={(event) => {
                const value = event.target.valueAsNumber
                setTargetW(Number.isNaN(value) ? '' : value)
                if (lockAspect && value > 0) {
                  setTargetH(Math.max(1, Math.round(value * image.naturalHeight / image.naturalWidth)))
                }
              }} />
            </div>
            <div className="form-field">
              <label htmlFor="img-resize-height">Height (px)</label>
              <input id="img-resize-height" type="number" min={1} step={1} value={targetH} onChange={(event) => {
                const value = event.target.valueAsNumber
                setTargetH(Number.isNaN(value) ? '' : value)
                if (lockAspect && value > 0) {
                  setTargetW(Math.max(1, Math.round(value * image.naturalWidth / image.naturalHeight)))
                }
              }} />
            </div>
          </div>
          <label className="checkbox-label">
            <input type="checkbox" checked={lockAspect} onChange={(event) => setLockAspect(event.target.checked)} />
            <span>Keep original proportions</span>
          </label>
          <div className="action-row">
            <button type="button" className="button button-primary btn-lg" disabled={!canResize || isExporting} onClick={handleDownload}>
              <Download size={16} aria-hidden="true" /> {isExporting ? 'Resizing…' : 'Download resized PNG'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const imageFormats = {
  png: { mime: 'image/png', note: 'PNG preserves any transparency in the source.' },
  jpg: { mime: 'image/jpeg', note: 'Transparent areas become white in the JPG.' },
  webp: { mime: 'image/webp', note: 'WebP can preserve transparency. File size depends on the source.' },
} as const

export function FormatConverterTool({ targetFormat }: { targetFormat: keyof typeof imageFormats }) {
  const [file, setFile] = useState<{ name: string; url: string } | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const { showToast } = useToast()
  const format = imageFormats[targetFormat]
  const label = targetFormat.toUpperCase()

  useEffect(() => () => {
    if (file) URL.revokeObjectURL(file.url)
  }, [file])

  const handleConvert = async () => {
    if (!file) return
    setIsExporting(true)
    try {
      const decoded = await readImage(file.url)
      const stem = file.name.replace(/\.[^/.]+$/, '')
      await downloadImage(decoded, `${stem}.${targetFormat}`, format.mime)
    } catch {
      showToast(`Could not export ${label}`, 'Check the source image and try a browser that supports this format.', 'error')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="tool-functional-container">
      <label className="drop-zone file-upload-card" htmlFor={`format-${targetFormat}-file`}>
        <FileUp size={36} className="text-emerald" />
        <strong className="upload-title">{file?.name ?? `Choose an image to convert to ${label}`}</strong>
        <span className="upload-sub">Choose a JPG, PNG, or WebP image. {format.note}</span>
        <input id={`format-${targetFormat}-file`} type="file" accept={imageFileTypes} disabled={isExporting} onChange={(event) => {
          const selected = event.currentTarget.files?.[0]
          if (!selected) return
          setFile({ name: selected.name, url: URL.createObjectURL(selected) })
          event.currentTarget.value = ''
        }} />
      </label>

      {file && (
        <div className="tool-settings-card">
          <div className="image-preview-box">
            <img src={file.url} alt="Source image preview" className="preview-img" />
          </div>
          <div className="action-row">
            <button type="button" className="button button-primary btn-lg" disabled={isExporting} onClick={handleConvert}>
              <Download size={16} aria-hidden="true" /> {isExporting ? 'Converting…' : `Download as ${label}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
