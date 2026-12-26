/**
 * 用户插件加载器 / SDK。
 *
 * 目录：$DSH_HOME/safety/plugins/<id>/plugin.json（必需）+ index.mjs（js 插件）
 * 状态：$DSH_HOME/safety/plugins-state.json = { version: 1, disabled: [id...] }
 * 回收：$DSH_HOME/safety/plugins-trash/（卸载由 market.mjs 负责）
 *
 * 两种插件：
 *   - type: "cli" —— execFile 跑外部命令，stdout 里取 JSON findings
 *   - type: "js"  —— 动态 import 入口，调用导出 scan(ctx)
 * 两者最后都归一成内置 provider 的 finding 形状：
 *   { id, sev: 'bad'|'warn'|'info', title, detail, source: pluginId, fixable }
 *
 * 约定：
 *   - listInstalledPlugins 只读清单/状态/统计文件，绝不 import 插件代码、绝不执行命令
 *   - getUserAdapters 返回 { adapters, errors }（对象，不是数组）
 *   - 所有导出函数都不抛异常（writePluginState 的参数校验除外）
 */
import { readFile, readdir, mkdir, writeFile, rename, stat, rm } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve, dirname, basename, isAbsolute, relative, sep } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { execFile } from 'node:child_process'
import { homedir } from 'node:os'
import { resolveContext } from '../providers/contract.mjs'

export const PLUGIN_ID_RE = /^[a-z0-9][a-z0-9._-]{1,39}$/

/** 安全中心资源根（adapters/ 的上一级）；默认从本文件位置推算。 */
export const RESOURCES_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

const MAX_FINDINGS = 200
const MAX_BUFFER = 16 * 1024 * 1024
const DEFAULT_TIMEOUT_MS = 30000
const MIN_TIMEOUT_MS = 1000
const MAX_TIMEOUT_MS = 120000
const DEFAULT_ENTRY = 'index.mjs'
const DEFAULT_FIELDS = { title: 'title', severity: 'severity', detail: 'detail', id: 'id', fixable: 'fixable' }
/** 默认严重度映射（其余一律 info）。 */
const BASE_SEVERITY = {
  error: 'bad', fatal: 'bad', critical: 'bad', bad: 'bad', block: 'bad',
  warning: 'warn', warn: 'warn',
  info: 'info', note: 'info',
}

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const errText = (error, max = 300) => String(error?.message ?? error ?? '').replace(/\s+/g, ' ').trim().slice(0, max)

function fallbackHome (home) {
  return home || process.env.DSH_HOME || join(homedir(), '.dsh')
}

export function pluginDir (home) {
  return join(fallbackHome(home), 'safety', 'plugins')
}

export function pluginTrashDir (home) {
  return join(fallbackHome(home), 'safety', 'plugins-trash')
}

export function pluginStatePath (home) {
  return join(fallbackHome(home), 'safety', 'plugins-state.json')
}

/* ── 启用状态（plugins-state.json） ───────────────────────────── */

/** 规范化状态：固定 version:1，disabled 去重且只留合法 id。 */
function normalizeState (state) {
  const disabled = []
  if (state && Array.isArray(state.disabled)) {
    const seen = new Set()
    for (const id of state.disabled) {
      if (typeof id !== 'string' || !PLUGIN_ID_RE.test(id) || seen.has(id)) continue
      seen.add(id)
      disabled.push(id)
    }
  }
  return { version: 1, disabled }
}

/** 同步读取；缺失 / 坏 JSON 一律回落 { version:1, disabled:[] }。 */
export function readPluginState (home) {
  try {
    const raw = JSON.parse(readFileSync(pluginStatePath(home), 'utf8').replace(/^\uFEFF/, ''))
    return normalizeState(raw)
  } catch {
    return { version: 1, disabled: [] }
  }
}

