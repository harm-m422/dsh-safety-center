/**
 * 自动更新后端（自包含，仅用 Node 内置模块）。
 *
 * 三个步骤：
 *   1. checkForUpdate  查询 GitHub Releases，挑出比当前版本更高的发布
 *   2. downloadUpdate  下载安装包 + SHA256SUMS.txt，边下边校验 SHA-256
 *   3. applyUpdate     Linux(AppImage) 写一个等待父进程退出的 sh 脚本再替换并重启；
 *                      Windows 直接拉起安装包
 *
 * 所有对外函数都不应把异常抛给调用方（除了版本比较的工具函数），
 * 失败统一返回 { ok: false, error }。调用方（server.mjs）只负责路由层。
 */
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  writeFileSync,
} from 'node:fs'
import {
  chmod,
  mkdir,
  open,
  rename,
  rm,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'

/** 未设置 SAFETY_UPDATE_FEED 时使用的 GitHub Releases 源。 */
export const DEFAULT_UPDATE_FEED =
  'https://api.github.com/repos/harm-m422/dsh-safety-center/releases?per_page=20'

const GITHUB_ACCEPT = 'application/vnd.github+json'
const USER_AGENT = 'dsh-safety-center'
const MAX_NOTES_LENGTH = 4000

/* ------------------------------------------------------------------ *
 * 版本号
 * ------------------------------------------------------------------ */

// semver-ish：三段数字核心 + 可选 prerelease + 可选 build metadata。
const VERSION_RE =
  /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z.-]+)?$/

/**
 * 解析版本号，如 "0.5.0-beta.1"、"v0.5.0"。
 * @param {string} str
 * @returns {{major:number, minor:number, patch:number, prerelease:string[], raw:string} | null}
 */
export function parseVersion (str) {
  if (typeof str !== 'string') return null
  const raw = str.trim()
  const m = VERSION_RE.exec(raw)
  if (!m) return null
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    prerelease: m[4] ? m[4].split('.') : [],
    raw,
  }
}

function toParsed (v) {
  const p = typeof v === 'string' ? parseVersion(v) : v
  if (
    !p ||
    typeof p.major !== 'number' ||
    typeof p.minor !== 'number' ||
    typeof p.patch !== 'number' ||
    !Array.isArray(p.prerelease)
  ) {
    return null
  }
  return p
}

/** 按 semver 规则比较 prerelease 标识符数组（空数组 = 正式版，大于任何预发布）。 */
function comparePrerelease (a, b) {
  if (!a.length && !b.length) return 0
  if (!a.length) return 1
  if (!b.length) return -1
  const len = Math.min(a.length, b.length)
  for (let i = 0; i < len; i++) {
    const x = a[i]
    const y = b[i]
    if (x === y) continue
    const xNum = /^\d+$/.test(x)
    const yNum = /^\d+$/.test(y)
    if (xNum && yNum) {
      const nx = BigInt(x)
      const ny = BigInt(y)
      if (nx !== ny) return nx < ny ? -1 : 1
      continue
    }
    // 数字标识符永远小于带字母的标识符
    if (xNum) return -1
    if (yNum) return 1
    return x < y ? -1 : 1
  }
  if (a.length === b.length) return 0
  return a.length < b.length ? -1 : 1
}

/**
 * 比较两个版本。返回 -1 / 0 / 1；参数可以是字符串或 parseVersion 的结果。
 * 版本号非法时抛 TypeError（这是编程错误，不是网络错误）。
 * @param {string|object} a
 * @param {string|object} b
 * @returns {-1|0|1}
 */
export function compareVersions (a, b) {
  const pa = toParsed(a)
  const pb = toParsed(b)
  if (!pa || !pb) {
    throw new TypeError(
      `版本号无法解析: ${typeof a === 'string' ? a : String(a)} / ${typeof b === 'string' ? b : String(b)}`
    )
  }
  if (pa.major !== pb.major) return pa.major < pb.major ? -1 : 1
  if (pa.minor !== pb.minor) return pa.minor < pb.minor ? -1 : 1
  if (pa.patch !== pb.patch) return pa.patch < pb.patch ? -1 : 1
  return comparePrerelease(pa.prerelease, pb.prerelease)
}

