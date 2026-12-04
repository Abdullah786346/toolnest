import { createWorker, type Worker } from 'tesseract.js'
import workerPath from 'tesseract.js/dist/worker.min.js?url'
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url'

export function createEnglishOcrWorker(errorHandler?: (message: unknown) => void) {
  return createWorker('eng', undefined, {
    workerPath,
    corePath,
    langPath: '/ocr',
    workerBlobURL: false,
    errorHandler,
  })
}

export async function recognizeImageText(image: Blob, signal: AbortSignal) {
  let worker: Worker | undefined
  let closed = false
  let rejectJob: (reason: unknown) => void
  const failed = new Promise<never>((_, reject) => { rejectJob = reject })
  const abort = () => rejectJob(signal.reason)
  const timeout = window.setTimeout(() => rejectJob(new Error('Text extraction timed out')), 60_000)
  signal.addEventListener('abort', abort, { once: true })

  try {
    signal.throwIfAborted()
    const recognize = async () => {
      const activeWorker = await createEnglishOcrWorker((message) => rejectJob(new Error(String(message))))
      worker = activeWorker
      try {
        if (closed) return ''
        signal.throwIfAborted()
        const { data } = await activeWorker.recognize(image)
        return data.text.trim()
      } finally {
        await activeWorker.terminate()
        worker = undefined
      }
    }
    return await Promise.race([recognize(), failed])
  } finally {
    closed = true
    window.clearTimeout(timeout)
    signal.removeEventListener('abort', abort)
    if (worker) await worker.terminate()
  }
}