/** 原子写入（mkdir + tmp + rename），返回规范化后的状态。 */
export async function writePluginState (home, state) {
  if (!isPlainObject(state)) throw new TypeError('plugin state must be an object')
  if (state.disabled !== undefined && !Array.isArray(state.disabled)) throw new TypeError('plugin state disabled must be an array')
  const next = normalizeState(state)
  const file = pluginStatePath(home)
  await mkdir(dirname(file), { recursive: true })
  const tmp = file + '.tmp-' + process.pid + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
  try {
    await writeFile(tmp, JSON.stringify(next, null, 2) + '\n', 'utf8')
    await rename(tmp, file)
  } catch (error) {
    try { await rm(tmp, { force: true }) } catch { /* ignore */ }
    throw error
  }
  return next
}

/* ── plugin.json 校验 ───────────────────────────────────────── */

/** 校验清单本身（不查磁盘）。永远不抛。 */
export function validateManifest (manifest) {
  const errors = []
  if (!isPlainObject(manifest)) return { ok: false, errors: ['plugin.json must be an object'] }
  if (typeof manifest.id !== 'string' || !PLUGIN_ID_RE.test(manifest.id)) errors.push('id must match /^[a-z0-9][a-z0-9._-]{1,39}$/')
  if (typeof manifest.name !== 'string' || manifest.name.trim() === '') errors.push('name is required')
  if (typeof manifest.version !== 'string' || manifest.version.trim() === '') errors.push('version is required')
  if (manifest.type !== 'cli' && manifest.type !== 'js') errors.push('type must be "cli" or "js"')
  if (manifest.type === 'cli' && (typeof manifest.command !== 'string' || manifest.command.trim() === '')) errors.push('command is required for cli plugins')
  if (manifest.type === 'cli' && manifest.args !== undefined && (!Array.isArray(manifest.args) || manifest.args.some((x) => typeof x !== 'string'))) errors.push('args must be an array of strings')
  if (manifest.entry !== undefined && (typeof manifest.entry !== 'string' || manifest.entry.trim() === '')) errors.push('entry must be a non-empty string')
  return { ok: errors.length === 0, errors }
}

/* ── 清单 / 元数据读取（纯文件操作，不执行插件代码） ───────────── */

async function readPluginManifest (dir) {
  let text
  try {
    text = await readFile(join(dir, 'plugin.json'), 'utf8')
  } catch (error) {
    const missing = error?.code === 'ENOENT'
    return { manifest: null, errors: [missing ? 'plugin.json not found' : 'cannot read plugin.json: ' + errText(error, 120)] }
  }
  try {
    const parsed = JSON.parse(text.replace(/^\uFEFF/, ''))
    if (!isPlainObject(parsed)) return { manifest: null, errors: ['plugin.json must be a JSON object'] }
    return { manifest: parsed, errors: [] }
  } catch (error) {
    return { manifest: null, errors: ['plugin.json is not valid JSON: ' + errText(error, 120)] }
  }
}

async function readMeta (dir) {
  try {
    const parsed = JSON.parse((await readFile(join(dir, '_meta.json'), 'utf8')).replace(/^\uFEFF/, ''))
    return isPlainObject(parsed) ? parsed : null
  } catch {
    return null
  }
}

function normalizeCaps (caps) {
  if (!Array.isArray(caps)) return ['scan']
  const out = []
  for (const cap of caps) {
    if (typeof cap !== 'string') continue
    const value = cap.trim()
    if (value && !out.includes(value)) out.push(value)
  }
  return out
}

/** 解析入口路径并保证落在插件目录内；越界返回 null。 */
function resolveEntryPath (dir, entry) {
  const relEntry = typeof entry === 'string' && entry.trim() ? entry.trim() : DEFAULT_ENTRY
  const file = resolve(dir, relEntry)
  const rel = relative(dir, file)
  if (rel === '..' || rel.startsWith('..' + sep) || rel.startsWith('../') || isAbsolute(rel)) return null
  return file
}

/* ── 目录扫描 ───────────────────────────────────────────────── */

/**
 * 列出 $DSH_HOME/safety/plugins 下的插件（只读，不 import / 不执行）。
 * 返回 { ok: true, dir, plugins: [...] } 或 { ok: false, error }。
 * 目录名非法 / 清单非法 / 缺入口 的插件也会列出，valid:false + errors。
 */