function formatVersion (parsed) {
  const core = `${parsed.major}.${parsed.minor}.${parsed.patch}`
  return parsed.prerelease.length ? `${core}-${parsed.prerelease.join('.')}` : core
}

/* ------------------------------------------------------------------ *
 * 查询更新
 * ------------------------------------------------------------------ */

function timeoutSignal (ms, fallback) {
  const n = Number(ms)
  return AbortSignal.timeout(Number.isFinite(n) && n > 0 ? n : fallback)
}

function assetUrl (asset) {
  return asset && typeof asset.browser_download_url === 'string'
    ? asset.browser_download_url
    : ''
}

/** 从发布资产里按平台挑出安装包。 */
function selectAsset (assets, platform) {
  if (platform === 'linux') {
    let list = assets.filter((a) => /\.appimage$/i.test(a.name))
    if (list.length > 1) {
      // 多个 AppImage 时优先非 arm，再优先 x86_64
      const notArm = list.filter((a) => !/(arm|aarch64)/i.test(a.name))
      if (notArm.length) list = notArm
      const x64 = list.filter((a) => /(x86_64|amd64|x64)/i.test(a.name))
      if (x64.length) list = x64
    }
    return list[0] || null
  }
  if (platform === 'win32') {
    const exes = assets.filter((a) => /\.exe$/i.test(a.name))
    return (
      exes.find((a) => /setup/i.test(a.name)) ||
      exes.find((a) => /portable/i.test(a.name)) ||
      null
    )
  }
  return null
}

function normalizeAssets (rawAssets) {
  if (!Array.isArray(rawAssets)) return []
  return rawAssets.filter(
    (a) =>
      a &&
      typeof a.name === 'string' &&
      a.name.length > 0 &&
      typeof a.browser_download_url === 'string' &&
      a.browser_download_url.length > 0
  )
}

/**
 * 查询更新源。
 * @param {object} opts
 * @param {string} opts.current 当前版本
 * @param {string} [opts.feedUrl] 覆盖默认源；否则用 SAFETY_UPDATE_FEED，再否则用 GitHub API
 * @param {string} [opts.platform]
 * @param {string} [opts.arch]
 * @param {boolean} [opts.allowPrerelease] 当前是正式版时是否接受预发布
 * @param {Function} [opts.fetchImpl]
 * @param {number} [opts.timeoutMs]
 * @returns {Promise<object>}
 */
