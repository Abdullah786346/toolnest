import { checkBC3 } from './check'
self.onmessage = (event: MessageEvent<{ nombre: string; bytes: ArrayBuffer }>) => {
  const { nombre, bytes } = event.data
  self.postMessage(checkBC3(nombre, new Uint8Array(bytes)))
}
