import { HEADERS } from './compare.ts'
import type { Dictionary } from './compare.ts'

type Column = 'Branching logic' | 'Calculation'
type Finding = { row: number; variable: string; form: string; column: Column; count: number; incomplete: boolean }
export type ReferenceResult = { targetRow: number; scanned: number; matches: number; incomplete: number; findings: Finding[] }

// Recognize only standalone [field] and [field(code)] tokens outside quoted
// literals. Adjacent bracket groups can mean event/repeat-qualified references;
// never interpret these as direct references or guess their meaning.
export function scanExpression(expression: string, target: string) {
 let count = 0, incomplete = false
 let quote = ''
 for (let i = 0; i < expression.length; i++) {
  const c = expression[i]
  if (quote) {
   if (c === '\\') { if (i + 1 < expression.length) i++; else incomplete = true }
   else if (c === quote) {
    if (expression[i + 1] === quote) i++
    else quote = ''
   }
   continue
  }
  if (c === '"' || c === "'") { quote = c; continue }
  if (c === '\\' || c === ']') { incomplete = true; continue }
  if (c !== '[') continue
  const end = expression.indexOf(']', i + 1)
  if (end < 0) { incomplete = true; break }
  const token = expression.slice(i + 1, end)
  const adjacent = /\]\s*$/.test(expression.slice(0, i)) || /^\s*\[/.test(expression.slice(end + 1))
  const direct = /^([a-z][a-z0-9_]*)(?:\(([+-]?\d+)\))?$/.exec(token)
  if (!direct || adjacent) incomplete = true
  else if (direct[1] === target) count++
  i = end
 }
 if (quote) incomplete = true
 return { count, incomplete }
}

export function findReferences(dictionary: Dictionary, targetRow: number): ReferenceResult {
 const target = dictionary.fields.find(f => f.row === targetRow)
 if (!target) throw new Error('Choose a variable from the loaded dictionary.')
 const findings: Finding[] = []
 let scanned = 0, matches = 0, incomplete = 0
 for (const field of dictionary.fields) {
  const cells: [Column, string][] = [['Branching logic', field.values[HEADERS[11]] || '']]
  if (field.values[HEADERS[3]] === 'calc') cells.push(['Calculation', field.values[HEADERS[5]] || ''])
  for (const [column, text] of cells) {
   if (!text.trim()) continue
   scanned++
   const found = scanExpression(text, target.name)
   if (found.count) matches++
   if (found.incomplete) incomplete++
   if (found.count || found.incomplete) findings.push({row: field.row, variable: field.name, form: field.values[HEADERS[1]] || '', column, ...found})
  }
 }
 return {targetRow, scanned, matches, incomplete, findings}
}

export function referenceReport(result: ReferenceResult) {
 const rows: (string|number)[][] = [['Target data row','Affected data row','Column','Direct token count','Manual review needed']]
 for (const f of result.findings) rows.push([result.targetRow, f.row, f.column, f.count, f.incomplete ? 'Yes' : 'No'])
 return '\uFEFF' + rows.map(row => row.join(',')).join('\r\n')
}