export async function checkForUpdate ({
  current,
  feedUrl,
  platform = process.platform,
  arch = process.arch, // 保留给调用方；预发布/资产选择规则见任务约定
  allowPrerelease = false,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
} = {}) {
  const checkedAt = new Date().toISOString()
  try {
    const currentParsed = parseVersion(current)
    if (!currentParsed) throw new Error(`当前版本号无法解析: ${current}`)
    if (typeof fetchImpl !== 'function') throw new Error('fetch 不可用')

    const url = feedUrl || process.env.SAFETY_UPDATE_FEED || DEFAULT_UPDATE_FEED
    const res = await fetchImpl(url, {
      headers: {
        Accept: GITHUB_ACCEPT,
        'User-Agent': USER_AGENT,
      },
      signal: timeoutSignal(timeoutMs, 15000),
    })
    if (!res || !res.ok) {
      throw new Error(`更新源返回 HTTP ${res && res.status != null ? res.status : '错误'}`)
    }
    if (typeof res.json !== 'function') throw new Error('更新源响应不是 JSON')

    let data
    try {
      data = await res.json()
    } catch (err) {
      throw new Error(`更新源返回的 JSON 无法解析: ${err && err.message ? err.message : err}`)
    }
    const releases = Array.isArray(data)
      ? data
      : data && Array.isArray(data.releases)
        ? data.releases
        : null
    if (!releases) throw new Error('更新源返回格式不正确：需要 releases 数组')

    const currentStable = currentParsed.prerelease.length === 0
    let best = null

    for (const release of releases) {
      if (!release || typeof release !== 'object') continue
      if (release.draft === true) continue
      // 当前是正式版且未允许预发布 → 跳过预发布
      if (release.prerelease === true && !allowPrerelease && currentStable) continue

      const parsed =
        parseVersion(release.tag_name) ||
        parseVersion(release.name)
      if (!parsed) continue
      if (compareVersions(parsed, currentParsed) <= 0) continue
      if (!best || compareVersions(parsed, best.parsed) > 0) {
        best = { release, parsed }
      }
    }

    if (!best) {
      return { ok: true, current, hasUpdate: false, latest: null, checkedAt }
    }

    const release = best.release
    const assets = normalizeAssets(release.assets)
    const asset = selectAsset(assets, platform)
    const checksum = assets.find((a) => a.name.toLowerCase() === 'sha256sums.txt')

    const latest = {
      version: formatVersion(best.parsed),
      tag: typeof release.tag_name === 'string' ? release.tag_name : '',
      name: typeof release.name === 'string' ? release.name : '',
      prerelease: release.prerelease === true,
      notes:
        typeof release.body === 'string'
          ? release.body.trim().slice(0, MAX_NOTES_LENGTH)
          : '',
      htmlUrl: typeof release.html_url === 'string' ? release.html_url : '',
      publishedAt:
        typeof release.published_at === 'string' ? release.published_at : null,
      asset: asset
        ? {
            name: asset.name,
            url: assetUrl(asset),
            size: typeof asset.size === 'number' ? asset.size : null,
          }
        : null,
      checksumUrl: checksum ? assetUrl(checksum) : null,
    }

    return { ok: true, current, hasUpdate: true, latest, checkedAt }
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : String(err),
      checkedAt,
    }
  }
}

/**
 * 查找可回退到的上一版本。
 *
 * 与 checkForUpdate 相反：选当前版本以下、同一 major.minor 内最高的、带当前
 * 平台安装包和 SHA256SUMS.txt 的 release。这样 0.6.1-beta.1 的回退目标是（优先 0.6.1-beta，否则 0.6.0-beta.11）
 * 0.6.0-beta.11，不会因为中间某个 release 缺资产而跳到 0.5.x。
 *
 * @returns {Promise<object>} { ok, current, hasRollback, latest, checkedAt, error? }
 */
export async function checkForRollback ({
  current,
  feedUrl,
  platform = process.platform,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
} = {}) {
  const checkedAt = new Date().toISOString()
  try {
    const currentParsed = parseVersion(current)
    if (!currentParsed) throw new Error(`当前版本号无法解析: ${current}`)
    if (typeof fetchImpl !== 'function') throw new Error('fetch 不可用')

    const url = feedUrl || process.env.SAFETY_UPDATE_FEED || DEFAULT_UPDATE_FEED
    const res = await fetchImpl(url, {
      headers: {
        Accept: GITHUB_ACCEPT,
        'User-Agent': USER_AGENT,
      },
      signal: timeoutSignal(timeoutMs, 15000),
    })
    if (!res || !res.ok) {
      throw new Error(`更新源返回 HTTP ${res && res.status != null ? res.status : '错误'}`)
    }
    if (typeof res.json !== 'function') throw new Error('更新源响应不是 JSON')

    let data
    try {
      data = await res.json()
    } catch (err) {
      throw new Error(`更新源返回的 JSON 无法解析: ${err && err.message ? err.message : err}`)
    }
    const releases = Array.isArray(data)
      ? data
      : data && Array.isArray(data.releases)
        ? data.releases
        : null
    if (!releases) throw new Error('更新源返回格式不正确：需要 releases 数组')

    let best = null
    for (const release of releases) {
      if (!release || typeof release !== 'object') continue
      if (release.draft === true) continue
      const parsed =
        parseVersion(release.tag_name) ||
        parseVersion(release.name)
      if (!parsed) continue
      if (compareVersions(parsed, currentParsed) >= 0) continue
      if (parsed.major !== currentParsed.major || parsed.minor !== currentParsed.minor) continue
      const assets = normalizeAssets(release.assets)
      if (!selectAsset(assets, platform)) continue
      if (!assets.some((a) => a.name.toLowerCase() === 'sha256sums.txt')) continue
      if (!best || compareVersions(parsed, best.parsed) > 0) {
        best = { release, parsed }
      }
    }

    if (!best) {
      return { ok: true, current, hasRollback: false, latest: null, checkedAt }
    }

    const release = best.release
    const assets = normalizeAssets(release.assets)
    const asset = selectAsset(assets, platform)
    const checksum = assets.find((a) => a.name.toLowerCase() === 'sha256sums.txt')

    const latest = {
      version: formatVersion(best.parsed),
      tag: typeof release.tag_name === 'string' ? release.tag_name : '',
      name: typeof release.name === 'string' ? release.name : '',
      prerelease: release.prerelease === true,
      notes:
        typeof release.body === 'string'
          ? release.body.trim().slice(0, MAX_NOTES_LENGTH)
          : '',
      htmlUrl: typeof release.html_url === 'string' ? release.html_url : '',
      publishedAt:
        typeof release.published_at === 'string' ? release.published_at : null,
      asset: asset
        ? {
            name: asset.name,
            url: assetUrl(asset),
            size: typeof asset.size === 'number' ? asset.size : null,
          }
        : null,
      checksumUrl: checksum ? assetUrl(checksum) : null,
    }

    return { ok: true, current, hasRollback: true, latest, checkedAt }
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : String(err),
      checkedAt,
    }
  }
}