export async function listInstalledPlugins ({ home, profile, resourcesRoot } = {}) {
  const base = fallbackHome(home)
  const root = pluginDir(base)
  try {
    let entries = []
    try {
      entries = await readdir(root, { withFileTypes: true })
    } catch (error) {
      if (error?.code === 'ENOENT') return { ok: true, dir: root, plugins: [] }
      return { ok: false, dir: root, plugins: [], error: errText(error, 200) }
    }
    const state = readPluginState(base)
    const disabled = new Set(state.disabled)
    const plugins = []
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      if (entry.name.startsWith('.')) continue // .tmp-* 安装临时目录
      const dirName = entry.name
      const dir = join(root, dirName)
      const errors = []
      const { manifest, errors: readErrors } = await readPluginManifest(dir)
      errors.push(...readErrors)
      if (manifest) {
        const v = validateManifest(manifest)
        errors.push(...v.errors)
        if (typeof manifest.id === 'string' && manifest.id && manifest.id !== dirName) {
          errors.push('manifest id "' + manifest.id + '" does not match plugin directory name "' + dirName + '"')
        }
      }
      const type = manifest && typeof manifest.type === 'string' ? manifest.type : ''
      let entryPresent = false
      if (type === 'js') {
        const file = resolveEntryPath(dir, manifest.entry)
        if (!file) {
          errors.push('JS 插件入口文件必须位于插件目录内')
        } else {
          entryPresent = existsSync(file)
          if (!entryPresent) errors.push('JS 插件缺少入口文件: ' + (typeof manifest.entry === 'string' && manifest.entry.trim() ? manifest.entry.trim() : DEFAULT_ENTRY))
        }
      } else if (type === 'cli') {
        entryPresent = true // cli 插件没有入口文件，command 由 validateManifest 校验
      }
      const meta = await readMeta(dir)
      const risk = manifest && ['low', 'medium', 'high'].includes(manifest.risk) ? manifest.risk : 'medium'
      plugins.push({
        id: dirName,
        name: manifest && typeof manifest.name === 'string' && manifest.name.trim() ? manifest.name : dirName,
        version: manifest && typeof manifest.version === 'string' ? manifest.version : '',
        description: manifest && typeof manifest.description === 'string' ? manifest.description : '',
        author: manifest && typeof manifest.author === 'string' ? manifest.author : '',
        homepage: manifest && typeof manifest.homepage === 'string' ? manifest.homepage : '',
        license: manifest && typeof manifest.license === 'string' ? manifest.license : '',
        type,
        caps: normalizeCaps(manifest?.caps),
        risk,
        enabled: !disabled.has(dirName),
        valid: errors.length === 0,
        errors,
        dir,
        entryPresent,
        installedFrom: typeof meta?.installedFrom === 'string' ? meta.installedFrom : null,
        installedAt: typeof meta?.installedAt === 'string' ? meta.installedAt : null,
      })
    }
    plugins.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    return { ok: true, dir: root, plugins }
  } catch (error) {
    return { ok: false, dir: root, plugins: [], error: errText(error, 200) }
  }
}

/* ── findings 提取 / 归一化 ─────────────────────────────────── */

/**
 * 从 JSON 里按 dot 路径取值并铺平：支持 `findings`、`profiles[].findings`。
 * 返回对象数组（最多由调用方截断）。
 */
export function getValues (obj, path) {
  const p = typeof path === 'string' && path.trim() !== '' ? path.trim() : 'findings'
  const parts = p.split('.').filter((part) => part !== '')
  let current = [obj]
  for (const part of parts) {
    const many = part.endsWith('[]')
    const key = many ? part.slice(0, -2) : part
    const next = []
    for (const value of current) {
      if (value === null || value === undefined) continue
      let child
      if (key === '') child = value
      else if (typeof value === 'object') child = value[key]
      else continue
      if (child === undefined) continue
      if (many) {
        if (Array.isArray(child)) next.push(...child)
        else next.push(child)
      } else {
        next.push(child)
      }
    }
    current = next
  }
  const out = []
  for (const value of current) {
    if (Array.isArray(value)) out.push(...value)
    else out.push(value)
  }
  return out.filter((value) => value !== null && typeof value === 'object' && !Array.isArray(value))
}

