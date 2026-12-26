import { readFileSync } from 'node:fs'

// Inventory only. Even these packages must be installed with --ignore-scripts.
const reviewed = new Map([
  ['node_modules/core-js@3.50.0', 'sha512-BRWgOLKkFeCgRudR6zrs8p9XJZcE14grzKMMssoYrk6krtuEZ7MTKPIY5RzOnqsEKIR9kst7wNzphttraT+Yqw=='],
  ['node_modules/fsevents@2.3.3', 'sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw=='],
  ['node_modules/tesseract.js@7.0.0', 'sha512-exPBkd+z+wM1BuMkx/Bjv43OeLBxhL5kKWsz/9JY+DXcXdiBjiAch0V49QR3oAJqCaL5qURE0vx9Eo+G5YE7mA=='],
])

const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'))
if (lock.lockfileVersion !== 3 || !lock.packages?.['']) {
  throw new Error('Expected ToolNest’s npm v3 lockfile with a root package')
}

for (const [path, pkg] of Object.entries(lock.packages)) {
  if (!pkg.hasInstallScript) continue
  const id = `${path}@${pkg.version}`
  if (!reviewed.has(id) || reviewed.get(id) !== pkg.integrity) {
    console.error('Review the new or changed install hook before merging:', JSON.stringify(id))
    process.exitCode = 1
  } else {
    console.log('Reviewed install hook (disabled):', id)
  }
}
