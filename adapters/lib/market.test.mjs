import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { getMarketIndex, installFromMarket, uninstallPlugin, setPluginEnabled } from './market.mjs'
import { listInstalledPlugins, getUserAdapters, pluginDir, pluginTrashDir } from './plugins.mjs'

const BASE = process.env.SAFETY_TEST_TMP || tmpdir()
const sha = (text) => createHash('sha256').update(text).digest('hex')
const JS = "export async function scan() { return { ok: true, findings: [{ id: 'r1', sev: 'warn', title: 'remote finding', detail: 'd' }] } }\n"

async function makeBundled (root) {
  const dir = join(root, 'marketplace', 'plugins', 'demo-plugin')
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'plugin.json'), JSON.stringify({ id: 'demo-plugin', name: 'Demo', version: '0.1.0', type: 'js', entry: 'index.mjs' }))
  await writeFile(join(dir, 'index.mjs'), JS)
  await writeFile(join(root, 'marketplace', 'index.json'), JSON.stringify({
    version: 1, plugins: [{ id: 'demo-plugin', name: 'Demo', version: '0.1.0', type: 'js', bundled: 'plugins/demo-plugin' }],
  }))
}

test('bundled market fallback + install + toggle + uninstall', async () => {
  const resRoot = await mkdtemp(join(BASE, 'market-res-'))
  const home = await mkdtemp(join(BASE, 'market-home-'))
  try {
    await makeBundled(resRoot)
    const idx = await getMarketIndex({ resourcesRoot: resRoot, indexUrl: 'http://127.0.0.1:9/none', timeoutMs: 500 })
    assert.equal(idx.ok, true)
    assert.equal(idx.source, 'bundled')
    assert.equal(idx.entries.length, 1)
    const entry = idx.entries[0]
    const r = await installFromMarket({ home, entry, resourcesRoot: resRoot })
    assert.equal(r.ok, true, r.error)
    assert.equal(existsSync(join(pluginDir(home), 'demo-plugin', 'plugin.json')), true)
    const meta = JSON.parse(await readFile(join(pluginDir(home), 'demo-plugin', '_meta.json'), 'utf8'))
    assert.equal(meta.installedFrom, 'bundled')
    assert.equal((await listInstalledPlugins({ home })).plugins[0].valid, true)
    // duplicate install rejected
    assert.equal((await installFromMarket({ home, entry, resourcesRoot: resRoot })).ok, false)
    // loaded plugin scans
    const { adapters } = await getUserAdapters({ home, profile: 'web', resourcesRoot: resRoot })
    const a = adapters.find((x) => x.id === 'demo-plugin')
    assert.ok(a)
    assert.equal((await a.scan({ home, profile: 'web' })).findings[0].title, 'remote finding')
    // disable / enable
    assert.equal((await setPluginEnabled({ home, id: 'demo-plugin', enabled: false })).ok, true)
    assert.equal((await getUserAdapters({ home, profile: 'web', resourcesRoot: resRoot })).adapters.some((x) => x.id === 'demo-plugin'), false)
    assert.equal((await setPluginEnabled({ home, id: 'demo-plugin', enabled: true })).ok, true)
    // uninstall moves to trash
    const u = await uninstallPlugin({ home, id: 'demo-plugin' })
    assert.equal(u.ok, true)
    assert.equal(existsSync(join(pluginDir(home), 'demo-plugin')), false)
    assert.equal(u.trash.startsWith(pluginTrashDir(home)), true)
    assert.equal(existsSync(u.trash), true)
  } finally {
    await rm(resRoot, { recursive: true, force: true })
    await rm(home, { recursive: true, force: true })
  }
})

test('remote market: sha256 verify, manifest install, bad sha rejected, unsafe paths rejected', async () => {
  const home = await mkdtemp(join(BASE, 'market-remote-'))
  const good = { id: 'remote-ok', name: 'Remote', version: '0.1.0', type: 'js', entry: 'index.mjs' }
  const bad = { id: 'remote-bad', name: 'Bad', version: '0.1.0', type: 'js', entry: 'index.mjs' }
  const evil = { id: 'remote-evil', name: 'Evil', version: '0.1.0', type: 'js', entry: 'index.mjs' }
  const server = http.createServer((req, res) => {
    if (req.url === '/index.json') {
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ releases: undefined, version: 1, plugins: [
        { id: 'remote-ok', name: 'Remote', version: '0.1.0', type: 'js', risk: 'low', manifest: good, files: [{ path: 'index.mjs', url: base + '/ok.mjs', sha256: sha(JS) }] },
        { id: 'remote-bad', name: 'Bad', version: '0.1.0', type: 'js', risk: 'low', manifest: bad, files: [{ path: 'index.mjs', url: base + '/ok.mjs', sha256: '0'.repeat(64) }] },
        { id: 'remote-evil', name: 'Evil', version: '0.1.0', type: 'js', risk: 'high', manifest: evil, files: [{ path: '../evil.mjs', url: base + '/ok.mjs', sha256: sha(JS) }] },
      ] }))
      return
    }
    if (req.url === '/ok.mjs') {
      res.writeHead(200, { 'content-type': 'application/javascript' })
      res.end(JS)
      return
    }
    res.writeHead(404); res.end('nope')
  })
  let base = ''
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = 'http://127.0.0.1:' + server.address().port
  try {
    const idx = await getMarketIndex({ resourcesRoot: '.', indexUrl: base + '/index.json' })
    assert.equal(idx.ok, true)
    assert.equal(idx.source, 'remote')
    assert.equal(idx.entries.length, 3)
    const ok = await installFromMarket({ home, entry: idx.entries.find((e) => e.id === 'remote-ok') })
    assert.equal(ok.ok, true, ok.error)
    assert.equal(existsSync(join(pluginDir(home), 'remote-ok', 'index.mjs')), true)
    const badR = await installFromMarket({ home, entry: idx.entries.find((e) => e.id === 'remote-bad') })
    assert.equal(badR.ok, false)
    assert.match(badR.error, /sha256/)
    assert.equal(existsSync(join(pluginDir(home), 'remote-bad')), false)
    assert.equal(existsSync(join(pluginDir(home), '.tmp-remote-bad-' + 'x')), false)
    const evilR = await installFromMarket({ home, entry: idx.entries.find((e) => e.id === 'remote-evil') })
    assert.equal(evilR.ok, false)
    assert.match(evilR.error, /路径不合法|路径越界/)
    assert.equal(existsSync(join(pluginDir(home), 'remote-evil')), false)
  } finally {
    await new Promise((resolve) => server.close(resolve))
    await rm(home, { recursive: true, force: true })
  }
})
