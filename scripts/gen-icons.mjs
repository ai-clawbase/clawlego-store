#!/usr/bin/env node
// The icons the store shows, taken out of the icon sets at build time, so that
// a page never waits for (or fails on) the public icon service. An icon chosen
// later in the console is still fetched from there.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const require = createRequire(import.meta.url)
const used = new Set()
const take = (text) => { for (const m of text.matchAll(/(carbon|material-symbols):([a-z0-9-]+)/g)) used.add(m[0]) }
const walk = (dir, ok) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) { if (e.name !== 'files') walk(p, ok) } else if (ok.test(e.name)) take(readFileSync(p, 'utf8'))
  }
}
walk(join(root, 'registry'), /^clawasset\.json$/)
walk(join(root, 'src'), /\.(vue|ts)$/)

const out = []
for (const prefix of ['carbon', 'material-symbols']) {
  const set = require(`@iconify-json/${prefix}/icons.json`)
  const icons = {}
  for (const name of [...used].filter((n) => n.startsWith(prefix + ':')).map((n) => n.slice(prefix.length + 1)).sort()) {
    const alias = set.aliases?.[name]
    const icon = set.icons[name] || (alias && { ...set.icons[alias.parent], ...alias, parent: undefined })
    if (!icon) { console.error(`✗ no such icon: ${prefix}:${name}`); process.exitCode = 1; continue }
    icons[name] = icon
  }
  out.push({ prefix, width: set.width, height: set.height, icons })
}
const file = join(root, 'src/icons.gen.json'), text = JSON.stringify(out) + '\n'
if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text)
console.log(`✓ ${used.size} icons → src/icons.gen.json`)