/** 单个点路径取值（字段映射用）。 */
function pick (obj, path) {
  if (typeof path !== 'string' || path === '') return undefined
  let current = obj
  for (const segment of path.split('.')) {
    if (current === null || current === undefined || typeof current !== 'object') return undefined
    current = current[segment]
  }
  return current
}

/** 空串 / null / undefined 都算“没给”，否则取第一个。 */
function firstValue (...values) {
  for (const value of values) {
    if (value === undefined || value === null) continue
    if (typeof value === 'string' && value.trim() === '') continue
    return value
  }
  return undefined
}

function textValue (value) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try { return JSON.stringify(value) } catch { return '' }
}

/** 把任意字符串归一成 bad / warn / info。 */
export function normalizeSeverity (raw, severityMap) {
  const map = { ...BASE_SEVERITY }
  if (isPlainObject(severityMap)) {
    for (const [key, value] of Object.entries(severityMap)) {
      const k = String(key).trim().toLowerCase()
      if (k) map[k] = normalizeSeverityValue(value)
    }
  }
  const key = String(raw ?? '').trim().toLowerCase()
  return map[key] || 'info'
}

function normalizeSeverityValue (value) {
  const v = String(value ?? '').trim().toLowerCase()
  if (v === 'error' || v === 'fatal' || v === 'critical' || v === 'bad' || v === 'block') return 'bad'
  if (v === 'warning' || v === 'warn') return 'warn'
  return 'info'
}

/** 把原始 finding 数组归一成内置形状；最多 200 条。 */
export function normalizeFindings (rawList, pluginId, fields, severityMap) {
  const custom = isPlainObject(fields) ? fields : {}
  const fieldPath = (key) => (typeof custom[key] === 'string' && custom[key].trim() ? custom[key].trim() : DEFAULT_FIELDS[key])
  const out = []
  const list = Array.isArray(rawList) ? rawList : []
  for (const [index, raw] of list.slice(0, MAX_FINDINGS).entries()) {
    if (!isPlainObject(raw)) continue
    const titleRaw = firstValue(pick(raw, fieldPath('title')), raw.title, raw.message, raw.name, raw.rule)
    const sevRaw = firstValue(pick(raw, fieldPath('severity')), raw.severity, raw.level, raw.sev)
    const detailRaw = firstValue(pick(raw, fieldPath('detail')), raw.detail, raw.message, raw.file)
    const idRaw = firstValue(pick(raw, fieldPath('id')), raw.id)
    const fixRaw = firstValue(pick(raw, fieldPath('fixable')), raw.fixable)
    let id
    if (typeof idRaw === 'string') id = idRaw
    else if (typeof idRaw === 'number' || typeof idRaw === 'boolean') id = String(idRaw)
    else id = pluginId + '-' + index
    out.push({
      id,
      sev: normalizeSeverity(sevRaw, severityMap),
      title: textValue(titleRaw),
      detail: textValue(detailRaw),
      source: pluginId,
      fixable: fixRaw === true || fixRaw === 'true' || fixRaw === 1 || fixRaw === '1',
    })
  }
  return out
}

/* ── 占位符 / 工具 ─────────────────────────────────────────── */

function profileNameOf (profile, ctx) {
  if (typeof profile === 'string' && profile.trim() && !profile.includes('/') && !profile.includes('\\')) return profile
  return basename(ctx.profileDir)
}

function placeholderValues ({ home, profile, resourcesRoot, pluginDirPath }) {
  const ctx = resolveContext({ home, profile })
  return {
    DSH_HOME: ctx.home,
    HOME: homedir(),
    PROFILE: profileNameOf(profile, ctx),
    PROFILE_DIR: ctx.profileDir,
    SAFETY_ROOT: resourcesRoot || RESOURCES_ROOT,
    PLUGIN_DIR: pluginDirPath,
  }
}

