#!/usr/bin/env node
/**
 * 安全中心 live 服务（只读为主，写操作要显式 confirm=1）。
 *
 *   node adapters/server.mjs --home ~/.dsh --profile desktop --port 8766
 *   浏览器打开 http://127.0.0.1:8766/          （AV 预览页；自动侦测 live 数据）
 *
 * 数据来源：
 *   - adapters/providers/* 的只读 CLI → 归一化 findings
 *   - 内置工作区 BOM 检查（零依赖，不要求外部 dsh-guard 可用）
 *   - guard/backups 下的备份清单（只读）
 *
 * 写操作只有两个，都需要 POST + 同源 + confirm：
 *   POST /api/repair/apply?confirm=1          → dsh-rescue repair --apply --yes
 *   POST /api/guard/workspace/fix?confirm=1   → 去掉 workspace.json 开头 BOM（先备份）
 */
import http from 'node:http'
import { createHash } from 'node:crypto'
import { readFileSync, existsSync } from 'node:fs'
import { readFile, readdir, stat, writeFile, mkdir, rename, unlink } from 'node:fs/promises'
import { join, dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'
import { run as rescueRun, repairPlan, locate } from './rescue-guard.mjs'
import { scanAll } from './providers/index.mjs'
import { detectProfile, detectHostInfo, detectDshLauncher } from './lib/runtime.mjs'
import { runProcess, launchDetached } from './lib/cli.mjs'
import { loadSettings, saveSettings } from './lib/settings.mjs'
import { runAutosave, listSnapshots, getAutosaveStatus, createScheduler } from './lib/autosave.mjs'
import * as updater from './lib/updates.mjs'
import { listInstalledPlugins, pluginDir, readPluginState } from './lib/plugins.mjs'
import { getMarketIndex, installFromMarket, uninstallPlugin, setPluginEnabled } from './lib/market.mjs'
import { readUiVersion, writeUiVersion } from './lib/ui-version.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const STATIC = resolve(here, '..', 'preview', 'av')
const STATIC_APPLE = resolve(here, '..', 'preview', 'apple')
const RESOURCES_ROOT = resolve(here, '..')
const VERSION = (() => {
  try { return readFileSync(resolve(here, '..', 'VERSION'), 'utf8').trim() || '0.6.1-beta.1' } catch { return '0.6.1-beta.1' }
})()

const argv = process.argv.slice(2)
const flag = (name, dflt) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : dflt }
const expandHome = (p) => {
  if (typeof p !== 'string') return p
  if (p === '~') return homedir()
  if (p.startsWith('~/') || p.startsWith('~\\')) return join(homedir(), p.slice(2))
  return p
}
const HOME = resolve(expandHome(flag('home', process.env.DSH_HOME || join(homedir(), '.dsh'))))
const PROFILE = flag('profile', process.env.DSH_PROFILE) || detectProfile(HOME)
const rawPort = Number(flag('port', process.env.SAFETY_PORT || 8766))
const PORT = Number.isInteger(rawPort) && rawPort >= 0 && rawPort <= 65535 ? rawPort : 8766

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8',
}

function send (res, status, body, type = 'application/json; charset=utf-8') {
  const text = typeof body === 'string' ? body : JSON.stringify(body)
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' })
  res.end(text)
}

/** 与面板 1.3.2 相同的守卫：回环 + Host 字面量 + 写方法同源。 */
function guard (req, method) {
  const headers = req.headers || {}
  const host = typeof headers.host === 'string' ? headers.host.trim() : ''
  const hostname = host.replace(/:\d+$/, '').replace(/^\[|\]$/g, '').toLowerCase()
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || /^[0-9a-f:]+$/.test(hostname)
  if (host && !(hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || isIp)) return 'Host 不是本地地址'
  const remote = req.socket?.remoteAddress || ''
  if (remote && !(remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1')) return '只接受回环请求'
  if (method !== 'GET' && method !== 'HEAD') {
    const origin = typeof headers.origin === 'string' ? headers.origin : ''
    if (origin) {
      try { if (new URL(origin).host !== host) return '跨站请求被拒绝' } catch { return '跨站请求被拒绝' }
    }
  }
  return ''
}

async function readJsonBody (req, limit = 64 * 1024) {
  return await new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('请求体过大'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) return resolve({})
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        reject(new Error('请求体不是 JSON'))
      }
    })
    req.on('error', (error) => reject(error))
  })
}

/* ── 内置：工作区 BOM（不依赖外部 dsh-guard 二进制） ───────────── */
const WORKSPACE_FILE = join(HOME, 'storages', 'workspace.json')
const IGNORED_FILE = process.env.SAFETY_IGNORED_FILE
  ? resolve(expandHome(process.env.SAFETY_IGNORED_FILE))
  : join(HOME, 'safety', 'ignored.json')

