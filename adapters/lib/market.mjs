/**
 * 插件市场：读取市场索引（远程优先，失败回退随包索引）、安装/卸载/启用禁用用户插件。
 * 所有安装文件先写临时目录、校验 manifest 与 sha256，再原子 rename 到 plugins/<id>。
 */
import { readFile, readdir, mkdir, writeFile, rename, rm, stat, lstat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, resolve, dirname, basename, relative, sep } from 'node:path'
import { createHash } from 'node:crypto'
import {
  pluginDir, pluginTrashDir, readPluginState, writePluginState, validateManifest, PLUGIN_ID_RE,
} from './plugins.mjs'

export const DEFAULT_MARKET_URL = 'https://raw.githubusercontent.com/harm-m422/dsh-safety-center/main/marketplace/index.json'
const INDEX_TTL_MS = 5 * 60 * 1000
const MAX_INDEX_BYTES = 512 * 1024
const MAX_FILE_BYTES = 2 * 1024 * 1024
const MAX_TOTAL_BYTES = 4 * 1024 * 1024
const MAX_FILES = 100
let remoteCache = { url: '', at: 0, entries: null, updatedAt: null }

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v)
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-')

function inside (base, target) {
  const rel = relative(base, target)
  return rel === '' || (!rel.startsWith('..') && !rel.startsWith('/') && !rel.startsWith('\\'))
}

function badPath (relPath) {
  return typeof relPath !== 'string' || relPath === '' || relPath.startsWith('/') || relPath.startsWith('\\') || relPath.split(/[\\/]/).includes('..')
}

function allowUrl (url) {
  try {
    const u = new URL(url)
    if (u.protocol === 'https:') return true
    if (u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '::1')) return true
  } catch { /* ignore */ }
  return false
}

async function readBundledIndex (resourcesRoot) {
  const file = resolve(resourcesRoot, 'marketplace', 'index.json')
  const data = JSON.parse(await readFile(file, 'utf8'))
  return { entries: Array.isArray(data.plugins) ? data.plugins : [], updatedAt: data.updatedAt || null }
}

function normalizeIndex (data) {
  if (!isObj(data) || !Array.isArray(data.plugins)) throw new Error('市场索引格式不正确（需要 plugins 数组）')
  const entries = []
  for (const raw of data.plugins) {
    if (!isObj(raw) || typeof raw.id !== 'string' || !PLUGIN_ID_RE.test(raw.id)) continue
    entries.push({
      id: raw.id,
      name: typeof raw.name === 'string' ? raw.name : raw.id,
      version: typeof raw.version === 'string' ? raw.version : '',
      description: typeof raw.description === 'string' ? raw.description : '',
      author: typeof raw.author === 'string' ? raw.author : '',
      homepage: typeof raw.homepage === 'string' ? raw.homepage : '',
      license: typeof raw.license === 'string' ? raw.license : '',
      type: raw.type === 'js' ? 'js' : raw.type === 'cli' ? 'cli' : '',
      tags: Array.isArray(raw.tags) ? raw.tags.filter((x) => typeof x === 'string').slice(0, 12) : [],
      risk: ['low', 'medium', 'high'].includes(raw.risk) ? raw.risk : 'medium',
      bundled: typeof raw.bundled === 'string' ? raw.bundled : null,
      manifest: isObj(raw.manifest) ? raw.manifest : null,
      files: Array.isArray(raw.files) ? raw.files : [],
      source: 'remote',
    })
  }
  return { entries, updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null }
}

