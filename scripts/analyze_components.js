const fs = require('node:fs')
const path = require('node:path')

const targetDir = path.resolve(__dirname, '../src/views/powercomweb/monitorsystem')
const extensions = ['.vue', '.ts', '.tsx']

function scanDir(dir, fileList = []) {
  const files = fs.readdirSync(dir)
  files.forEach((file) => {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)
    if (stat.isDirectory()) {
      scanDir(filePath, fileList)
    } else {
      if (extensions.includes(path.extname(file))) {
        fileList.push(filePath)
      }
    }
  })
  return fileList
}

function analyzeImports(files) {
  const relations = [] // { source, target }

  files.forEach((file) => {
    const content = fs.readFileSync(file, 'utf-8')
    const filename = path.basename(file, path.extname(file)) // Component Name

    // Regex for imports: import X from 'path' or import { X } from 'path'
    // Simplified regex to catch local imports
    const importRegex = /import\s+(?:.*from\s+)?['"](\..*?)['"]/g
    let match

    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[1]
      // Resolve path to see if it points to a .vue file
      const dir = path.dirname(file)
      const resolvedPath = path.resolve(dir, importPath)
      const resolvedName = path.basename(resolvedPath)

      // Only care about imports that look like components (PascalCase usually)
      // if (/^[A-Z]/.test(resolvedName)) {
      relations.push({
        from: filename,
        to: resolvedName.replace(/\.(vue|ts|tsx)$/, ''),
      })
      // }
    }
  })
  return relations
}

const files = scanDir(targetDir)
const relations = analyzeImports(files)

console.log('graph TD')
const uniqueRelations = new Set()
relations.forEach((r) => {
  const key = `${r.from} --> ${r.to}`
  if (!uniqueRelations.has(key) && r.from !== r.to) {
    uniqueRelations.add(key)
    // Clean names for Mermaid
    const safeFrom = r.from.replace(/[^a-z0-9]/gi, '_')
    const safeTo = r.to.replace(/[^a-z0-9]/gi, '_')
    if (safeFrom && safeTo) {
      console.log(`    ${safeFrom} --> ${safeTo}`)
    }
  }
})