/* ── 自动更新 / 自动保存工作（v0.6.1-beta.1） ───────────── */
/* ── 用户插件 / 插件市场 ─────────────────────────────── */
async function pluginListing () {
  try {
    const r = await listInstalledPlugins({ home: HOME, profile: PROFILE, resourcesRoot: RESOURCES_ROOT })
    return {
      ok: r && r.ok === true,
      dir: pluginDir(HOME),
      state: readPluginState(HOME),
      installed: r && r.ok ? (r.plugins || []) : [],
      error: r && r.ok ? null : ((r && r.error) || '无法读取插件目录'),
    }
  } catch (error) {
    return { ok: false, dir: pluginDir(HOME), state: { version: 1, disabled: [] }, installed: [], error: String(error?.message ?? error).slice(0, 200) }
  }
}

async function marketListing (refresh = false) {
  try {
    const idx = await getMarketIndex({ resourcesRoot: RESOURCES_ROOT, refresh })
    const listing = await pluginListing()
    return { ...idx, installed: listing.installed.map((p) => p.id) }
  } catch (error) {
    return { ok: false, source: 'none', entries: [], updatedAt: null, error: String(error?.message ?? error).slice(0, 200), installed: [] }
  }
}

async function pluginInstall (id) {
  if (typeof id !== 'string' || id === '') return { ok: false, error: '缺少插件 id' }
  const idx = await getMarketIndex({ resourcesRoot: RESOURCES_ROOT })
  if (!idx.ok) return { ok: false, error: idx.error || '无法读取插件市场' }
  const entry = (idx.entries || []).find((e) => e.id === id)
  if (!entry) return { ok: false, error: '市场里找不到插件：' + id }
  const r = await installFromMarket({ home: HOME, entry, resourcesRoot: RESOURCES_ROOT })
  if (r && r.ok) invalidateState()
  return r
}

const UPDATE_DIR = join(HOME, 'safety', 'updates')
const UPDATE_CHECK_FILE = join(UPDATE_DIR, 'check.json')
const UPDATE_DOWNLOADED_FILE = join(UPDATE_DIR, 'downloaded.json')
const UPDATE_FEED_DEFAULT = process.env.SAFETY_UPDATE_FEED || 'https://api.github.com/repos/harm-m422/dsh-safety-center/releases?per_page=20'

async function readJsonFile (file, dflt = null) {
  try { return JSON.parse(await readFile(file, 'utf8')) } catch { return dflt }
}

async function writeJsonFile (file, data) {
  await mkdir(dirname(file), { recursive: true })
  const tmp = file + '.tmp-' + process.pid + '-' + Date.now()
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8')
  await rename(tmp, file)
}

const updateAllowPrerelease = (settings) => settings?.updates?.allowPrerelease === true || /-/.test(VERSION)

async function updateStatus () {
  const settings = await loadSettings(HOME)
  const cache = await readJsonFile(UPDATE_CHECK_FILE, null)
  const result = cache && cache.result ? cache.result : null
  const rollback = cache && cache.rollback ? cache.rollback : null
  let downloaded = await readJsonFile(UPDATE_DOWNLOADED_FILE, null)
  if (downloaded && (!downloaded.path || !existsSync(downloaded.path))) downloaded = null
  return {
    ok: true,
    current: VERSION,
    platform: process.platform,
    arch: process.arch,
    appImage: process.env.APPIMAGE || null,
    packaged: !!process.env.APPIMAGE,
    settings: settings.updates,
    result,
    rollback,
    downloaded,
  }
}

async function runUpdateCheck () {
  const settings = await loadSettings(HOME)
  const result = await updater.checkForUpdate({
    current: VERSION,
    feedUrl: UPDATE_FEED_DEFAULT,
    platform: process.platform,
    arch: process.arch,
    allowPrerelease: updateAllowPrerelease(settings),
  })
  let rollback = null
  try {
    rollback = await updater.checkForRollback({
      current: VERSION,
      feedUrl: UPDATE_FEED_DEFAULT,
      platform: process.platform,
      arch: process.arch,
    })
  } catch (error) {
    rollback = { ok: false, error: String(error?.message ?? error), checkedAt: new Date().toISOString() }
  }
  await writeJsonFile(UPDATE_CHECK_FILE, { result, rollback, at: new Date().toISOString() })
  return result
}

