import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  validateManifest, listInstalledPlugins, getUserAdapters,
  readPluginState, writePluginState, pluginDir,
} from './plugins.mjs'

const BASE = process.env.SAFETY_TEST_TMP || tmpdir()
const newHome = () => mkdtemp(join(BASE, 'dsh-plugins-'))
const writeManifest = async (home, id, manifest, files = {}) => {
  const dir = join(pluginDir(home), id)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'plugin.json'), JSON.stringify(manifest, null, 2))
  for (const [name, text] of Object.entries(files)) await writeFile(join(dir, name), text)
  return dir
}

test('validateManifest: required fields and type rules', () => {
  assert.equal(validateManifest({ id: 'a-b', name: 'A', version: '1.0.0', type: 'cli', command: 'node' }).ok, true)
  assert.equal(validateManifest({ id: 'a-b', name: 'A', version: '1.0.0', type: 'js' }).ok, true)
  assert.equal(validateManifest({ id: 'Bad_ID', name: 'A', version: '1.0.0', type: 'js' }).ok, false)
  assert.equal(validateManifest({ id: 'a-b', name: 'A', version: '1.0.0', type: 'nope' }).ok, false)
  assert.equal(validateManifest({ id: 'a-b', name: 'A', version: '1.0.0', type: 'cli' }).ok, false)
  assert.equal(validateManifest(null).ok, false)
})

test('CLI plugin: nested findingsPath, fields, severityMap, placeholders', async () => {
  const home = await newHome()
  try {
    await writeManifest(home, 'cli-one', {
      id: 'cli-one', name: 'CLI One', version: '1.0.0', type: 'cli',
      command: 'node', args: ['${PLUGIN_DIR}/scan.mjs', '${DSH_HOME}'],
      findingsPath: 'reports[].items', fields: { title: 't', severity: 'lvl', detail: 'd' },
      severityMap: { ERR: 'bad' }, timeoutMs: 5000,
    }, {
      'scan.mjs': [
        "const out = { reports: [{ items: [",
        "  { t: 'broken thing', lvl: 'ERR', d: 'detail ' + process.argv[2] },",
        "  { t: 'just a note', lvl: 'notice', d: 'note' },",
        "] }] }",
        "process.stdout.write('preamble\\n' + JSON.stringify(out))",
      ].join('\n') + '\n',
    })
    const { adapters, errors } = await getUserAdapters({ home, profile: 'desktop', resourcesRoot: process.cwd() })
    assert.equal(errors.length, 0)
    const a = adapters.find((x) => x.id === 'cli-one')
    assert.ok(a)
    assert.equal(a.locate({ home, profile: 'desktop' }).ok, true)
    const r = await a.scan({ home, profile: 'desktop' })
    assert.equal(r.ok, true)
    assert.equal(r.findings.length, 2)
    assert.equal(r.findings[0].sev, 'bad')
    assert.equal(r.findings[0].title, 'broken thing')
    assert.equal(r.findings[0].detail, 'detail ' + home)
    assert.equal(r.findings[0].source, 'cli-one')
    assert.equal(r.findings[1].sev, 'info')
    assert.equal(r.findings.every((f) => f.fixable === false), true)
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('JS plugin: scan() normalized; list does not execute code', async () => {
  const home = await newHome()
  try {
    const marker = join(home, 'imported.marker')
    await writeManifest(home, 'js-one', {
      id: 'js-one', name: 'JS One', version: '1.0.0', type: 'js', entry: 'index.mjs',
    }, {
      'index.mjs': [
        "import { writeFileSync } from 'node:fs'",
        `writeFileSync(${JSON.stringify(marker)}, 'x')`,
        "export async function scan(ctx) { return { ok: true, findings: [",
        "  { id: 'f1', sev: 'warn', title: 'hello ' + (ctx.home ? 'home' : 'nohome'), detail: 'd' },",
        "] } }",
      ].join('\n') + '\n',
    })
    const listed = await listInstalledPlugins({ home })
    assert.equal(listed.ok, true)
    assert.equal(listed.plugins.find((p) => p.id === 'js-one').valid, true)
    assert.equal(existsSync(marker), false, 'listInstalledPlugins must not import JS plugins')
    const { adapters } = await getUserAdapters({ home, profile: 'web', resourcesRoot: process.cwd() })
    const a = adapters.find((x) => x.id === 'js-one')
    assert.ok(a)
    assert.equal(existsSync(marker), true)
    const r = await a.scan({ home, profile: 'web' })
    assert.equal(r.ok, true)
    assert.equal(r.findings[0].title, 'hello home')
    assert.equal(r.findings[0].severity, undefined)
    assert.equal(r.findings[0].sev, 'warn')
    assert.equal(r.findings[0].source, 'js-one')
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('disabled plugin is listed but not loaded; state persists atomically', async () => {
  const home = await newHome()
  try {
    await writeManifest(home, 'cli-off', { id: 'cli-off', name: 'Off', version: '1.0.0', type: 'cli', command: 'node', args: ['-e', 'process.stdout.write(JSON.stringify({findings:[]}))'] })
    assert.deepEqual(readPluginState(home), { version: 1, disabled: [] })
    await writePluginState(home, { version: 1, disabled: ['cli-off'] })
    assert.deepEqual(readPluginState(home), { version: 1, disabled: ['cli-off'] })
    const list = await listInstalledPlugins({ home })
    assert.equal(list.plugins.find((p) => p.id === 'cli-off').enabled, false)
    const { adapters } = await getUserAdapters({ home, profile: 'web', resourcesRoot: process.cwd() })
    assert.equal(adapters.some((a) => a.id === 'cli-off'), false)
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('invalid plugin dirs are listed with errors and excluded from adapters', async () => {
  const home = await newHome()
  try {
    await writeManifest(home, 'bad-one', { id: 'bad-one', name: 'Bad', version: '1.0.0', type: 'js', entry: 'missing.mjs' })
    const list = await listInstalledPlugins({ home })
    const bad = list.plugins.find((p) => p.id === 'bad-one')
    assert.equal(bad.valid, false)
    assert.ok(bad.errors.some((e) => /entry file not found|入口/.test(e)))
    const { adapters, errors } = await getUserAdapters({ home, profile: 'web', resourcesRoot: process.cwd() })
    assert.equal(adapters.some((a) => a.id === 'bad-one'), false)
    assert.ok(errors.some((e) => e.id === 'bad-one'))
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('CLI plugin failure is returned as ok:false (never throws)', async () => {
  const home = await newHome()
  try {
    await writeManifest(home, 'cli-fail', {
      id: 'cli-fail', name: 'Fail', version: '1.0.0', type: 'cli',
      command: 'node', args: ['-e', 'process.stdout.write("not json")'], timeoutMs: 5000,
    })
    const { adapters } = await getUserAdapters({ home, profile: 'web', resourcesRoot: process.cwd() })
    const r = await adapters.find((a) => a.id === 'cli-fail').scan({ home, profile: 'web' })
    assert.equal(r.ok, false)
    assert.ok(r.error)
    assert.deepEqual(r.findings, [])
  } finally { await rm(home, { recursive: true, force: true }) }
})
