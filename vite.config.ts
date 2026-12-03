import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const require = createRequire(import.meta.url)
const englishData = require.resolve('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz')
const englishAsset = 'ocr/eng.traineddata.gz'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'toolnest-ocr-language',
      configureServer(server) {
        server.middlewares.use(`/${englishAsset}`, (_request, response) => {
          response.setHeader('Content-Type', 'application/octet-stream')
          response.end(readFileSync(englishData))
        })
      },
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: englishAsset, source: readFileSync(englishData) })
      },
    },
  ],
})