/* ------------------------------------------------------------------ *
 * 下载安装包
 * ------------------------------------------------------------------ */

/** 解析 SHA256SUMS.txt，返回 filename / basename → 小写 hash 的 Map。 */
function parseChecksums (text) {
  const map = new Map()
  const lineRe = /^([a-fA-F0-9]{64})[ \t]+\*?(.+)$/
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const m = lineRe.exec(line)
    if (!m) continue
    const filename = m[2].trim()
    if (!filename) continue
    const hash = m[1].toLowerCase()
    map.set(filename, hash)
    map.set(basename(filename.replace(/\\/g, '/')), hash)
  }
  return map
}

/** 把 Response.body（web ReadableStream / Node Readable / 数组）统一成异步迭代器。 */
async function * bodyChunks (body) {
  if (body && typeof body.getReader === 'function') {
    const reader = body.getReader()
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) yield value
      }
    } finally {
      try { reader.releaseLock() } catch { /* ignore */ }
    }
    return
  }
  if (body && typeof body[Symbol.asyncIterator] === 'function') {
    for await (const chunk of body) yield chunk
    return
  }
  if (body && typeof body[Symbol.iterator] === 'function') {
    for (const chunk of body) yield chunk
    return
  }
  throw new Error('无法读取更新包数据')
}

/**
 * 下载并校验安装包。校验文件缺失/无法解析/没有对应条目都拒绝安装。
 * @param {object} opts
 * @param {{ name:string, url:string, size?:number }} opts.asset
 * @param {string} opts.checksumUrl
 * @param {string} opts.version 版本（仅用于调用方/日志，不参与匹配）
 * @param {string} opts.destDir
 * @param {Function} [opts.fetchImpl]
 * @param {number} [opts.timeoutMs]
 * @returns {Promise<object>}
 */