async function runUpdateDownload () {
  let cache = await readJsonFile(UPDATE_CHECK_FILE, null)
  let result = cache && cache.result ? cache.result : null
  if (!result || result.ok !== true) result = await runUpdateCheck()
  if (!result || result.ok !== true) return { ok: false, error: (result && result.error) || '检查更新失败' }
  if (result.hasUpdate !== true || !result.latest) return { ok: false, error: '没有可下载的新版本' }
  if (!result.latest.asset) return { ok: false, error: '当前平台没有可用的安装包' }
  const destDir = join(UPDATE_DIR, result.latest.version)
  const dl = await updater.downloadUpdate({
    asset: result.latest.asset,
    checksumUrl: result.latest.checksumUrl,
    version: result.latest.version,
    destDir,
  })
  if (!dl || dl.ok !== true) return { ok: false, error: (dl && dl.error) || '下载失败' }
  const meta = { version: result.latest.version, name: dl.name, path: dl.path, sha256: dl.sha256, at: new Date().toISOString() }
  await writeJsonFile(UPDATE_DOWNLOADED_FILE, meta)
  const st = await updateStatus()
  return { ...st, downloaded: meta }
}

async function runUpdateInstall () {
  const settings = await loadSettings(HOME)
  const dl = await readJsonFile(UPDATE_DOWNLOADED_FILE, null)
  if (!dl || !dl.path || !existsSync(dl.path)) return { ok: false, error: '还没有下载好的更新包' }
  let autosave = null
  if (settings?.autosave?.enabled) {
    try {
      autosave = await runAutosave({ home: HOME, profile: PROFILE, reason: 'before-update', version: VERSION, settings })
    } catch (error) {
      autosave = { ok: false, error: String(error?.message ?? error) }
    }
  }
  const r = await updater.applyUpdate({
    file: dl.path,
    assetName: dl.name,
    platform: process.platform,
    env: process.env,
    parentPid: process.ppid,
  })
  if (!r || r.ok !== true) return { ok: false, error: (r && r.error) || '安装失败' }
  if (process.platform === 'linux' && process.env.APPIMAGE) {
    // 由 server 的子进程（本进程）通知 Electron 主进程退出；helper 等父进程退出后替换并重启
    setTimeout(() => { try { process.kill(process.ppid, 'SIGTERM') } catch { /* ignore */ } }, 900)
  }
  return { ok: true, scheduled: true, autosave }
}

async function runUpdateRollback () {
  if (process.platform === 'linux' && !process.env.APPIMAGE) {
    return { ok: false, error: '当前不是 AppImage 运行，无法自动回退；请从发布页下载旧版安装包' }
  }
  let cache = await readJsonFile(UPDATE_CHECK_FILE, null)
  let rollback = cache && cache.rollback ? cache.rollback : null
  if (!rollback || rollback.ok !== true || rollback.hasRollback !== true || !rollback.latest) {
    rollback = await updater.checkForRollback({
      current: VERSION,
      feedUrl: UPDATE_FEED_DEFAULT,
      platform: process.platform,
      arch: process.arch,
    })
    await writeJsonFile(UPDATE_CHECK_FILE, { ...(cache || {}), rollback, at: new Date().toISOString() })
  }
  if (!rollback || rollback.ok !== true) {
    return { ok: false, error: (rollback && rollback.error) || '检查可回退版本失败' }
  }
  if (rollback.hasRollback !== true || !rollback.latest) {
    return { ok: false, error: '没有可回退的上一版本' }
  }
  const target = rollback.latest
  if (!target.asset) return { ok: false, error: '当前平台没有可用的旧版安装包' }
  if (!target.checksumUrl) return { ok: false, error: '旧版发布缺少 SHA256SUMS.txt，拒绝安装未校验的安装包' }

  const destDir = join(UPDATE_DIR, 'rollback-' + target.version)
  const dl = await updater.downloadUpdate({
    asset: target.asset,
    checksumUrl: target.checksumUrl,
    version: target.version,
    destDir,
  })
  if (!dl || dl.ok !== true) return { ok: false, error: (dl && dl.error) || '旧版安装包下载失败' }

  const settings = await loadSettings(HOME)
  let autosave = null
  if (settings?.autosave?.enabled) {
    try {
      autosave = await runAutosave({ home: HOME, profile: PROFILE, reason: 'before-rollback', version: VERSION, settings })
    } catch (error) {
      autosave = { ok: false, error: String(error?.message ?? error) }
    }
  }
  const r = await updater.applyUpdate({
    file: dl.path,
    assetName: dl.name,
    platform: process.platform,
    env: process.env,
    parentPid: process.ppid,
  })
  if (!r || r.ok !== true) return { ok: false, error: (r && r.error) || '回退失败' }
  if (process.platform === 'linux' && process.env.APPIMAGE) {
    setTimeout(() => { try { process.kill(process.ppid, 'SIGTERM') } catch { /* ignore */ } }, 900)
  }
  return { ok: true, scheduled: true, version: target.version, autosave }
}