/** 替换 ${NAME}；不认识的占位符原样保留。 */
export function substitute (value, values) {
  return String(value ?? '').replace(/\$\{([A-Za-z0-9_]+)\}/g, (all, key) => (
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key] ?? '') : all
  ))
}

function clampTimeout (value) {
  if (value === undefined || value === null || value === '') return DEFAULT_TIMEOUT_MS
  const n = Number(value)
  if (!Number.isFinite(n)) return DEFAULT_TIMEOUT_MS
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, Math.trunc(n)))
}

/** 从第一个 { 到最后一个 } 取 JSON；前导废话可跳过。 */
export function parseJsonLoose (text) {
  const s = String(text ?? '').trim()
  if (!s) return null
  try { return JSON.parse(s) } catch { /* fall through */ }
  const start = s.indexOf('{')
  const end = s.lastIndexOf('}')
  if (start >= 0 && end > start) {
    try { return JSON.parse(s.slice(start, end + 1)) } catch { /* fall through */ }
  }
  return null
}

/* ── CLI 插件 ───────────────────────────────────────────────── */

function execFileCapture (file, args, options) {
  return new Promise((resolvePromise) => {
    execFile(file, args, options, (error, stdout, stderr) => {
      resolvePromise({ error: error || null, stdout: String(stdout ?? ''), stderr: String(stderr ?? '') })
    })
  })
}

async function scanCliPlugin ({ manifest, dir, home, profile, resourcesRoot }) {
  try {
    const ctx = resolveContext({ home, profile })
    const values = placeholderValues({ home, profile, resourcesRoot, pluginDirPath: dir })
    const command = substitute(manifest.command, values).trim()
    if (!command) return { ok: false, error: 'plugin has no command', findings: [] }
    const args = (Array.isArray(manifest.args) ? manifest.args : []).filter((x) => typeof x === 'string').map((x) => substitute(x, values))
    const pluginEnv = {}
    if (isPlainObject(manifest.env)) {
      for (const [key, value] of Object.entries(manifest.env)) {
        if (value === undefined || value === null) continue
        pluginEnv[key] = substitute(value, values)
      }
    }
    const cwdRaw = typeof manifest.cwd === 'string' && manifest.cwd.trim() ? substitute(manifest.cwd, values) : ''
    const cwd = cwdRaw ? resolve(dir, cwdRaw) : dir
    if (!existsSync(cwd)) return { ok: false, error: 'plugin cwd does not exist: ' + cwd, findings: [] }
    const timeout = clampTimeout(manifest.timeoutMs)
    const isNode = /^(node|nodejs|node\.exe|nodejs\.exe)$/i.test(command)
    const file = isNode ? process.execPath : command
    const childEnv = { ...process.env, ...pluginEnv, DSH_HOME: ctx.home, DSH_PROFILE: profileNameOf(profile, ctx) }
    if (isNode) childEnv.ELECTRON_RUN_AS_NODE = '1'
    const { error, stdout, stderr } = await execFileCapture(file, args, {
      cwd, env: childEnv, timeout, maxBuffer: MAX_BUFFER, windowsHide: true,
    })
    // 启动失败 / 超时 / 缓冲溢出：这些没有可信 stdout。
    if (error && (error.killed || error.signal || typeof error.code === 'string')) {
      if (error.code === 'ENOENT') return { ok: false, error: 'plugin command not found: ' + command, findings: [] }
      if (error.code === 'EACCES') return { ok: false, error: 'plugin command is not executable: ' + command, findings: [] }
      if (error.killed || error.signal || error.code === 'ETIMEDOUT') return { ok: false, error: 'plugin timed out after ' + timeout + 'ms', findings: [] }
      return { ok: false, error: 'plugin could not run: ' + errText(error, 240), findings: [] }
    }
    // 非零退出码仍然尝试解析 stdout：很多扫描器“有问题就 exit 1”。
    const data = parseJsonLoose(stdout)
    if (data === null) {
      const exit = error && typeof error.code === 'number' ? ' (exit code ' + error.code + ')' : ''
      const tip = (stderr || stdout).trim().slice(0, 160)
      return { ok: false, error: ('plugin CLI did not print JSON' + exit + (tip ? ': ' + tip : '')).slice(0, 300), findings: [] }
    }
    const rawList = getValues(data, manifest.findingsPath || 'findings')
    return { ok: true, findings: normalizeFindings(rawList, manifest.id, manifest.fields, manifest.severityMap) }
  } catch (error) {
    return { ok: false, error: 'plugin scan failed: ' + errText(error, 240), findings: [] }
  }
}

