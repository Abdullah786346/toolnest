import { CP437, CP850 } from './encoding.ts'

export const MAX_BYTES = 8 * 1024 * 1024
const MAX_RECORDS = 100000
const MAX_ISSUES = 200
export type Issue = { nivel: 'Error' | 'Aviso'; registro: number; mensaje: string }
export type Result = { nombre: string; bytes: number; version: string; tipo: string; codificacion: string; saltos: string; registros: number; conceptos: number; errores: number; avisos: number; incidencias: Issue[]; incompleto: boolean }
const types: Record<string, string> = { '1': 'Base de datos', '2': 'Presupuesto', '3': 'Certificación a origen', '4': 'Actualización de base de datos' }
const trim = (s: string) => s.trim()
const normalize = (s: string) => trim(s).replace(/#+$/, '')
const parts = (s: string) => s.split('\\').map(trim)
const knownVersion = /^FIEBDC-3\/(?:2016|2020|2024)$/i

export function checkBC3(nombre: string, bytes: Uint8Array): Result {
  const r: Result = { nombre, bytes: bytes.length, version: 'No declarada', tipo: 'No declarado', codificacion: 'No determinada', saltos: 'No detectados', registros: 0, conceptos: 0, errores: 0, avisos: 0, incidencias: [], incompleto: false }
  function issue(nivel: Issue['nivel'], registro: number, mensaje: string) {
    if (nivel === 'Error') r.errores++; else r.avisos++
    if (r.incidencias.length < MAX_ISSUES) r.incidencias.push({ nivel, registro, mensaje })
  }
  if (!/\.bc3$/i.test(nombre) || !bytes.length || bytes.length > MAX_BYTES) {
    issue('Error', 0, 'Archivo no admitido: se requiere un BC3 de hasta 8 MiB y no vacío.'); r.incompleto = true; return r
  }
  if (bytes.includes(0) || bytes.some((b) => b < 32 && ![9,10,13,26].includes(b))) {
    issue('Error', 0, 'Contiene bytes de control incompatibles; puede ser binario o UTF-16.');r.incompleto = true;return r
  }
  const rough = new TextDecoder('windows-1252').decode(bytes)
  const header = rough.match(/~V\s*\|([^~]*)/i)?.[1].split('|')
  const declared = (header?.[4] ?? '').trim().toUpperCase()
  const bom = bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191
  let utf: string | undefined
  try { utf = new TextDecoder('utf-8', { fatal: true }).decode(bytes) } catch { /* legacy encodings need not be UTF-8 */ }
  const multibyte = bytes.some(b => b >= 128)
  let body: string
  if (bom || (multibyte && utf !== undefined && declared !== '850' && declared !== '437')) {
    body = utf ?? rough; r.codificacion = 'UTF-8 probable'
    issue('Aviso', 0, 'UTF-8 aparente; contrastar con el juego de caracteres admitido por su programa. La especificación consultada indica ANSI, 850 o 437.')
  } else if (declared === 'ANSI') { body = rough; r.codificacion = 'ANSI (Windows-1252 interpretado)' }
  else if (declared === '850' || declared === '437' || !declared) {
    const table = declared === '437' ? CP437 : CP850
    const chunks: string[] = []
    for (let start = 0; start < bytes.length; start += 16384) {
      chunks.push(Array.from(bytes.subarray(start, start + 16384), b => b < 128 ? String.fromCharCode(b) : table[b - 128]).join(''))
    }
    body = chunks.join('');r.codificacion = declared || '850 (por defecto)'
    if (!declared) issue('Aviso',0,'Juego de caracteres no declarado: se interpreta como 850 por compatibilidad.')
    if (multibyte && utf !== undefined) issue('Aviso',0,'Los bytes también parecen UTF-8; compruebe los caracteres acentuados con el emisor.')
  } else {
    body = rough; r.codificacion = declared + ' (no comprobada)'; r.incompleto = true
    issue('Aviso',0,'Juego de caracteres no admitido; los resultados de texto pueden ser incorrectos.')
  }
  if (bom && utf === undefined) { issue('Error',0,'BOM UTF-8 con secuencias inválidas.'); r.incompleto = true }
  const endings = new Set<string>()
  for (const match of body.matchAll(/\r\n|\r|\n/g)) endings.add(match[0])
  r.saltos = endings.size > 1 ? 'Mixtos' : endings.has('\r\n') ? 'CRLF' : endings.has('\n') ? 'LF' : endings.has('\r') ? 'CR' : 'No detectados'
  if (endings.size && r.saltos !== 'CRLF') issue('Aviso',0,'Saltos distintos de CRLF, compruebe la compatibilidad del importador.')
  const eof = body.indexOf('\x1a')
  if (eof >= 0) { if (body.slice(eof + 1).trim()) issue('Aviso',0,'Hay texto después del marcador de fin de archivo.');body = body.slice(0,eof) }
  else issue('Aviso',0,'No aparece el marcador DOS de fin de archivo; compruebe el exportador.')
  const first = body.indexOf('~')
  if (first < 0) { issue('Error',0,'No se encontraron registros BC3.');r.incompleto = true;return r }
  if (body.slice(0,first).trim()) issue('Aviso',0,'Hay contenido antes del primer registro.')
  const concepts = new Map<string, { fields: string[]; n: number }>()
  const refs: { code: string; n: number }[] = []
  let headers = 0
  for (let offset = first; offset < body.length;) {
    let end = body.indexOf('~', offset + 1); if (end < 0) end = body.length
    if (++r.registros > MAX_RECORDS) { r.incompleto = true; issue('Aviso',0,'Se alcanzó el límite de registros; análisis parcial.'); break }
    const n = r.registros, record = body.slice(offset + 1, end).trim(); offset = end
    const fields = record.split('|').map(trim)
    if (!/^[A-Z]$/.test(fields[0]) || fields.length < 2) { issue('Error',n,'Cabecera de registro no reconocible.');continue }
    if (fields.at(-1)) { issue('Aviso',n,'Campo final sin separador |; puede quedar fuera de la importación.');fields.pop() }
    else fields.pop()
    const [kind, code = '', ...rest] = fields
    if (kind === 'V') {
      headers++
      if (headers > 1) { issue('Aviso',n,'Otra cabecera de versión; posible conjunto o exportación concatenada.');continue }
      if (n !== 1) issue('Aviso',n,'La cabecera ~V no es el primer registro.')
      r.version = parts(rest[0] ?? '')[0] || 'No declarada'
      r.tipo = types[rest[5] ?? ''] ?? 'No declarado / desconocido'
      if (!knownVersion.test(r.version)) { r.incompleto = true;issue('Aviso',n,'Versión no contemplada por estas comprobaciones básicas.') }
      if (!types[rest[5] ?? '']) issue('Aviso',n,'Tipo de información no declarado o desconocido; no se presupone que sea un presupuesto.')
      if (rest[5] === '3' && (!rest[6] || !rest[7])) issue('Aviso',n,'Certificación sin número o fecha explícitos.')
    }
    if (kind === 'C') {
      const aliases = parts(code).filter(Boolean)
      if (!aliases.length) { issue('Error',n,'Concepto sin código.');continue }
      r.conceptos++
      for (const alias of aliases) {
        if (!/^[A-Za-z0-9ñÑ.\-_$#%&]+$/.test(alias) || alias.length > 22) issue('Aviso',n,'Código de concepto inusual; revise sus caracteres o longitud.')
        const key = normalize(alias)
        if (!key) continue
        const prev = concepts.get(key)
        if (prev && rest.some((field,i) => field && prev.fields[i] && field !== prev.fields[i])) issue('Aviso',n,'Código repetido con campos distintos; puede ser una actualización intencionada (registro ' + prev.n + ').')
        const fieldsMerged = Array.from({ length: Math.max(rest.length,prev?.fields.length ?? 0) },(_,i)=>rest[i] || prev?.fields[i] || '')
        concepts.set(key,{ fields: fieldsMerged, n })
      }
      if (!rest[1] && !rest[2]) issue('Aviso',n,'Concepto sin resumen ni precio explícitos; puede ser parcial.')
    }
    if (kind === 'D' || kind === 'Y') {
      if (!code) issue('Error',n,'Descomposición sin código padre.')
      else refs.push({code, n})
      const full = rest[1] || rest[0] || ''
      if (!full) continue // possibly intentional clearing/update
      const values = parts(full)
      if (values.at(-1) === '') values.pop()
      const stride = rest[1] ? 4 : 3
      if (values.length % stride !== 0 && values.length % stride !== stride - 1) issue('Aviso',n,'Número de subcampos de descomposición inesperado; revise la estructura.')
      for (let i=0;i<values.length;i+=stride) {
        if (!values[i]) issue('Aviso',n,'Descomposición con código hijo vacío.')
        else refs.push({code: values[i], n})
      }
    }
    if (kind === 'T' && code) refs.push({code,n})
    if (kind === 'P' || kind === 'G' || kind === 'F') {
      if (!r.incompleto) issue('Aviso',n,'Puede contener información paramétrica o externa; no se ejecuta ni se descarga.')
      r.incompleto = true
    }
  }
  if (!headers) { issue('Aviso',0,'No hay cabecera ~V: podría ser una parte de un conjunto BC3.');r.incompleto = true }
  if (!r.conceptos) issue('Aviso',0,'No aparecen registros de concepto ~C; puede ser un archivo parcial.')
  if (r.tipo === 'Actualización de base de datos') { r.incompleto = true;issue('Aviso',0,'Archivo de actualización: las referencias pueden estar en la base original.') }
  if (r.registros <= MAX_RECORDS) for (const {code,n} of refs) {
    if (!concepts.has(normalize(code))) issue('Aviso',n,'Referencia a concepto no definido localmente; puede estar en otro archivo o base.')
  }
  return r
}

export function diagnosticsCSV(results: Result[]) {
  const escape = (value: unknown) => {
    let s = String(value)
    if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s)) s = "'" + s
    return '"' + s.replaceAll('"','""') + '"'
  }
  const rows: unknown[][] = [['Archivo','Bytes','Versión','Tipo','Codificación','Saltos','Registros','Conceptos','Errores','Avisos','Parcial','Nivel','Registro','Incidencia']]
  for (const r of results) {
    const base = [r.nombre,r.bytes,r.version,r.tipo,r.codificacion,r.saltos,r.registros,r.conceptos,r.errores,r.avisos,r.incompleto?'Sí':'No']
    if (!r.incidencias.length) rows.push([...base,'','','Sin incidencias detectadas'])
    for (const i of r.incidencias) rows.push([...base,i.nivel,i.registro,i.mensaje])
    if (r.errores + r.avisos > r.incidencias.length) rows.push([...base,'Aviso',0,'Informe limitado a las primeras 200 incidencias'])
  }
  return '\uFEFF'+rows.map(row=>row.map(escape).join(';')).join('\r\n')
}

export const SAMPLE = '~V|Ejemplo ficticio|FIEBDC-3/2016|ToolNest||ANSI||2|\r\n~C|OBRA##||Obra de ejemplo|20|\r\n~C|A01|ud|Partida de prueba|10|\r\n~D|OBRA##|A01\\1\\2\\|\r\n\x1a'
