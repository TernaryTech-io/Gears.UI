// Adds shadcn-vue components to the library: `npm run ui:add -- button card` (any `shadcn-vue add`
// arguments). Then rewrites the `@/…` imports the CLI writes to relative paths. The package ships
// its source and an app compiles it, and in that app `@` means the app's own src/.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const src = join(root, 'src')

const args = process.argv.slice(2)
if (args.length) {
  const cli = join(root, 'node_modules', '.bin', 'shadcn-vue')
  const result = spawnSync(cli, ['add', ...args, '--yes'], { cwd: root, stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

// With no arguments, only the rewrite runs (after a `shadcn-vue add` run by hand, for example).
let changed = 0
for (const file of walk(src)) {
  const text = readFileSync(file, 'utf8')
  const next = text.replace(/(['"])@\/([^'"]+)\1/g, (_, quote, target) => {
    let path = relative(dirname(file), join(src, target)).split(sep).join('/')
    if (!path.startsWith('.')) path = `./${path}`
    return `${quote}${path}${quote}`
  })
  if (next !== text) {
    writeFileSync(file, next)
    changed++
  }
}
console.log(`Rewrote \`@/\` imports in ${changed} file(s).`)

// The CLI writes dependencies with ^ ranges, even ones already pinned. Pin them to the installed
// version, as the rest of package.json is.
const pkgPath = join(root, 'package.json')
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
const pinned = []
for (const group of ['dependencies', 'devDependencies']) {
  for (const [name, range] of Object.entries(pkg[group] ?? {})) {
    if (!/^[\^~]/.test(range)) continue
    const { version } = JSON.parse(readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8'))
    pkg[group][name] = version
    pinned.push(`${name}@${version}`)
  }
}
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
if (pinned.length) console.log(`Pinned: ${pinned.join(', ')}. Run \`npm install\` to update the lock file.`)
console.log('Check `git diff src/styles/gears.css`: the CLI may add tokens. Keep `font` out of components.json, or it adds a Google Fonts import.')

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else if (/\.(ts|vue)$/.test(entry.name)) yield path
  }
}
