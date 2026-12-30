/**
 * Static checks for the bundle's manifest and display resources.
 *
 * These read files only — nothing here boots a page or a Host — so they run
 * wherever `node --test` runs. What they guard is the pair of promises this test
 * bundle makes: the display copy exists and is wired up, and the Host half stays
 * empty so that no part of this plugin can reach a conversation's context.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFile(path.join(root, name), 'utf8')
const exists = name => existsSync(path.join(root, name))
const manifest = JSON.parse(await read('package.json'))

test('manifest identity and entry points', () => {
  assert.equal(manifest.name, 'dk-dsh-reload')
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/)
  assert.equal(manifest.type, 'module')
  assert.equal(manifest.exports['.'], './index.js')
  assert.equal(manifest.exports['./client'], './client.js')
  assert.equal(manifest.engines.dsh, '>=0.2.2-rc.1 <0.3.0 || 0.4.0-rc.1 || 0.4.0-rc.2')
  assert.ok(manifest.exports['./locale/*.json'], 'locale files must be exported')
  assert.ok(manifest.exports['./icon'], 'icon must be exported')
  assert.ok(exists('index.js') && exists('client.js'), 'declared entry points must exist')
})

test('bundle patch inserts this package', async () => {
  assert.equal(manifest.dsh.manifestVersion, 1)
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  const patch = await read(manifest.dsh.bundle.patch.replace(/^\.\//, ''))
  const name = /name:\s*['"]?([^'"\n]+?)['"]?\s*$/.exec(patch)
  assert.ok(name, 'the patch must insert a row with a name')
  assert.equal(name[1].trim(), manifest.name)
  assert.match(patch, /-\s*insert:/)
})

test('client module registers in the sidebar foot slot', async () => {
  const source = await read(manifest.exports['./client'].replace(/^\.\//, ''))
  assert.match(source, /window\.__ModuleLoader__\.load\(/)
  assert.match(source, new RegExp(`id:\\s*'${manifest.name}'`))
  assert.match(source, /sidebar\.footer\.action/)
  assert.match(source, /ctx\.slots\.register\(/)
  assert.match(source, /ctx\.locale\.register\(/)
})

test('client version matches the manifest version', async () => {
  const source = await read('client.js')
  const declared = /const VERSION = '([^']+)'/.exec(source)
  assert.ok(declared, 'client.js must declare its version')
  assert.equal(declared[1], manifest.version)
})

test('host half contributes nothing model-visible', async () => {
  const source = await read('index.js')
  assert.match(source, /export function apply\(\)/)
  // Judge the code, not the prose: the doc comment names the things it omits.
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^[ \t]*\/\/.*$/gm, ' ')
  assert.doesNotMatch(code, /ctx\./, 'the Host half must not touch a context')
  assert.doesNotMatch(code, /register\(|\btool\b|\bprompt\b|\bcommand\b/i, 'the Host half must not register anything')
})

test('display resources exist in both locales', async () => {
  for (const locale of ['en', 'zh']) {
    const file = `locale/${locale}.json`
    assert.ok(exists(file), `${file} must exist`)
    const resource = JSON.parse(await read(file))
    assert.ok(resource.meta.title, `${file} needs meta.title`)
    assert.ok(resource.meta.description, `${file} needs meta.description`)
    assert.ok(resource.meta.detail, `${file} needs meta.detail`)
    assert.ok(exists(resource.meta.detail), `${resource.meta.detail} must exist`)
  }
})

test('icon is a self-contained SVG', async () => {
  assert.ok(exists('icon.svg'))
  const svg = await read('icon.svg')
  assert.match(svg, /^<svg[\s\S]*<\/svg>\s*$/)
  assert.match(svg, /viewBox="0 0 24 24"/)
  assert.doesNotMatch(svg, /<script/i, 'an icon must not carry script')
})

test('published files cover every runtime resource', () => {
  const files = new Set(manifest.files)
  for (const entry of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale', 'detail']) {
    assert.ok(files.has(entry), `files must include ${entry}`)
  }
})
