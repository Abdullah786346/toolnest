import createQpdf from '@neslinesli93/qpdf-wasm'
import wasmUrl from '@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url'

self.onmessage = async ({ data }: MessageEvent<{ file: File; args: string[] }>) => {
  try {
    const qpdf = await createQpdf({ locateFile: () => new URL(wasmUrl, self.location.origin).href })
    qpdf.FS.mkdir('/source')
    qpdf.FS.mount(qpdf.WORKERFS, { blobs: [{ name: 'file.pdf', data: data.file }] }, '/source')
    const code = qpdf.callMain([...data.args, '/source/file.pdf', '/result.pdf'])
    if (code !== 0 && code !== 3) throw new Error('PDF processing failed')
    const result = qpdf.FS.readFile('/result.pdf').slice()
    self.postMessage({ bytes: result }, { transfer: [result.buffer] })
  } catch {
    self.postMessage({ error: 'Could not process this PDF. Check that the file is readable and the password, if required, is correct.' })
  }
}
