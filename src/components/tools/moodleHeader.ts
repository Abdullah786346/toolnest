export const HEADER_LIMIT = 8192
const COLUMN_LIMIT = 256
const COURSE_FIELDS = ['course','role','group','type','enroltimestart','enrolperiod','enrolstatus']
const SPECIAL_FIELDS = [...COURSE_FIELDS, 'category','categoryrole','cohort','sysrole']
export const EXAMPLE = 'username,course1,group2,role1'
type Finding = { column: number, message: string }
type Group = { suffix: string, columns: { column: number, field: string }[] }
export type HeaderResult = { count: number, findings: Finding[], groups: Group[] }

// Accept only one physical header line; a final line terminator is optional.
export function headerLine(input: string) {
  if (input.length > HEADER_LIMIT) throw Error('Paste only a header, up to 8,192 characters.')
  const line = input.replace(/^\uFEFF/, '').replace(/\r?\n$|\r$/, '')
  if (/[\r\n]/.test(line)) throw Error('Multiple lines rejected. Copy only the first header line, without student records.')
  if (!line.trim()) throw Error('Enter a header line.')
  return line
}

export function checkHeader(input: string, delimiter: ',' | ';' | '\t' = ','): HeaderResult {
  const line = headerLine(input)
  const fields: string[] = []
  let cell = '', state: 'start' | 'plain' | 'quoted' | 'closed' = 'start'
  function finish() {
    fields.push(cell.trim())
    if (fields.length > COLUMN_LIMIT) throw Error('Use at most 256 columns.')
    cell = ''; state = 'start'
  }
  for (let i=0; i<line.length; i++) {
    const c = line[i]
    if (state === 'quoted') {
      if (c === '"') {
        if (line[i+1] === '"') { cell += '"'; i++ }
        else state = 'closed'
      } else cell += c
    } else if (c === delimiter) finish()
    else if (state === 'closed') {
      if (c !== ' ') throw Error('Unexpected characters after a quoted header.')
    } else if (c === '"') {
      if (state !== 'start') throw Error('Unexpected quote in an unquoted header.')
      state = 'quoted'
    } else { cell += c; state = 'plain' }
  }
  if (state === 'quoted') throw Error('Unclosed quoted header.')
  finish()
  const findings: Finding[] = []
  const groups = new Map<string, Group>()
  const seen = new Map<string, number>()
  const add = (column: number, message: string) => findings.push({ column, message })
  if (fields.length < 2) add(1, 'Moodle Upload users expects at least two columns. Check the delimiter.')
  fields.forEach((field, index) => {
    const column = index + 1
    if (!field) { add(column, 'Empty header.'); return }
    const match = /^([a-z]+)(\d+)$/.exec(field.toLowerCase())
    const numbered = match && SPECIAL_FIELDS.includes(match[1])
    // Moodle normalizes its special and standard fields; other names can be site-specific.
    const normalized = numbered || SPECIAL_FIELDS.includes(field.toLowerCase()) ? field.toLowerCase() : field
    const previous = seen.get(normalized)
    if (previous !== undefined) add(column, 'Duplicate header matching column ' + previous + '.')
    else seen.set(normalized, column)
    if (SPECIAL_FIELDS.includes(field.toLowerCase())) {
      add(column, 'Numbered Moodle field is missing its numeric suffix.')
      return
    }
    if (!numbered || !match) return
    const [, name, suffix] = match
    if (field !== normalized) add(column, 'Moodle normalizes this numbered field to lowercase.')
    if (/^0/.test(suffix)) add(column, 'Unusual zero or leading-zero suffix; review the exact pairing.')
    if (!COURSE_FIELDS.includes(name)) return
    const group = groups.get(suffix) ?? { suffix, columns: [] }
    group.columns.push({ column, field: name })
    groups.set(suffix, group)
  })
  // A case-only repeat among unrecognized names needs manual review, not a site-wide validity claim.
  const folded = new Map<string, number>()
  fields.forEach((field, index) => {
    if (!field) return
    const key = field.toLowerCase()
    const previous = folded.get(key)
    if (previous !== undefined && fields[previous-1] !== field &&
        !findings.some(f => f.column === index+1 && f.message.startsWith('Duplicate'))) {
      add(index+1, 'Case-only match to column ' + previous + '; check site-specific capitalization.')
    } else if (previous === undefined) folded.set(key, index+1)
  })
  for (const group of groups.values()) {
    const names = group.columns.map(c => c.field)
    if (!names.includes('course')) for (const c of group.columns) {
      add(c.column, 'No matching course' + group.suffix + ' header; review the intended association.')
    }
    if (names.includes('role') && names.includes('type')) {
      add(group.columns.find(c => c.field === 'type')!.column, 'Both role and type are present for this course suffix; review intended role.')
    }
  }
  return {count: fields.length, findings: findings.sort((a,b)=>a.column-b.column), groups:[...groups.values()]}
}
