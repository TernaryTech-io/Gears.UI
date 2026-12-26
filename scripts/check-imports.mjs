// Fails if the library imports through `@/`. tsconfig maps `@/*` for the shadcn-vue CLI, so such an
// import type-checks here but breaks in an app, where `@` is the app's own src/. Fix with
// `npm run ui:add` (no arguments), which rewrites them to relative paths.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const found = []

for (const file of walk(join(root, 'src'))) {
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (/(['"])@\/[^'"]+\1/.test(line)) found.push(`${relative(root, file)}:${i + 1}: ${line.trim()}`)
  })
}

if (found.length) {
  console.error('Imports through `@/` (run `npm run ui:add` to rewrite them):\n' + found.join('\n'))
  process.exit(1)
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else if (/\.(ts|vue)$/.test(entry.name)) yield path
  }
}
