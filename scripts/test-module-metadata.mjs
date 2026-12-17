// Verify both catalog delivery forms with a synthetic R2-hosted role.
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const fixture = mkdtempSync(join(tmpdir(), 'store-lumi-module-'))
try {
  mkdirSync(join(fixture, 'scripts'), { recursive: true })
  copyFileSync(new URL('./build-store.mjs', import.meta.url), join(fixture, 'scripts/build-store.mjs'))
  const descriptor = { id: 'health', version: 2, template: 'tpl_family_doctor', locales: { 'en-US': { name: 'Health' } } }
  const entry = {
    id: 'smartfolder-family-doctor', kind: 'smartfolder', source: 'hosted', name: 'Family doctor',
    tagline: 'Health notes and appointment preparation', version: '1.1.0', category: 'life',
    tags: ['lumi'], author: { name: 'ClawLego' }, license: 'MIT',
    install: { type: 'clawmod', url: 'https://download.clawlego.com/mods/mod_family_doctor/1.1.0/mod_family_doctor-1.1.0.clawmod' },
    artifact: { asset: 'mod', id: 'mod_family_doctor', type: 'clawmod' },
    partner: { role: 'Family doctor', line: 'Organize health notes' }, lumi_module: descriptor,
  }
  const directory = join(fixture, 'registry/smartfolder', entry.id)
  mkdirSync(directory, { recursive: true })
  writeFileSync(join(directory, 'clawasset.json'), JSON.stringify(entry))
  execFileSync(process.execPath, [join(fixture, 'scripts/build-store.mjs'), 'out'], { cwd: fixture, stdio: 'pipe' })
  const catalog = JSON.parse(readFileSync(join(fixture, 'out/store/index.json'), 'utf8'))
  const marketplace = JSON.parse(readFileSync(join(fixture, '.clawlego/marketplace.json'), 'utf8'))
  assert.deepEqual(catalog.items[0].lumi_module, descriptor)
  assert.deepEqual(marketplace.entries[0].lumi_module, descriptor)
  assert.equal(catalog.items[0].partner.role, 'Family doctor')
  console.log('PASS: Lumi descriptors survive HTTP catalog and Git marketplace generation')
} finally {
  rmSync(fixture, { recursive: true, force: true })
}