async function autosaveStatus (result) {
  const settings = await loadSettings(HOME)
  const status = await getAutosaveStatus({ home: HOME, settings })
  const snapshots = await listSnapshots(HOME)
  return { ok: true, settings: settings.autosave, status, snapshots, ...(result !== undefined ? { result } : {}) }
}

let autosaveScheduler = null
function startAutosaveScheduler () {
  try {
    autosaveScheduler = createScheduler({
      home: HOME,
      getSettings: () => loadSettings(HOME),
      log: (message) => console.log('[autosave] ' + message),
      run: async () => {
        const settings = await loadSettings(HOME)
        return runAutosave({ home: HOME, profile: PROFILE, reason: 'auto', version: VERSION, settings })
      },
    })
    autosaveScheduler.start()
  } catch (error) {
    console.error('[autosave] scheduler failed: ' + String(error?.message ?? error))
  }
}

function hasBom (buf) {
  return buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF
}

async function inspectWorkspace () {
  try {
    const buf = await readFile(WORKSPACE_FILE)
    return { ok: true, exists: true, file: WORKSPACE_FILE, bom: hasBom(buf), needsFix: hasBom(buf), bytes: buf.length }
  } catch (error) {
    if (error?.code === 'ENOENT') return { ok: true, exists: false, file: WORKSPACE_FILE, bom: false, needsFix: false }
    return { ok: false, file: WORKSPACE_FILE, error: String(error?.message ?? error).slice(0, 200) }
  }
}

async function fixWorkspaceBom () {
  let buf
  try {
    buf = await readFile(WORKSPACE_FILE)
  } catch (error) {
    if (error?.code === 'ENOENT') return { ok: false, error: 'workspace.json 不存在：' + WORKSPACE_FILE }
    return { ok: false, error: '读取失败：' + String(error?.message ?? error).slice(0, 200) }
  }
  if (!hasBom(buf)) return { ok: true, changed: false, file: WORKSPACE_FILE, message: '没有 BOM，无需修复' }

  const text = buf.subarray(3).toString('utf8')
  try { JSON.parse(text) } catch (error) {
    return { ok: false, error: '去掉 BOM 后 JSON 仍非法，已拒绝写入：' + String(error?.message ?? error).slice(0, 180) }
  }

  const backupDir = join(HOME, 'safety', 'backups', 'bom')
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backup = join(backupDir, 'workspace-' + stamp + '.json')
  const tmp = join(dirname(WORKSPACE_FILE), '.workspace.json.safety-' + process.pid + '-' + Date.now() + '.tmp')
  try {
    await mkdir(backupDir, { recursive: true })
    await writeFile(backup, buf)
    await writeFile(tmp, Buffer.from(text, 'utf8'))
    await rename(tmp, WORKSPACE_FILE)
  } catch (error) {
    try { await unlink(tmp) } catch { /* ignore */ }
    return { ok: false, error: '写入失败（原文件未覆盖）：' + String(error?.message ?? error).slice(0, 200) }
  }

  const after = await readFile(WORKSPACE_FILE)
  return {
    ok: true,
    changed: true,
    file: WORKSPACE_FILE,
    backup,
    bytesBefore: buf.length,
    bytesAfter: after.length,
    bom: hasBom(after),
  }
}

async function listBackups () {
  const root = join(HOME, 'guard', 'backups')
  let entries = []
  try { entries = await readdir(root) } catch { return [] }
  const out = []
  for (const id of entries) {
    if (!/^\d{8}-\d{6}-/.test(id)) continue
    try {
      const dir = join(root, id)
      const st = await stat(dir)
      if (!st.isDirectory()) continue
      const man = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8'))
      out.push({
        id, reason: man.reason || '', at: man.createdAt || '', files: man.files ?? 0,
        mb: Math.round((man.bytes || 0) / 104857.6) / 10, status: 'ok', creds: man.containsSecrets === true,
      })
    } catch { /* skip broken */ }
  }
  out.sort((a, b) => new Date(b.at) - new Date(a.at))
  return out.slice(0, 20)
}

let stateCache = { at: 0, data: null, promise: null }
const SEV_RANK = { bad: 0, warn: 1, info: 2 }

let dshRunningCache = { at: 0, value: null }