export async function downloadUpdate ({
  asset,
  checksumUrl,
  version, // eslint-disable-line no-unused-vars
  destDir,
  fetchImpl = globalThis.fetch,
  timeoutMs = 300000,
} = {}) {
  let partPath = null
  try {
    if (!asset || typeof asset !== 'object') throw new Error('缺少更新包信息')
    if (typeof asset.name !== 'string' || !asset.name.trim()) {
      throw new Error('更新包缺少文件名')
    }
    if (
      asset.name.includes('/') ||
      asset.name.includes('\\') ||
      asset.name === '.' ||
      asset.name === '..'
    ) {
      throw new Error(`更新包文件名不安全: ${asset.name}`)
    }
    if (typeof asset.url !== 'string' || !asset.url) {
      throw new Error('更新包缺少下载地址')
    }
    if (typeof destDir !== 'string' || !destDir) throw new Error('缺少下载目录')
    if (typeof checksumUrl !== 'string' || !checksumUrl) {
      throw new Error('缺少 SHA256SUMS.txt 校验文件地址，拒绝安装未校验的更新')
    }
    if (typeof fetchImpl !== 'function') throw new Error('fetch 不可用')

    await mkdir(destDir, { recursive: true })

    // 1) 先拿校验文件。拿不到就不下载安装包。
    const sumRes = await fetchImpl(checksumUrl, {
      headers: { 'User-Agent': USER_AGENT },
      signal: timeoutSignal(timeoutMs, 300000),
    })
    if (!sumRes || !sumRes.ok) {
      throw new Error(
        `校验文件下载失败: HTTP ${sumRes && sumRes.status != null ? sumRes.status : '错误'}`
      )
    }
    if (typeof sumRes.text !== 'function') throw new Error('校验文件响应无法读取')
    const sumsText = await sumRes.text()
    const checksums = parseChecksums(sumsText)
    if (checksums.size === 0) {
      throw new Error('SHA256SUMS.txt 内容无法解析')
    }
    const expected = checksums.get(asset.name) || checksums.get(basename(asset.name))
    if (!expected) {
      throw new Error(`SHA256SUMS.txt 中没有 ${asset.name} 的校验值`)
    }

    // 2) 流式下载到 .part，同时计算 sha256。
    const res = await fetchImpl(asset.url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: timeoutSignal(timeoutMs, 300000),
    })
    if (!res || !res.ok) {
      throw new Error(
        `更新包下载失败: HTTP ${res && res.status != null ? res.status : '错误'}`
      )
    }
    if (!res.body) throw new Error('更新包下载响应为空')

    partPath = join(destDir, `${asset.name}.part`)
    const handle = await open(partPath, 'w')
    let bytes = 0
    const hash = createHash('sha256')
    try {
      for await (const chunk of bodyChunks(res.body)) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
        if (!buf.length) continue
        hash.update(buf)
        // FileHandle.write 可能短写，循环到全部写完
        let offset = 0
        while (offset < buf.length) {
          const { bytesWritten } = await handle.write(
            buf,
            offset,
            buf.length - offset,
            bytes
          )
          if (!bytesWritten) throw new Error('写入更新包失败')
          offset += bytesWritten
          bytes += bytesWritten
        }
      }
    } finally {
      await handle.close()
    }

    const actual = hash.digest('hex')
    if (actual !== expected) {
      await rm(partPath, { force: true })
      partPath = null
      return {
        ok: false,
        error: `SHA-256 校验失败: 期望 ${expected}，实际 ${actual}`,
        expected,
        actual,
      }
    }

    // 3) 校验通过才改名成正式文件。
    const finalPath = join(destDir, asset.name)
    await rename(partPath, finalPath)
    partPath = null
    if (process.platform !== 'win32') await chmod(finalPath, 0o755)

    return {
      ok: true,
      path: finalPath,
      name: asset.name,
      bytes,
      sha256: actual,
    }
  } catch (err) {
    if (partPath) {
      try { await rm(partPath, { force: true }) } catch { /* ignore */ }
    }
    return {
      ok: false,
      error: err && err.message ? err.message : String(err),
    }
  }
}

/* ------------------------------------------------------------------ *
 * 安装 / 替换
 * ------------------------------------------------------------------ */

