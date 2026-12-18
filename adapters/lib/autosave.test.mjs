import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm, stat, utimes, symlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DEFAULT_SETTINGS, loadSettings, saveSettings, settingsPath, normalizeSettings } from './settings.mjs'
import {
  runAutosave, listWorkspaces, listSnapshots, getAutosaveStatus, createScheduler, EXCLUDED_DIRS,
} from './autosave.mjs'

const TMP_BASE = '/mnt/mydisk/safety-tmp'
const BASE_NOW = new Date(2026, 11, 18, 20, 15, 0)
const later = (seconds) => new Date(BASE_NOW.getTime() + seconds * 1000)

function settingsWith (autosave = {}) {
  return {
    updates: { ...DEFAULT_SETTINGS.updates },
    autosave: { ...DEFAULT_SETTINGS.autosave, ...autosave },
  }
}

async function makeTemp (t) {
  await mkdir(TMP_BASE, { recursive: true })
  const dir = await mkdtemp(join(TMP_BASE, 'autosave-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

async function writeTree (root, files) {
  for (const [rel, content] of Object.entries(files)) {
    const target = join(root, ...rel.split('/'))
    if (content === null) {
      await mkdir(target, { recursive: true })
      continue
    }
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, content)
  }
}

/** 最小假 home：storages/workspace.json + profiles/desktop + 一个工作区。 */
async function makeHomeWithFiles (t, files) {
  const tmp = await makeTemp(t)
  const home = join(tmp, 'home')
  const workspace = join(tmp, 'workspace')
  await mkdir(join(home, 'storages'), { recursive: true })
  await mkdir(join(home, 'profiles', 'desktop'), { recursive: true })
  await mkdir(workspace, { recursive: true })
  await writeTree(workspace, files)
  await writeFile(join(home, 'storages', 'workspace.json'), JSON.stringify({
    tables: { workspaces: { ws1: { path: workspace, title: 'Test Workspace' } } },
  }, null, 2))
  await writeFile(join(home, 'profiles', 'desktop', 'package.json'), '{"name":"profile-desktop"}\n')
  await writeFile(join(home, 'profiles', 'desktop', 'cordis.yml'), 'name: desktop\n')
  return { tmp, home, workspace }
}

function makeFixture (t) {
  return makeHomeWithFiles(t, {
    'src/a.txt': 'hello world',
    'src/nested/b.txt': 'nested content',
    'README.md': 'readme',
    'node_modules/pkg/index.js': 'ignored module',
    '.git/config': 'ignored git',
    'dist/bundle.js': 'ignored dist',
    'empty-dir': null,
  })
}

const opts = (home, extra = {}) => ({
  home,
  profile: 'desktop',
  version: '0.5.0-beta.1',
  now: BASE_NOW,
  settings: settingsWith({ enabled: true }),
  ...extra,
})

/* ── settings ─────────────────────────────────────────────── */

test('settings: defaults, save/load merge, atomic write, invalid JSON fallback', async (t) => {
  const home = join(await makeTemp(t), 'home')
  assert.deepEqual(loadSettings(home), DEFAULT_SETTINGS)
  assert.equal(settingsPath(home), join(home, 'safety', 'config.json'))

  const saved = saveSettings(home, { autosave: { enabled: true, intervalMinutes: 5, keep: 2 } })
  assert.equal(saved.autosave.enabled, true)
  assert.equal(saved.autosave.intervalMinutes, 5)
  assert.equal(saved.autosave.keep, 2)
  assert.equal(saved.autosave.maxFiles, DEFAULT_SETTINGS.autosave.maxFiles)
  assert.deepEqual(saved.updates, DEFAULT_SETTINGS.updates)
  assert.deepEqual(loadSettings(home), saved)
  assert.deepEqual(JSON.parse(await readFile(settingsPath(home), 'utf8')), saved)

  // 只改 updates 不动 autosave
  const again = saveSettings(home, { updates: { allowPrerelease: true } })
  assert.equal(again.updates.allowPrerelease, true)
  assert.equal(again.autosave.enabled, true)
  assert.equal(again.autosave.intervalMinutes, 5)

  // 数字夹范围、非法布尔回落
  const clamped = saveSettings(home, {
    autosave: { intervalMinutes: 0, keep: 999, maxFileBytes: -5, maxBytesPerSnapshot: 'nope', enabled: 'yes' },
  })
  assert.equal(clamped.autosave.intervalMinutes, 1)
  assert.equal(clamped.autosave.keep, 50)
  assert.equal(clamped.autosave.maxFileBytes, 1)
  assert.equal(clamped.autosave.maxBytesPerSnapshot, DEFAULT_SETTINGS.autosave.maxBytesPerSnapshot)
  assert.equal(clamped.autosave.enabled, false)
  assert.deepEqual(normalizeSettings({ autosave: { intervalMinutes: 1441 } }).autosave.intervalMinutes, 1440)

  // 坏 JSON：读回默认值，之后仍可保存
  await writeFile(settingsPath(home), '{ this is not json')
  assert.deepEqual(loadSettings(home), DEFAULT_SETTINGS)
  assert.equal(saveSettings(home, { autosave: { keep: 4 } }).autosave.keep, 4)

  // 不留下临时文件
  const entries = await readdir(join(home, 'safety'))
  assert.deepEqual(entries.filter((name) => name.includes('.tmp-')), [])
})

/* ── listWorkspaces ───────────────────────────────────────── */

test('listWorkspaces: parses tables.workspaces, skips relative paths, reports existence', async (t) => {
  const { tmp, home, workspace } = await makeFixture(t)
  const workspaceFile = join(home, 'storages', 'workspace.json')
  await writeFile(workspaceFile, JSON.stringify({
    tables: {
      workspaces: {
        ws1: { path: workspace, title: 'Main' },
        ws2: { path: 'relative/path', title: 'Relative' },
        ws3: { path: join(tmp, 'does-not-exist'), title: 'Gone' },
        ws4: { title: 'No path' },
        ws5: { path: workspace, title: '' },
      },
    },
  }))
  const list = listWorkspaces(home)
  assert.deepEqual(list.map((w) => w.id), ['ws1', 'ws3', 'ws5'])
  const ws1 = list.find((w) => w.id === 'ws1')
  assert.equal(ws1.path, workspace)
  assert.equal(ws1.title, 'Main')
  assert.equal(ws1.exists, true)
  assert.equal(list.find((w) => w.id === 'ws3').exists, false)
  assert.equal(list.find((w) => w.id === 'ws5').title, 'workspace')
  assert.deepEqual(listWorkspaces(join(tmp, 'no-home')), [])
})

/* ── 手动快照 ─────────────────────────────────────────────── */

test('manual snapshot: files, excludes, config bundle, meta; works while disabled', async (t) => {
  const { tmp, home, workspace } = await makeFixture(t)
  // 符号链接必须跳过
  await writeFile(join(tmp, 'outside.txt'), 'outside')
  await symlink(join(tmp, 'outside.txt'), join(workspace, 'src', 'link.txt'))

  const r = await runAutosave(opts(home, { settings: settingsWith({ enabled: false }) }))
  assert.equal(r.ok, true, r.error)
  assert.equal(r.id, '20261218-201500')
  assert.equal(r.dir, join(home, 'safety', 'autosave', '20261218-201500'))
  assert.equal(r.reason, 'manual')
  assert.equal(r.files, 3)
  assert.equal(r.bytesTotal, 31)
  assert.equal(r.bytesLinked, 0)
  assert.equal(r.bytesCopied, 31)
  assert.equal(r.partial, false)
  assert.equal(r.kept, 1)
  assert.equal(r.pruned, 0)
  assert.ok(existsSync(r.dir))

  const meta = JSON.parse(await readFile(join(r.dir, 'meta.json'), 'utf8'))
  assert.equal(meta.id, r.id)
  assert.equal(meta.at, BASE_NOW.toISOString())
  assert.equal(meta.reason, 'manual')
  assert.equal(meta.version, '0.5.0-beta.1')
  assert.equal(meta.profile, 'desktop')
  assert.equal(meta.home, home)
  assert.deepEqual(meta.workspaces, listWorkspaces(home))
  assert.deepEqual(Object.keys(meta.files).sort(), [
    'ws1:README.md', 'ws1:src/a.txt', 'ws1:src/nested/b.txt',
  ])
  assert.deepEqual(meta.files['ws1:src/a.txt'], { size: 11, mtimeMs: (await stat(join(workspace, 'src', 'a.txt'))).mtimeMs })
  assert.equal(meta.stats.files, 3)
  assert.equal(meta.stats.bytesTotal, 31)
  assert.equal(meta.stats.bytesLinked, 0)
  assert.equal(meta.stats.bytesCopied, 31)
  assert.equal(meta.stats.filesSkipped, 0)
  assert.equal(meta.stats.bytesSkipped, 0)
  assert.equal(meta.stats.partial, false)
  for (const name of ['node_modules', '.git', 'dist']) assert.ok(meta.stats.excludes.includes(name))
  assert.deepEqual(meta.stats.excludes, EXCLUDED_DIRS)
  assert.deepEqual(meta.config, { workspaceJson: true, profileFiles: ['package.json', 'cordis.yml'] })

  // 工作区文件真的复制过来了，排除目录 / 符号链接 / 空目录没有
  assert.equal(await readFile(join(r.dir, 'workspaces', 'ws1', 'src', 'a.txt'), 'utf8'), 'hello world')
  assert.equal(await readFile(join(r.dir, 'workspaces', 'ws1', 'src', 'nested', 'b.txt'), 'utf8'), 'nested content')
  assert.equal(await readFile(join(r.dir, 'workspaces', 'ws1', 'README.md'), 'utf8'), 'readme')
  for (const bad of ['node_modules', '.git', 'dist', 'empty-dir', 'src/link.txt']) {
    assert.equal(existsSync(join(r.dir, 'workspaces', 'ws1', bad)), false, bad + ' 不应该进快照')
  }

  // 配置原样复制（含 profile 文件列表）
  assert.equal(await readFile(join(r.dir, 'config', 'workspace.json'), 'utf8'),
    await readFile(join(home, 'storages', 'workspace.json'), 'utf8'))
  assert.equal(await readFile(join(r.dir, 'config', 'profile', 'package.json'), 'utf8'),
    '{"name":"profile-desktop"}\n')
  assert.equal(await readFile(join(r.dir, 'config', 'profile', 'cordis.yml'), 'utf8'), 'name: desktop\n')
  assert.equal(existsSync(join(r.dir, 'config', 'profile', 'cordis.patch.yml')), false)

  // 没有 .partial 残留
  const rootEntries = await readdir(join(home, 'safety', 'autosave'))
  assert.deepEqual(rootEntries, [r.id])

  // listSnapshots / getAutosaveStatus
  const snaps = listSnapshots(home)
  assert.equal(snaps.length, 1)
  assert.deepEqual(snaps[0], {
    id: r.id, at: BASE_NOW.toISOString(), reason: 'manual', files: 3, bytesTotal: 31, partial: false, version: '0.5.0-beta.1',
  })
  const status = getAutosaveStatus({ home, settings: settingsWith({ enabled: false, keep: 7 }) })
  assert.equal(status.enabled, false)
  assert.equal(status.intervalMinutes, 10)
  assert.equal(status.keep, 7)
  assert.equal(status.count, 1)
  assert.equal(status.last.id, r.id)
  assert.equal(getAutosaveStatus({ home: join(tmp, 'empty-home') }).last, null)
})

test('includeWorkspaceFiles=false: only config, no workspace files', async (t) => {
  const { home } = await makeFixture(t)
  const r = await runAutosave(opts(home, { settings: settingsWith({ includeWorkspaceFiles: false }) }))
  assert.equal(r.ok, true, r.error)
  assert.equal(r.files, 0)
  assert.equal(r.bytesTotal, 0)
  const meta = JSON.parse(await readFile(join(r.dir, 'meta.json'), 'utf8'))
  assert.deepEqual(meta.files, {})
  assert.equal(existsSync(join(r.dir, 'workspaces')), false)
  assert.equal(existsSync(join(r.dir, 'config', 'workspace.json')), true)
})

/* ── 增量硬链接 ───────────────────────────────────────────── */

test('incremental: unchanged files hardlinked (same inode), changed file copied', async (t) => {
  const { home, workspace } = await makeFixture(t)
  const settings = settingsWith({ enabled: true, keep: 5 })

  const r1 = await runAutosave(opts(home, { settings }))
  assert.equal(r1.ok, true, r1.error)
  const r2 = await runAutosave(opts(home, { settings, now: later(60) }))
  assert.equal(r2.ok, true, r2.error)
  assert.equal(r2.id, '20261218-201600')
  assert.equal(r2.files, 3)
  assert.equal(r2.bytesTotal, 31)
  assert.equal(r2.bytesLinked, 31)
  assert.equal(r2.bytesCopied, 0)
  assert.equal(r2.partial, false)

  const aRel = ['workspaces', 'ws1', 'src', 'a.txt']
  const bRel = ['workspaces', 'ws1', 'src', 'nested', 'b.txt']
  assert.equal((await stat(join(r1.dir, ...aRel))).ino, (await stat(join(r2.dir, ...aRel))).ino)
  assert.equal((await stat(join(r1.dir, ...bRel))).ino, (await stat(join(r2.dir, ...bRel))).ino)

  // 改一个文件（内容长度也变），顺带固定 mtime
  const newContent = 'changed content!!'
  const bSource = join(workspace, 'src', 'nested', 'b.txt')
  await writeFile(bSource, newContent)
  const newMtime = later(90)
  await utimes(bSource, newMtime, newMtime)

  const r3 = await runAutosave(opts(home, { settings, now: later(120) }))
  assert.equal(r3.ok, true, r3.error)
  assert.equal(r3.files, 3)
  assert.equal(r3.bytesTotal, 31 - 14 + newContent.length)
  assert.equal(r3.bytesCopied, newContent.length)
  assert.equal(r3.bytesLinked, 31 - 14)
  assert.equal(r3.partial, false)
  assert.notEqual((await stat(join(r3.dir, ...bRel))).ino, (await stat(join(r2.dir, ...bRel))).ino)
  assert.equal((await stat(join(r3.dir, ...aRel))).ino, (await stat(join(r2.dir, ...aRel))).ino)
  assert.equal(await readFile(join(r3.dir, ...bRel), 'utf8'), newContent)
  const meta3 = JSON.parse(await readFile(join(r3.dir, 'meta.json'), 'utf8'))
  assert.equal(meta3.files['ws1:src/nested/b.txt'].size, newContent.length)
  assert.equal(meta3.files['ws1:src/nested/b.txt'].mtimeMs, newMtime.getTime())
  assert.equal(meta3.stats.bytesCopied, newContent.length)
  assert.equal(meta3.stats.bytesLinked, 31 - 14)
})

test('incremental fallback: missing previous file (link ENOENT) is copied', async (t) => {
  const { home } = await makeFixture(t)
  const settings = settingsWith({ enabled: true, keep: 5 })
  const r1 = await runAutosave(opts(home, { settings }))
  await rm(join(r1.dir, 'workspaces', 'ws1', 'README.md'))
  const r2 = await runAutosave(opts(home, { settings, now: later(60) }))
  assert.equal(r2.ok, true, r2.error)
  assert.equal(r2.bytesCopied, 6) // README.md，链接失败回退复制
  assert.equal(r2.bytesLinked, 31 - 6)
  assert.equal(await readFile(join(r2.dir, 'workspaces', 'ws1', 'README.md'), 'utf8'), 'readme')
})

/* ── 上限 / 部分快照 ─────────────────────────────────────── */

test('maxBytesPerSnapshot: stops at cap, marks partial', async (t) => {
  const { home } = await makeHomeWithFiles(t, { 'a.txt': '123456', 'b.txt': '123456', 'c.txt': '123456' })
  const r = await runAutosave(opts(home, { settings: settingsWith({ maxBytesPerSnapshot: 12, maxFileBytes: 100 }) }))
  assert.equal(r.ok, true, r.error)
  assert.equal(r.files, 2)
  assert.equal(r.bytesCopied, 12)
  assert.equal(r.partial, true)
  const meta = JSON.parse(await readFile(join(r.dir, 'meta.json'), 'utf8'))
  assert.equal(meta.stats.partial, true)
  assert.deepEqual(Object.keys(meta.files).sort(), ['ws1:a.txt', 'ws1:b.txt'])
  assert.equal(existsSync(join(r.dir, 'workspaces', 'ws1', 'c.txt')), false)
})

test('maxFiles: caps file count, marks partial', async (t) => {
  const { home } = await makeHomeWithFiles(t, { 'a.txt': '123456', 'b.txt': '123456', 'c.txt': '123456' })
  const r = await runAutosave(opts(home, { settings: settingsWith({ maxFiles: 1 }) }))
  assert.equal(r.ok, true, r.error)
  assert.equal(r.files, 1)
  assert.equal(r.partial, true)
  assert.equal(existsSync(join(r.dir, 'workspaces', 'ws1', 'a.txt')), true)
  assert.equal(existsSync(join(r.dir, 'workspaces', 'ws1', 'b.txt')), false)
})

test('maxFileBytes: oversized file skipped and counted, not partial', async (t) => {
  const { home } = await makeHomeWithFiles(t, { 'small.txt': 'tiny', 'large.bin': Buffer.alloc(100, 120) })
  const r = await runAutosave(opts(home, { settings: settingsWith({ maxFileBytes: 10 }) }))
  assert.equal(r.ok, true, r.error)
  assert.equal(r.files, 1)
  assert.equal(r.partial, false)
  const meta = JSON.parse(await readFile(join(r.dir, 'meta.json'), 'utf8'))
  assert.equal(meta.stats.filesSkipped, 1)
  assert.equal(meta.stats.bytesSkipped, 100)
  assert.equal(existsSync(join(r.dir, 'workspaces', 'ws1', 'large.bin')), false)
  assert.equal(await readFile(join(r.dir, 'workspaces', 'ws1', 'small.txt'), 'utf8'), 'tiny')
})

/* ── 保留策略 ─────────────────────────────────────────────── */

test('retention: keep=2 prunes older snapshots, never touches non-snapshot entries', async (t) => {
  const { home } = await makeFixture(t)
  const root = join(home, 'safety', 'autosave')
  await mkdir(root, { recursive: true })
  await writeFile(join(root, 'keep-me.txt'), 'unrelated')
  await mkdir(join(root, 'not-a-snapshot'), { recursive: true })
  await writeFile(join(root, 'not-a-snapshot', 'meta.json'), '{}')
  await mkdir(join(root, '20260101-000000'), { recursive: true }) // 名字像快照但没有 meta.json
  const settings = settingsWith({ enabled: true, keep: 2 })

  const r1 = await runAutosave(opts(home, { settings }))
  const r2 = await runAutosave(opts(home, { settings, now: later(60) }))
  assert.equal(r2.kept, 2)
  assert.equal(r2.pruned, 0)
  const r3 = await runAutosave(opts(home, { settings, now: later(120) }))
  assert.equal(r3.kept, 2)
  assert.equal(r3.pruned, 1)
  assert.deepEqual(r3.prunedIds, [r1.id])
  assert.equal(existsSync(r1.dir), false)
  assert.equal(existsSync(r2.dir), true)
  assert.equal(existsSync(r3.dir), true)

  assert.equal(existsSync(join(root, 'keep-me.txt')), true)
  assert.equal(existsSync(join(root, 'not-a-snapshot', 'meta.json')), true)
  assert.equal(existsSync(join(root, '20260101-000000')), true)
  assert.deepEqual(listSnapshots(home).map((s) => s.id), ['20261218-201700', '20261218-201600'])
})

test('snapshot id collision: same timestamp gets -1 suffix', async (t) => {
  const { home } = await makeFixture(t)
  const settings = settingsWith({ enabled: true, keep: 5 })
  const r1 = await runAutosave(opts(home, { settings }))
  const r2 = await runAutosave(opts(home, { settings }))
  assert.equal(r1.id, '20261218-201500')
  assert.equal(r2.id, '20261218-201500-1')
  assert.equal(r1.id !== r2.id, true)
  assert.equal(JSON.parse(await readFile(join(r2.dir, 'meta.json'), 'utf8')).id, r2.id)
})

/* ── 禁用 / 磁盘保护 ─────────────────────────────────────── */

test('disabled: auto run is skipped without touching disk, manual still runs', async (t) => {
  const { home } = await makeFixture(t)
  const settings = settingsWith({ enabled: false })
  const skipped = await runAutosave(opts(home, { settings, reason: 'auto' }))
  assert.deepEqual(skipped, { ok: false, skipped: true, reason: 'disabled' })
  assert.equal(existsSync(join(home, 'safety', 'autosave')), false)

  const manual = await runAutosave(opts(home, { settings, reason: 'manual' }))
  assert.equal(manual.ok, true, manual.error)
})

test('disk guard: low free space refuses, leaves no snapshot/partial dir', async (t) => {
  const { home } = await makeFixture(t)
  const r = await runAutosave(opts(home, {
    deps: { statfs: async () => ({ bavail: 1, bsize: 1 }) },
  }))
  assert.equal(r.ok, false)
  assert.match(r.error, /磁盘剩余空间不足/)
  const root = join(home, 'safety', 'autosave')
  assert.equal(existsSync(root), true)
  assert.deepEqual(await readdir(root), [])
})

test('disk guard: statfs failure refuses without creating snapshot', async (t) => {
  const { home } = await makeFixture(t)
  const r = await runAutosave(opts(home, {
    deps: { statfs: async () => { throw new Error('no statfs') } },
  }))
  assert.equal(r.ok, false)
  assert.match(r.error, /无法读取磁盘剩余空间/)
  assert.deepEqual(await readdir(join(home, 'safety', 'autosave')), [])
})

/* ── 调度器 ───────────────────────────────────────────────── */

test('scheduler: waits one interval first, runs with reason auto, reschedules, clears on disable', async (t) => {
  const home = await makeTemp(t)
  const timers = []
  const cleared = []
  const runs = []
  let current = settingsWith({ enabled: true, intervalMinutes: 3 })
  const scheduler = createScheduler({
    home,
    getSettings: () => current,
    setTimeoutImpl: (fn, ms) => { const handle = { fn, ms }; timers.push(handle); return handle },
    clearTimeoutImpl: (handle) => { cleared.push(handle) },
    run: async (arg) => { runs.push(arg); return { ok: true, id: 'fake', files: 1 } },
  })

  scheduler.start()
  assert.equal(timers.length, 1)
  assert.equal(timers[0].ms, 3 * 60000) // 先等一个间隔，不立即跑
  assert.equal(runs.length, 0)

  await timers[0].fn()
  assert.equal(runs.length, 1)
  assert.equal(runs[0].reason, 'auto')
  assert.equal(runs[0].home, home)
  assert.equal(runs[0].settings.autosave.intervalMinutes, 3)
  assert.equal(timers.length, 2) // 跑完再排下一次

  current = settingsWith({ enabled: false })
  scheduler.reschedule()
  assert.equal(cleared.includes(timers[1]), true)
  assert.equal(timers.length, 2)

  scheduler.stop()
  assert.equal(cleared.includes(timers[1]), true)
})

test('scheduler: no overlapping runs; run finishing schedules next', async (t) => {
  const home = await makeTemp(t)
  const timers = []
  const runs = []
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const scheduler = createScheduler({
    home,
    getSettings: () => settingsWith({ enabled: true, intervalMinutes: 1 }),
    setTimeoutImpl: (fn, ms) => { timers.push({ fn, ms }); return timers.length },
    clearTimeoutImpl: () => {},
    run: async (arg) => { runs.push(arg); await gate; return { ok: true, files: 0 } },
  })

  scheduler.start()
  assert.equal(timers.length, 1)
  const pending = timers[0].fn()
  scheduler.reschedule() // 跑的过程中重排：不能立刻再多一个定时器
  assert.equal(timers.length, 1)
  release()
  await pending
  assert.equal(runs.length, 1)
  assert.equal(timers.length, 2)
  scheduler.stop()
})

test('scheduler: async getSettings is supported', async (t) => {
  const home = await makeTemp(t)
  const timers = []
  const scheduler = createScheduler({
    home,
    getSettings: async () => settingsWith({ enabled: true, intervalMinutes: 2 }),
    setTimeoutImpl: (fn, ms) => { timers.push({ fn, ms }); return timers.length },
    clearTimeoutImpl: () => {},
    run: async () => ({ ok: true, files: 0 }),
  })
  scheduler.start()
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(timers.length, 1)
  assert.equal(timers[0].ms, 2 * 60000)
  scheduler.stop()
})

test('scheduler: disabled settings schedule nothing; reschedule before start is a no-op', async (t) => {
  const home = await makeTemp(t)
  const timers = []
  const scheduler = createScheduler({
    home,
    getSettings: () => settingsWith({ enabled: false }),
    setTimeoutImpl: (fn, ms) => { timers.push({ fn, ms }); return timers.length },
    clearTimeoutImpl: () => {},
    run: async () => ({ ok: true, files: 0 }),
  })
  scheduler.reschedule()
  assert.equal(timers.length, 0)
  scheduler.start()
  assert.equal(timers.length, 0)
  scheduler.stop()
})