/** 只用系统命令看一眼 DSH 主进程是否在跑；拿不到就给 null（UI 显示未知）。 */
async function detectDshRunning () {
  if (Date.now() - dshRunningCache.at < 2000) return dshRunningCache.value
  let value = null
  try {
    if (process.platform === 'win32') {
      const r = await runProcess({ command: 'tasklist.exe', args: ['/FO', 'CSV', '/NH'], timeout: 5000 })
      const out = String(r.stdout || '')
      value = r.code === 0
        ? (/DeepSeek Harness\.exe/i.test(out) || /(?:^|[\s,"])dsh\.exe(?:[\s,"]|$)/i.test(out))
        : null
    } else {
      const r = await runProcess({ command: 'pgrep', args: ['-f', 'deepseek harness|dsh web|dsh-desktop'], timeout: 3000 })
      if (r.code === 0 || r.code === 1) value = r.code === 0
    }
  } catch {
    value = null
  }
  dshRunningCache = { at: Date.now(), value }
  return value
}

function invalidateState () {
  stateCache = { at: 0, data: null, promise: null }
}

function normalizeText (value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

/** 忽略条目的稳定指纹：同一 provider、同一规则、同一标题视为同一条。 */
function findingKey (finding) {
  const raw = [
    finding.source || '',
    finding.rule || '',
    normalizeText(finding.title || finding.id || ''),
    normalizeText(finding.detail || finding.ev || ''),
  ].join('|')
  return createHash('sha1').update(raw).digest('hex').slice(0, 16)
}

function suggestionFor (finding) {
  if (finding.hint) return finding.hint
  const source = String(finding.source || '')
  const rule = String(finding.rule || '').toLowerCase()
  const title = String(finding.title || '')

  if (source === 'dsh-compat-guardian') {
    if (rule === 'unknown-compatibility') return '本地插件未声明 engines.dsh / DSH 版本范围。确认它能随当前 DSH 正常工作后可忽略；长期建议在插件 package.json 里补 engines.dsh。'
    if (rule === 'dsh-version') return '插件声明的 DSH 版本范围与当前宿主不符。先升级插件或调整范围，确认兼容后再忽略。'
    if (rule === 'load-failure') return '插件加载或元数据检查失败。先点“打开供应商”看详情，修好前不建议忽略。'
    if (rule === 'invalid-metadata') return '插件 package.json / dshCompat 元数据无效。先修正插件声明后重新扫描。'
    return '先点“打开供应商”看详情；确认不是问题后可忽略。'
  }
  if (source === 'dsh-doctor') {
    if (rule === 'external_plugin_source') return 'Cordis patch 里引用了 URL / 本地包（例如 link:）。确认来源可信后可忽略；不了解来源时不要自动修复。'
    if (rule === 'non_registry_dependency') return '依赖来自非 npm registry（这里是本地 link: 插件）。确认是自己装的本地插件后可忽略。'
    if (/harness version could not be detected/i.test(title)) return '宿主版本探测不到：通常是 profile 的 @deepseek-ai/dsh 链接失效。修好链接后重新扫描；不影响其它 provider。'
    return '按 dsh-doctor 的提示处理；确认不是问题后可忽略。'
  }
  if (source === 'dsh-plugin-healthcheck') {
    if (rule === 'engines-missing') return '插件未声明 engines.dsh。确认它随当前 DSH 可用后可忽略；长期建议补 engines.dsh。'
    return '按提示修正插件元数据；确认不影响使用后可忽略。'
  }
  if (source === 'dsh-plugin-health') return '按提示处理（例如隔离残留文件）；确认不是问题后可忽略。'
  if (source === 'dsh-plugin-ops') return '按 ops 的提示补全插件声明 / 元数据；确认不影响使用后可忽略。'
  if (source === 'dsh-git-backup') return '确认不需要 Git 备份或变更可忽略；需要备份时在供应商里配置仓库。'
  if (source === 'dsh-fix') return '按 dsh-fix 的提示处理；确认不是问题后可忽略。'
  if (source === 'dsh-plugin-diagnose') return '按诊断提示修好插件；确认不影响使用后可忽略。'
  if (source === 'dsh-rescue-guard') return '先按 rescue-guard 的提示处理；确认不是问题后可忽略。'
  if (source === 'builtin') return '确认不是问题后可忽略；需要处理时点修复 / 打开供应商。'
  return '确认不是问题后可忽略；需要处理时点“打开供应商”看详情。'
}

async function loadIgnored () {
  try {
    const raw = await readFile(IGNORED_FILE, 'utf8')
    const data = JSON.parse(raw)
    const items = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : [])
    const seen = new Set()
    return items.filter((item) => {
      if (!item || typeof item.key !== 'string' || !item.key || seen.has(item.key)) return false
      seen.add(item.key)
      return true
    })
  } catch {
    return []
  }
}

async function saveIgnored (items) {
  await mkdir(dirname(IGNORED_FILE), { recursive: true })
  const tmp = IGNORED_FILE + '.tmp-' + process.pid + '-' + Date.now()
  await writeFile(tmp, JSON.stringify({ version: 1, items }, null, 2) + '\n', 'utf8')
  await rename(tmp, IGNORED_FILE)
}