/** 读取市场索引：先远程（可缓存），失败回退随包 marketplace/index.json。 */
export async function getMarketIndex ({
  resourcesRoot, indexUrl = process.env.SAFETY_PLUGIN_MARKET_URL || DEFAULT_MARKET_URL,
  refresh = false, fetchImpl = fetch, timeoutMs = 8000,
} = {}) {
  const root = resourcesRoot || resolve('.')
  let remoteError = null
  try {
    if (!refresh && remoteCache.entries && remoteCache.url === indexUrl && Date.now() - remoteCache.at < INDEX_TTL_MS) {
      return { ok: true, source: 'remote', entries: remoteCache.entries, updatedAt: remoteCache.updatedAt, error: null }
    }
    const res = await fetchImpl(indexUrl, {
      headers: { accept: 'application/json', 'user-agent': 'dsh-safety-center' },
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res || !res.ok) throw new Error('市场索引 HTTP ' + (res && res.status))
    const text = await res.text()
    if (text.length > MAX_INDEX_BYTES) throw new Error('市场索引过大')
    const parsed = normalizeIndex(JSON.parse(text))
    remoteCache = { url: indexUrl, at: Date.now(), entries: parsed.entries, updatedAt: parsed.updatedAt }
    return { ok: true, source: 'remote', entries: parsed.entries, updatedAt: parsed.updatedAt, error: null }
  } catch (error) {
    remoteError = String(error?.message ?? error).slice(0, 200)
  }
  try {
    const bundled = await readBundledIndex(root)
    const parsed = normalizeIndex({ plugins: bundled.entries, updatedAt: bundled.updatedAt })
    for (const e of parsed.entries) e.source = 'bundled'
    return { ok: true, source: 'bundled', entries: parsed.entries, updatedAt: parsed.updatedAt, error: remoteError }
  } catch (error) {
    return { ok: false, source: 'none', entries: [], updatedAt: null, error: remoteError || String(error?.message ?? error).slice(0, 200) }
  }
}

async function copyDirSafe (src, dest, budget) {
  const st = await lstat(src)
  if (st.isSymbolicLink()) throw new Error('插件源目录包含符号链接，已拒绝')
  if (st.isDirectory()) {
    const entries = await readdir(src, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name === '_meta.json') continue
      budget.files += 1
      if (budget.files > MAX_FILES) throw new Error('插件文件数超过上限')
      await copyDirSafe(join(src, entry.name), join(dest, entry.name), budget)
    }
  } else if (st.isFile()) {
    const size = st.size
    budget.bytes += size
    if (size > MAX_FILE_BYTES || budget.bytes > MAX_TOTAL_BYTES) throw new Error('插件文件过大（超过大小上限）')
    await mkdir(dirname(dest), { recursive: true })
    const buf = await readFile(src)
    await writeFile(dest, buf)
  }
}

async function downloadFile (url, dest, expectedSha, fetchImpl = fetch) {
  if (!allowUrl(url)) throw new Error('只允许 https 下载（或本机测试用 http://127.0.0.1）')
  if (typeof expectedSha !== 'string' || !/^[0-9a-fA-F]{64}$/.test(expectedSha)) throw new Error('远程插件文件必须提供 sha256')
  const res = await fetchImpl(url, { headers: { 'user-agent': 'dsh-safety-center' }, signal: AbortSignal.timeout(30000) })
  if (!res || !res.ok) throw new Error('下载失败：HTTP ' + (res && res.status))
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length > MAX_FILE_BYTES) throw new Error('插件文件超过大小上限')
  if (sha256(buf) !== expectedSha.toLowerCase()) throw new Error('sha256 校验失败：' + url)
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, buf)
  return buf.length
}

