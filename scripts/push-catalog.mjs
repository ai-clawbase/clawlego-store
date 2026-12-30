#!/usr/bin/env node
// Put this repository's entries into the live catalog (clawlego-update).
//
//   UPDATE_TOKEN=… node scripts/push-catalog.mjs [--dry-run] [--to https://update.clawlego.com]
//
// Adds plugins and versions the catalog does not have. It never changes what is
// there already: after the first import, introductions and the shelf are managed
// in the console (ClawLego 平台官网 ▸ 商店). Run `pnpm build` first.
//
// Packages that were only ever in the update registry (templates withdrawn long
// ago) come in off the shelf, so that old desktops stop offering them too.
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const args = process.argv.slice(2)
const dry = args.includes('--dry-run')
const to = (args.includes('--to') ? args[args.indexOf('--to') + 1] : 'https://update.clawlego.com').replace(/\/+$/, '')
const root = new URL('..', import.meta.url).pathname
const { items } = JSON.parse(readFileSync(join(root, 'dist/store/index.json'), 'utf8'))
const registry = await (await fetch(`${to}/check/clawlego-resources?current_version=0.0.0&desktop=999.0.0`)).json()
const components = registry.components || []
// Versions still on the download host from before the catalog kept them.
const earlier = JSON.parse(readFileSync(join(root, 'scripts/earlier-versions.json'), 'utf8'))

const familyOf = (url) => (url || '').match(/\/(?:mods|tpls|bricks|pkgs)\/([^/]+)\//)?.[1] || ''
const META = ['name', 'tagline', 'summary', 'category', 'icon', 'accent', 'tags', 'points', 'examples', 'bounds', 'screenshots', 'feature', 'source', 'license', 'homepage', 'detailUrl', 'author', 'contents', 'partner', 'lumi_module', 'app', 'install']
const plugins = items.map((i) => {
  const url = i.downloadUrl ? new URL(i.downloadUrl, 'https://store.clawlego.com').href : '', family = familyOf(url)
  const registered = components.find((c) => c.resource_family === family && c.latest_version === i.version)
  return {
    id: i.id, kind: i.kind, family, status: 'listed', sort: i.sort || 0,
    meta: Object.fromEntries(META.filter((k) => i[k] !== undefined && i[k] !== null).map((k) => [k, i[k]])),
    versions: [
      { version: i.version, min_desktop: i.minDesktop, notes: i.releaseNotes, released_at: i.updated ? `${i.updated}T00:00:00.000Z` : undefined, artifact: registered || (!url ? {} : { download_url: url, filename: i.install?.artifact || basename(new URL(url).pathname), size_bytes: i.bundleBytes || undefined }) },
      ...earlier.filter((e) => e.artifact.resource_family === family && e.artifact.latest_version !== i.version).map((e) => ({ version: e.artifact.latest_version, notes: e.notes, released_at: e.released_at, artifact: e.artifact })),
    ],
  }
})
const have = new Set(plugins.map((p) => p.family))
for (const c of components) {
  if (have.has(c.resource_family) || !['clawtpl', 'clawmod'].includes(c.resource_kind)) continue
  const tpl = c.resource_kind === 'clawtpl', slug = c.resource_family.replace(/^(tpl|mod)_/, '').replace(/_/g, '-')
  plugins.push({ id: (tpl ? 'clawtpl-' : 'clawmod-') + slug, kind: tpl ? 'tpl' : 'mod', family: c.resource_family, status: 'unlisted', sort: 0,
    meta: { name: slug, install: { type: c.resource_kind, url: c.download_url } }, versions: [{ version: c.latest_version, artifact: c }] })
}
console.log(`${plugins.length} plugins (${plugins.filter((p) => p.status === 'listed').length} on the shelf) → ${to}`)
if (dry) { for (const p of plugins) console.log(p.status.padEnd(9), p.id.padEnd(36), p.versions.map((v) => v.version + (v.min_desktop ? ` (≥ ${v.min_desktop})` : '')).join(', ')); process.exit(0) }
if (!process.env.UPDATE_TOKEN) { console.error('UPDATE_TOKEN is not set'); process.exit(1) }
const res = await fetch(`${to}/admin/plugins/import`, { method: 'POST', headers: { token: process.env.UPDATE_TOKEN, 'x-actor': 'import', 'content-type': 'application/json' }, body: JSON.stringify({ plugins }) })
const out = await res.json().catch(() => ({}))
if (!res.ok) { console.error(`✗ HTTP ${res.status}`, out.message || ''); process.exit(1) }
console.log(`✓ added ${out.added.length} plugins, ${out.versions.length} versions`)