async function computeState () {
  const where = locate({ home: HOME, profile: PROFILE })
  const results = await scanAll({ home: HOME, profile: PROFILE, timeoutMs: 45000 })
  const providers = []
  const findings = []
  for (const r of results) {
    providers.push({
      id: r.id, version: r.version || '', status: r.status, caps: r.caps || [], cmd: r.cmd || '',
      error: r.error || null, ms: typeof r.ms === 'number' ? r.ms : null,
    })
    for (const f of r.findings || []) findings.push(f)
  }

  const ws = await inspectWorkspace()
  if (ws.ok && ws.exists && ws.bom) {
    findings.push({
      id: 'wsbom', sev: 'bad', source: 'builtin', fixable: true, plan: 'live-wsbom',
      title: null, ev: ws.file + ' · 头 3 字节 EF BB BF', rule: 'workspace-bom',
      hint: '点“修复预览”可去掉开头 3 字节；修复前会备份原文件，修完可撤销。',
    })
  } else if (!ws.ok) {
    findings.push({
      id: 'workspace-unreadable', sev: 'warn', source: 'builtin', fixable: false,
      title: '工作区配置读取失败', detail: ws.error, ev: ws.file, rule: 'workspace-unreadable',
      hint: '检查 workspace.json 的权限 / 路径；确认没有影响后可忽略。',
    })
  }

  providers.push({
    id: 'dsh-guard (内置)', version: VERSION,
    status: ws.ok ? 'ok' : 'error',
    caps: ['workspace-bom', 'backup-list'],
    cmd: '内置 workspace BOM 检查',
    error: ws.ok ? null : ws.error,
  })

  for (const f of findings) {
    if (!f.hint) f.hint = suggestionFor(f)
    f.key = findingKey(f)
  }
  const ignored = await loadIgnored()
  const ignoredKeys = new Set(ignored.map((item) => item.key))
  const visibleFindings = findings.filter((f) => !ignoredKeys.has(f.key))
  const ignoredCount = findings.length - visibleFindings.length
  visibleFindings.sort((a, b) => (SEV_RANK[a.sev] ?? 1) - (SEV_RANK[b.sev] ?? 1))
  const host = detectHostInfo()
  return {
    ok: true,
    version: VERSION,
    home: HOME,
    profile: PROFILE,
    provider: where,
    host: { anchor: host.anchor, version: host.version, source: host.source },
    dshRunning: await detectDshRunning(),
    providers,
    findings: visibleFindings,
    ignored,
    ignoredCount,
    backups: await listBackups(),
    scanAt: new Date().toISOString(),
  }
}

async function state ({ fresh = false } = {}) {
  if (!fresh && stateCache.data && Date.now() - stateCache.at < 15000) return stateCache.data
  if (!fresh && stateCache.promise) return stateCache.promise
  const promise = computeState()
    .then((data) => { stateCache = { at: Date.now(), data, promise: null }; return data })
    .catch((error) => { if (stateCache.promise === promise) stateCache.promise = null; throw error })
  stateCache.promise = promise
  return promise
}

async function serveStatic (req, res, path) {
  const url = new URL(req.url || '/', 'http://local')
  const params = url.searchParams
  // 根路径默认加载 classic；用户在设置里选了苹果版时直接 302，避免加载旧界面再闪一下
  const classicEntry = path === '/' || path === '/index.html' || path === '/av/' || path === '/av/index.html'
  if (classicEntry && params.get('ui') !== 'classic' && readUiVersion(HOME) === 'apple') {
    const q = new URLSearchParams(params)
    q.delete('ui')
    const qs = q.toString()
    res.writeHead(302, { location: '/apple/' + (qs ? '?' + qs : ''), 'cache-control': 'no-store' })
    return res.end()
  }
  if (path === '/apple' || path === '/av') {
    res.writeHead(302, { location: path + '/' + (url.search || ''), 'cache-control': 'no-store' })
    return res.end()
  }
  // 两套界面：/av/ 与 / 是 classic，/apple/ 是 Liquid Glass 新版
  let base = STATIC
  let rel
  if (path.startsWith('/apple/')) {
    base = STATIC_APPLE
    rel = path.slice('/apple/'.length) || 'index.html'
  } else if (path.startsWith('/av/')) {
    base = STATIC
    rel = path.slice('/av/'.length) || 'index.html'
  } else {
    rel = path === '/' ? 'index.html' : path.replace(/^\/+/, '')
  }
  if (rel.includes('..')) return send(res, 400, { ok: false, error: 'bad path' })
  const file = resolve(base, rel)
  if (!file.startsWith(base)) return send(res, 400, { ok: false, error: 'bad path' })
  try {
    const data = await readFile(file)
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' })
    res.end(data)
  } catch { send(res, 404, { ok: false, error: 'not found' }, 'text/plain; charset=utf-8') }
}