/** 从市场条目安装。entry 必须来自 getMarketIndex()（不要信任客户端直接传的 manifest）。 */
export async function installFromMarket ({ home, entry, resourcesRoot, fetchImpl = fetch, indexUrl } = {}) {
  try {
    if (!isObj(entry) || typeof entry.id !== 'string' || !PLUGIN_ID_RE.test(entry.id)) return { ok: false, error: '市场条目 id 不合法' }
    const pluginsRoot = pluginDir(home)
    const target = join(pluginsRoot, entry.id)
    if (existsSync(target)) return { ok: false, error: '插件已安装：' + entry.id + '（先卸载再装）' }
    await mkdir(pluginsRoot, { recursive: true })
    const tmp = join(pluginsRoot, '.tmp-' + entry.id + '-' + Date.now())
    await mkdir(tmp, { recursive: true })
    let manifest = null
    try {
      if (entry.bundled) {
        if (badPath(entry.bundled)) throw new Error('bundled 路径不合法')
        const root = resolve(resourcesRoot || '.', 'marketplace')
        const source = resolve(root, entry.bundled)
        if (!inside(root, source)) throw new Error('bundled 路径越界')
        if (!existsSync(source)) throw new Error('随包插件不存在：' + entry.bundled)
        await copyDirSafe(source, tmp, { files: 0, bytes: 0 })
        const mf = JSON.parse(await readFile(join(tmp, 'plugin.json'), 'utf8'))
        const v = validateManifest(mf)
        if (!v.ok) throw new Error('插件清单无效：' + v.errors.join('; '))
        if (mf.id !== entry.id) throw new Error('插件清单 id 与市场条目不匹配')
        manifest = mf
      } else if (entry.manifest && Array.isArray(entry.files)) {
        // 远程条目：manifest 内联 + 文件 sha256 固定
        manifest = entry.manifest
        const v = validateManifest(manifest)
        if (!v.ok) throw new Error('插件清单无效：' + v.errors.join('; '))
        if (manifest.id !== entry.id) throw new Error('插件清单 id 与市场条目不匹配')
        await writeFile(join(tmp, 'plugin.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8')
        let total = 0
        for (const file of entry.files) {
          if (!isObj(file) || badPath(file.path)) throw new Error('插件文件路径不合法')
          const dest = resolve(tmp, file.path)
          if (!inside(tmp, dest)) throw new Error('插件文件路径越界')
          const bytes = await downloadFile(file.url, dest, file.sha256, fetchImpl)
          total += bytes
          if (total > MAX_TOTAL_BYTES) throw new Error('插件总大小超过上限')
        }
        if (manifest.type === 'js' && !existsSync(join(tmp, manifest.entry || 'index.mjs'))) throw new Error('JS 插件缺少入口文件')
      } else {
        throw new Error('市场条目不完整（需要 bundled 或 manifest+files）')
      }
      const meta = {
        installedFrom: entry.bundled ? 'bundled' : 'market', entryId: entry.id,
        installedAt: new Date().toISOString(), version: manifest.version || entry.version || '',
      }
      await writeFile(join(tmp, '_meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8')
      await rename(tmp, target)
      return { ok: true, id: entry.id, entry, manifest }
    } catch (error) {
      try { await rm(tmp, { recursive: true, force: true }) } catch { /* ignore */ }
      throw error
    }
  } catch (error) {
    return { ok: false, error: String(error?.message ?? error).slice(0, 300) }
  }
}

export async function uninstallPlugin ({ home, id } = {}) {
  try {
    if (typeof id !== 'string' || !PLUGIN_ID_RE.test(id)) return { ok: false, error: '插件 id 不合法' }
    const dir = join(pluginDir(home), id)
    if (!existsSync(dir)) return { ok: false, error: '插件未安装' }
    const trashRoot = pluginTrashDir(home)
    await mkdir(trashRoot, { recursive: true })
    const target = join(trashRoot, id + '-' + stamp())
    await rename(dir, target)
    // 从 disabled 列表移除
    const state = readPluginState(home)
    if (state.disabled.includes(id)) await writePluginState(home, { version: 1, disabled: state.disabled.filter((x) => x !== id) })
    return { ok: true, trash: target }
  } catch (error) {
    return { ok: false, error: String(error?.message ?? error).slice(0, 300) }
  }
}

export async function setPluginEnabled ({ home, id, enabled } = {}) {
  try {
    if (typeof id !== 'string' || !PLUGIN_ID_RE.test(id)) return { ok: false, error: '插件 id 不合法' }
    if (!existsSync(join(pluginDir(home), id))) return { ok: false, error: '插件未安装' }
    const state = readPluginState(home)
    const disabled = new Set(state.disabled || [])
    if (enabled === false) disabled.add(id); else disabled.delete(id)
    const next = await writePluginState(home, { version: 1, disabled: [...disabled] })
    return { ok: true, state: next }
  } catch (error) {
    return { ok: false, error: String(error?.message ?? error).slice(0, 300) }
  }
}

export { allowUrl, badPath }