/* ── JS 插件 ───────────────────────────────────────────────── */

function pickScan (mod) {
  if (!mod) return null
  if (typeof mod.scan === 'function') return { fn: mod.scan, thisArg: mod }
  const def = mod.default
  if (def && typeof def.scan === 'function') return { fn: def.scan, thisArg: def }
  if (typeof def === 'function') return { fn: def, thisArg: undefined }
  return null
}

/** 动态 import（?v=<mtimeMs> 防缓存）；返回 { ok, scanFn, error }。 */
async function loadEntryModule (dir, entry) {
  const file = resolveEntryPath(dir, entry)
  if (!file) return { ok: false, error: 'JS 插件入口文件必须位于插件目录内' }
  if (!existsSync(file)) return { ok: false, error: 'JS 插件缺少入口文件: ' + (typeof entry === 'string' && entry.trim() ? entry.trim() : DEFAULT_ENTRY) }
  let mtime = 0
  try { mtime = (await stat(file)).mtimeMs } catch { /* ignore */ }
  let mod
  try {
    mod = await import(pathToFileURL(file).href + '?v=' + mtime)
  } catch (error) {
    return { ok: false, error: 'failed to import plugin entry: ' + errText(error, 240) }
  }
  const picked = pickScan(mod)
  if (!picked) return { ok: false, error: 'plugin entry does not export scan()' }
  return { ok: true, file, picked }
}

function normalizeJsResult (result, { manifest, pluginId }) {
  const fields = manifest?.fields
  const severityMap = manifest?.severityMap
  if (Array.isArray(result)) return { ok: true, findings: normalizeFindings(result, pluginId, fields, severityMap) }
  if (isPlainObject(result)) {
    if (result.ok === false) return { ok: false, error: errText(result.error, 300) || 'plugin reported failure', findings: [] }
    if (result.findings !== undefined) {
      if (!Array.isArray(result.findings)) return { ok: false, error: 'plugin returned invalid findings (expected an array)', findings: [] }
      return { ok: true, findings: normalizeFindings(result.findings, pluginId, fields, severityMap) }
    }
    if (result.ok === true) return { ok: true, findings: [] }
  }
  return { ok: false, error: 'plugin returned an invalid scan result', findings: [] }
}

function makeCliAdapter ({ manifest, dir, home, profile, resourcesRoot }) {
  const id = manifest.id
  const values = placeholderValues({ home, profile, resourcesRoot, pluginDirPath: dir })
  const commandText = substitute(manifest.command, values)
  const argsText = (Array.isArray(manifest.args) ? manifest.args : []).filter((x) => typeof x === 'string').map((x) => substitute(x, values))
  return {
    id,
    title: manifest.name || id,
    packageName: id,
    version: manifest.version || '',
    caps: normalizeCaps(manifest.caps),
    cmd: (commandText + (argsText.length ? ' ' + argsText.join(' ') : '')).trim().slice(0, 240),
    locate: () => ({ ok: true, status: 'ok', version: manifest.version || '' }),
    scan: async ({ home: scanHome, profile: scanProfile } = {}) => {
      try {
        return await scanCliPlugin({
          manifest, dir,
          home: scanHome ?? home,
          profile: scanProfile ?? profile,
          resourcesRoot,
        })
      } catch (error) {
        return { ok: false, error: 'plugin scan failed: ' + errText(error, 240), findings: [] }
      }
    },
  }
}