const server = http.createServer(async (req, res) => {
  const method = (req.method || 'GET').toUpperCase()
  const url = new URL(req.url || '/', 'http://local')
  const denied = guard(req, method)
  if (denied) return send(res, 403, { ok: false, error: '拒绝：' + denied })
  try {
    if (url.pathname === '/api/health' && method === 'GET') {
      const addr = server.address()
      return send(res, 200, {
        ok: true, service: 'dsh-safety-center', version: VERSION,
        pid: process.pid, home: HOME, profile: PROFILE,
        port: typeof addr === 'object' && addr ? addr.port : PORT,
        node: process.version, electron: process.versions.electron || null,
        dshRunning: await detectDshRunning(),
        uiVersion: readUiVersion(HOME),
      })
    }
    if (url.pathname === '/api/ui/version' && method === 'GET') {
      return send(res, 200, { ok: true, version: readUiVersion(HOME) })
    }
    if (url.pathname === '/api/ui/version' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const version = body && body.version
      if (version !== 'classic' && version !== 'apple') return send(res, 400, { ok: false, error: 'version 必须是 classic 或 apple' })
      writeUiVersion(HOME, version)
      return send(res, 200, { ok: true, version })
    }
    if (url.pathname === '/api/state' && method === 'GET') return send(res, 200, await state({ fresh: url.searchParams.get('fresh') === '1' }))
    if (url.pathname === '/api/scan' && method === 'POST') return send(res, 200, await state({ fresh: true }))
    if (url.pathname === '/api/dsh/start' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      dshRunningCache = { at: 0, value: null }
      if (await detectDshRunning() === true) {
        return send(res, 200, { ok: true, alreadyRunning: true, started: false })
      }
      const launcher = detectDshLauncher()
      if (!launcher.ok) return send(res, 500, { ok: false, error: launcher.error })
      const childEnv = { ...process.env }
      // 安全中心本身可能以 Electron-as-Node 运行；不能把这个变量带给要开窗的 DSH。
      delete childEnv.ELECTRON_RUN_AS_NODE
      const launched = await launchDetached({ command: launcher.exe, args: [], cwd: launcher.cwd, env: childEnv })
      if (!launched.ok) return send(res, 500, { ok: false, error: '启动 DSH 失败：' + launched.error })
      dshRunningCache = { at: 0, value: null }
      return send(res, 200, { ok: true, started: true, alreadyRunning: false, pid: launched.pid || null, exe: launcher.exe })
    }
    if (url.pathname === '/api/findings/ignore' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const key = typeof body?.key === 'string' ? body.key.trim() : ''
      if (!key) return send(res, 400, { ok: false, error: '缺少 key' })
      const items = await loadIgnored()
      if (!items.some((item) => item.key === key)) {
        const current = await state()
        const target = (current.findings || []).find((f) => f.key === key)
        if (!target) return send(res, 404, { ok: false, error: '找不到这条发现（可能已忽略，或扫描结果已变化）' })
        items.push({
          key,
          source: target.source || '',
          rule: target.rule || '',
          title: target.title || target.ev || target.id || '',
          detail: target.detail || target.ev || '',
          at: new Date().toISOString(),
        })
        await saveIgnored(items)
        invalidateState()
      }
      return send(res, 200, { ok: true, ignored: items.length })
    }
    if (url.pathname === '/api/findings/unignore' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const key = typeof body?.key === 'string' ? body.key.trim() : ''
      if (!key) return send(res, 400, { ok: false, error: '缺少 key' })
      const items = await loadIgnored()
      const next = items.filter((item) => item.key !== key)
      if (next.length !== items.length) {
        await saveIgnored(next)
        invalidateState()
      }
      return send(res, 200, { ok: true, ignored: next.length })
    }
    if (url.pathname === '/api/plugins' && method === 'GET') {
      return send(res, 200, await pluginListing())
    }
    if (url.pathname === '/api/plugins/market' && method === 'GET') {
      return send(res, 200, await marketListing(url.searchParams.get('refresh') === '1'))
    }
    if (url.pathname === '/api/plugins/install' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const r = await pluginInstall(body && body.id)
      if (r && r.ok) invalidateState()
      return send(res, 200, r)
    }
    if (url.pathname === '/api/plugins/uninstall' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const r = await uninstallPlugin({ home: HOME, id: body && body.id })
      if (r && r.ok) invalidateState()
      return send(res, 200, r)
    }
    if (url.pathname === '/api/plugins/toggle' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const r = await setPluginEnabled({ home: HOME, id: body && body.id, enabled: body && body.enabled === true })
      if (r && r.ok) invalidateState()
      return send(res, 200, r)
    }
    if (url.pathname === '/api/plugins/reload' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      invalidateState()
      return send(res, 200, { ok: true, ...(await pluginListing()) })
    }
    if (url.pathname === '/api/update' && method === 'GET') {
      return send(res, 200, await updateStatus())
    }
    if (url.pathname === '/api/update/check' && method === 'POST') {
      const result = await runUpdateCheck()
      const st = await updateStatus()
      return send(res, 200, { ...st, result })
    }
    if (url.pathname === '/api/update/settings' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const patch = {}
      if (typeof body?.autoCheck === 'boolean') patch.autoCheck = body.autoCheck
      if (typeof body?.allowPrerelease === 'boolean') patch.allowPrerelease = body.allowPrerelease
      if (typeof body?.autoDownload === 'boolean') patch.autoDownload = body.autoDownload
      await saveSettings(HOME, { updates: patch })
      return send(res, 200, await updateStatus())
    }
    if (url.pathname === '/api/update/download' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      return send(res, 200, await runUpdateDownload())
    }
    if (url.pathname === '/api/update/install' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      return send(res, 200, await runUpdateInstall())
    }
    if (url.pathname === '/api/update/rollback' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      return send(res, 200, await runUpdateRollback())
    }
    if (url.pathname === '/api/autosave' && method === 'GET') {
      return send(res, 200, await autosaveStatus())
    }
    if (url.pathname === '/api/autosave/settings' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const body = await readJsonBody(req)
      const patch = {}
      for (const key of ['enabled', 'includeWorkspaceFiles']) if (typeof body?.[key] === 'boolean') patch[key] = body[key]
      for (const key of ['intervalMinutes', 'keep', 'maxBytesPerSnapshot', 'maxFileBytes', 'minFreeBytes', 'maxFiles']) if (Number.isFinite(body?.[key])) patch[key] = body[key]
      await saveSettings(HOME, { autosave: patch })
      if (autosaveScheduler) { try { autosaveScheduler.reschedule() } catch { /* ignore */ } }
      return send(res, 200, await autosaveStatus())
    }
    if (url.pathname === '/api/autosave/run' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const settings = await loadSettings(HOME)
      const result = await runAutosave({ home: HOME, profile: PROFILE, reason: 'manual', version: VERSION, settings })
      return send(res, 200, await autosaveStatus(result))
    }
    if (url.pathname === '/api/repair/plan' && method === 'POST') {
      const r = await rescueRun({ home: HOME, profile: PROFILE, args: ['repair'] })
      if (!r.ok) return send(res, 200, { ok: false, error: r.error })
      return send(res, 200, { ok: true, steps: repairPlan(r), notes: r.data?.notes || [] })
    }
    if (url.pathname === '/api/repair/apply' && method === 'POST') {
      // 必须显式 confirm=1 —— 不给就不动
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const r = await rescueRun({ home: HOME, profile: PROFILE, args: ['repair', '--apply', '--yes'] })
      if (!r.ok) return send(res, 500, { ok: false, error: r.error })
      invalidateState()
      return send(res, 200, { ok: true, result: r.data })
    }
    if (url.pathname === '/api/guard/workspace/fix' && method === 'POST') {
      if (url.searchParams.get('confirm') !== '1') return send(res, 400, { ok: false, error: '需要 &confirm=1' })
      const r = await fixWorkspaceBom()
      if (r.ok) invalidateState()
      return send(res, 200, r)
    }
    if (method === 'GET') return serveStatic(req, res, url.pathname)
    return send(res, 405, { ok: false, error: 'method not allowed' })
  } catch (error) {
    return send(res, 500, { ok: false, error: String(error?.message ?? error).slice(0, 300) })
  }
})

server.on('error', (error) => {
  if (error?.code === 'EADDRINUSE') {
    console.error('[safety-center] 端口 ' + PORT + ' 已被占用。请换一个 --port，或运行 start.cmd（会自动选端口）。')
  } else {
    console.error('[safety-center] 服务启动失败：' + String(error?.message ?? error))
  }
  process.exit(1)
})

server.listen(PORT, '127.0.0.1', () => {
  startAutosaveScheduler()
  const addr = server.address()
  const actual = typeof addr === 'object' && addr ? addr.port : PORT
  console.log(`[safety-center] ${VERSION} listening on http://127.0.0.1:${actual}/  (home=${HOME} profile=${PROFILE} node=${process.version})`)
})

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => { try { server.close(() => process.exit(0)) } catch { process.exit(0) } })
}