/** POSIX 单引号转义：' → '\''。 */
export function shellQuote (value) {
  return `'${String(value).replace(/'/g, `'\\''`)}'`
}

/**
 * 生成 Linux AppImage 替换脚本。脚本等待父进程退出后：
 *   cp <file> <APPIMAGE>.new.$$ && chmod 755 ... && mv ... <APPIMAGE>
 *   ( <APPIMAGE> >/dev/null 2>&1 & )
 * 所有路径都按 POSIX 单引号规则转义；`.new.$$` 的 `$$` 故意留在单引号外以便展开成 PID。
 * 导出是为了让测试可以只检验脚本生成，不真的执行安装。
 * @param {{ file:string, appImage:string, parentPid:number|string }} opts
 * @returns {string}
 */
export function buildAppImageHelper ({ file, appImage, parentPid }) {
  if (typeof file !== 'string' || !file) {
    throw new TypeError('buildAppImageHelper 需要 file')
  }
  if (typeof appImage !== 'string' || !appImage) {
    throw new TypeError('buildAppImageHelper 需要 appImage')
  }
  const pid = Number(parentPid)
  if (!Number.isInteger(pid) || pid <= 0) {
    throw new TypeError('buildAppImageHelper 需要有效的 parentPid')
  }
  const source = shellQuote(file)
  const target = shellQuote(appImage)
  const staged = `${target}".new.$$"`
  return [
    '#!/bin/sh',
    `while kill -0 ${pid} 2>/dev/null; do sleep 0.3; done`,
    `cp ${source} ${staged} && chmod 755 ${staged} && mv ${staged} ${target}`,
    `( ${target} >/dev/null 2>&1 & )`,
    '',
  ].join('\n')
}

/**
 * 调度安装。不在这里杀父进程：server 路由会在确认 APPIMAGE 存在后自行退出。
 * @param {object} opts
 * @param {string} opts.file 已下载好的更新文件
 * @param {string} [opts.assetName]
 * @param {string} [opts.platform]
 * @param {object} [opts.env]
 * @param {number} [opts.parentPid]
 * @param {number} [opts.now]
 * @returns {object}
 */
export function applyUpdate ({
  file,
  assetName, // eslint-disable-line no-unused-vars
  platform = process.platform,
  env = process.env,
  parentPid = process.ppid,
  now = Date.now(),
} = {}) {
  if (platform === 'linux') {
    try {
      const appImage = env && env.APPIMAGE
      if (!appImage) {
        return {
          ok: false,
          error: '当前不是 AppImage 运行，无法自动安装；请从发布页下载安装包',
        }
      }
      if (typeof file !== 'string' || !file) {
        return { ok: false, error: '缺少已下载的更新文件' }
      }
      if (!existsSync('/bin/sh')) {
        return { ok: false, error: '找不到 /bin/sh，无法调度更新安装' }
      }

      const script = buildAppImageHelper({ file, appImage, parentPid })
      const baseDir = (env && env.SAFETY_UPDATE_TMP) || tmpdir()
      const stamp = Number.isFinite(Number(now)) ? Number(now) : Date.now()
      const scriptPath = join(
        baseDir,
        `dsh-safety-update-${stamp}-${process.pid}.sh`
      )
      mkdirSync(baseDir, { recursive: true })
      writeFileSync(scriptPath, script, { mode: 0o755 })
      chmodSync(scriptPath, 0o755)

      const child = spawn('/bin/sh', [scriptPath], {
        detached: true,
        stdio: 'ignore',
      })
      // spawn 的异步错误不能变成未捕获异常；真正的安装结果由新 AppImage 接管。
      child.on('error', () => {})
      child.unref()

      return {
        ok: true,
        scheduled: true,
        script: scriptPath,
        newFile: file,
        target: appImage,
        parentPid,
      }
    } catch (err) {
      return {
        ok: false,
        error: err && err.message ? err.message : String(err),
      }
    }
  }

  if (platform === 'win32') {
    try {
      if (typeof file !== 'string' || !file) {
        return { ok: false, error: '缺少已下载的更新文件' }
      }
      if (!existsSync(file)) {
        return { ok: false, error: `找不到更新安装包: ${file}` }
      }
      const child = spawn(file, [], {
        detached: true,
        windowsHide: false,
        stdio: 'ignore',
      })
      child.on('error', () => {})
      child.unref()
      return { ok: true, scheduled: true, started: true }
    } catch (err) {
      return {
        ok: false,
        error: err && err.message ? err.message : String(err),
      }
    }
  }

  return { ok: false, error: '不支持自动安装的平台' }
}
