import { readFileDictionary, DictionaryError } from './compare'
import type { Dictionary } from './compare'
import { findReferences } from './references'

let dictionary: Dictionary | null = null
self.onmessage = async (event: MessageEvent<{ file: File } | { targetRow: number }>) => {
 try {
  if ('file' in event.data) {
   dictionary = null
   dictionary = await readFileDictionary(event.data.file)
   self.postMessage({ fields: dictionary.fields.map(f => ({ row: f.row, name: f.name })) })
  } else {
   if (!dictionary) throw new Error('No dictionary loaded.')
   self.postMessage({ result: findReferences(dictionary, event.data.targetRow) })
  }
 } catch (e) {
  self.postMessage({ error: e instanceof DictionaryError ? e.message : 'Could not complete the local reference check.' })
 }
}