async function makeJsAdapter ({ manifest, dir, home, profile, resourcesRoot }) {
  const id = manifest.id
  const loaded = await loadEntryModule(dir, manifest.entry)
  if (!loaded.ok) return { adapter: null, error: loaded.error }
  return {
    adapter: {
      id,
      title: manifest.name || id,
      packageName: id,
      version: manifest.version || '',
      caps: normalizeCaps(manifest.caps),
      cmd: 'JS 插件',
      locate: () => ({ ok: true, status: 'ok', version: manifest.version || '' }),
      scan: async ({ home: scanHome, profile: scanProfile } = {}) => {
        try {
          const h = scanHome ?? home
          const p = scanProfile ?? profile
          // 每次 scan 重新 import：改了入口 / 重装后立即生效。
          const fresh = await loadEntryModule(dir, manifest.entry)
          if (!fresh.ok) return { ok: false, error: fresh.error, findings: [] }
          const ctx = resolveContext({ home: h, profile: p })
          const scanCtx = {
            home: ctx.home,
            profile: profileNameOf(p, ctx),
            resourcesRoot: resourcesRoot || RESOURCES_ROOT,
            pluginDir: dir,
            manifest,
          }
          const result = await fresh.picked.fn.call(fresh.picked.thisArg, scanCtx)
          return normalizeJsResult(result, { manifest, pluginId: id })
        } catch (error) {
          return { ok: false, error: 'plugin scan failed: ' + errText(error, 240), findings: [] }
        }
      },
    },
    error: null,
  }
}

/* ── 适配器组装 ─────────────────────────────────────────────── */

/**
 * 读取启用且合法的用户插件，组装成内置 provider 形状的适配器。
 * 返回 { adapters: [...], errors: [{ id, error }] }。
 * 禁用插件静默跳过；非法 / JS 加载失败进 errors。
 */
export async function getUserAdapters ({ home, profile, resourcesRoot } = {}) {
  const errors = []
  const adapters = []
  const ctx = resolveContext({ home, profile })
  const base = ctx.home
  const safetyRoot = resourcesRoot || RESOURCES_ROOT
  try {
    const listing = await listInstalledPlugins({ home: base, profile, resourcesRoot: safetyRoot })
    if (!listing.ok) {
      errors.push({ id: 'plugins', error: listing.error || 'could not read plugins directory' })
      return { adapters, errors }
    }
    for (const plugin of listing.plugins) {
      if (!plugin.enabled) continue
      if (!plugin.valid) {
        errors.push({ id: plugin.id, error: (plugin.errors || []).join('; ') || 'invalid plugin' })
        continue
      }
      // 清单可能在 list 与这里之间被改过：重新读一遍并校验。
      const { manifest, errors: readErrors } = await readPluginManifest(plugin.dir)
      if (!manifest) {
        errors.push({ id: plugin.id, error: readErrors.join('; ') || 'plugin.json unreadable' })
        continue
      }
      const checked = validateManifest(manifest)
      if (!checked.ok) {
        errors.push({ id: plugin.id, error: checked.errors.join('; ') })
        continue
      }
      if (manifest.id !== basename(plugin.dir)) {
        errors.push({ id: plugin.id, error: 'manifest id "' + manifest.id + '" does not match plugin directory name "' + basename(plugin.dir) + '"' })
        continue
      }
      if (manifest.type === 'cli') {
        adapters.push(makeCliAdapter({ manifest, dir: plugin.dir, home: base, profile, resourcesRoot: safetyRoot }))
      } else {
        const made = await makeJsAdapter({ manifest, dir: plugin.dir, home: base, profile, resourcesRoot: safetyRoot })
        if (made.adapter) adapters.push(made.adapter)
        else errors.push({ id: plugin.id, error: made.error || 'JS plugin failed to load' })
      }
    }
  } catch (error) {
    errors.push({ id: 'plugins', error: errText(error, 240) })
  }
  return { adapters, errors }
}
