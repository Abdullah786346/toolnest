import { useState } from 'react'
import { FileUp, Download, Sparkles, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import { jsPDF } from 'jspdf'

export function JpgToPdfTool({ scan = false }: { scan?: boolean }) {
  const [images, setImages] = useState<{ id: string; name: string; url: string; file: File }[]>([])
  const [orientation, setOrientation] = useState<'p' | 'l'>('p')
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4')
  const margin = 10
  const [isGenerating, setIsGenerating] = useState(false)

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImgs = Array.from(e.target.files).map((f) => ({
        id: Math.random().toString(),
        name: f.name,
        url: URL.createObjectURL(f),
        file: f,
      }))
      setImages((prev) => [...prev, ...newImgs])
    }
  }

  const removeImg = (id: string) => {
    setImages((prev) => prev.filter((i) => i.id !== id))
  }

  const moveImg = (idx: number, dir: -1 | 1) => {
    const target = idx + dir
    if (target < 0 || target >= images.length) return
    const clone = [...images]
    const temp = clone[idx]
    clone[idx] = clone[target]
    clone[target] = temp
    setImages(clone)
  }

  const generatePdf = async () => {
    if (images.length === 0) return
    setIsGenerating(true)

    try {
      const doc = new jsPDF({
        orientation,
        unit: 'mm',
        format: pageSize,
      })

      for (let i = 0; i < images.length; i++) {
        if (i > 0) doc.addPage()
        const img = images[i]

        await new Promise<void>((resolve) => {
          const imageObj = new Image()
          imageObj.src = img.url
          imageObj.onload = () => {
            const pageWidth = doc.internal.pageSize.getWidth() - margin * 2
            const pageHeight = doc.internal.pageSize.getHeight() - margin * 2

            let renderW = pageWidth
            let renderH = (imageObj.height / imageObj.width) * renderW

            if (renderH > pageHeight) {
              renderH = pageHeight
              renderW = (imageObj.width / imageObj.height) * renderH
            }

            const x = margin + (pageWidth - renderW) / 2
            const y = margin + (pageHeight - renderH) / 2

            doc.addImage(imageObj, 'JPEG', x, y, renderW, renderH)
            resolve()
          }
        })
      }

      doc.save('converted_documents.pdf')
    } catch (err) {
      console.error(err)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="tool-functional-container">
      <label className="drop-zone file-upload-card" htmlFor="jpg-upload">
        <FileUp size={36} className="text-emerald" />
        <strong className="upload-title">Choose or drop JPG / PNG images</strong>
        <span className="upload-sub">Select multiple photos or scans to combine into one PDF</span>
        <input id="jpg-upload" type="file" accept="image/*" multiple onChange={handleUpload} />
      </label>

      {scan && <label className="drop-zone file-upload-card">
        <strong className="upload-title">Use your camera</strong>
        <input type="file" accept="image/*" capture="environment" onChange={handleUpload} />
      </label>}

      {images.length > 0 && (
        <div className="tool-settings-card">
          <div className="settings-row">
            <span className="settings-label">Page Setup:</span>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${orientation === 'p' ? 'active' : ''}`}
                onClick={() => setOrientation('p')}
              >
                Portrait
              </button>
              <button
                type="button"
                className={`pill-btn ${orientation === 'l' ? 'active' : ''}`}
                onClick={() => setOrientation('l')}
              >
                Landscape
              </button>
              <button
                type="button"
                className={`pill-btn ${pageSize === 'a4' ? 'active' : ''}`}
                onClick={() => setPageSize('a4')}
              >
                A4 Standard
              </button>
              <button
                type="button"
                className={`pill-btn ${pageSize === 'letter' ? 'active' : ''}`}
                onClick={() => setPageSize('letter')}
              >
                US Letter
              </button>
            </div>
          </div>

          <div className="image-reorder-grid">
            {images.map((item, idx) => (
              <div key={item.id} className="image-reorder-card">
                <img src={item.url} alt={item.name} className="image-reorder-thumb" />
                <div className="image-reorder-info">
                  <span className="image-name-badge">Page {idx + 1}</span>
                  <span className="image-filename">{item.name}</span>
                </div>
                <div className="reorder-actions">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveImg(idx, -1)}
                    title="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveImg(idx, 1)}
                    title="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => removeImg(item.id)}
                    title="Remove"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="action-row">
            <button
              type="button"
              className="button button-primary btn-lg"
              onClick={generatePdf}
              disabled={isGenerating}
            >
              {isGenerating ? <Sparkles size={16} /> : <Download size={16} />}
              {isGenerating ? 'Building PDF...' : `Convert ${images.length} Images to PDF`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
