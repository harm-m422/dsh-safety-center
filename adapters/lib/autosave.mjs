/**
 * 自动保存工作模式（v0.5.0-beta.1）。
 *
 * 定时把 DSH 工作区文件 + workspace/profile 配置做成增量快照，
 * 存在 $DSH_HOME/safety/autosave/<YYYYMMDD-HHmmss>[-n]/ 。
 *
 * 设计要点：
 *   - 快照先写进 `<id>.partial`，meta.json 落盘后整体 rename；中途失败不会留下半截快照。
 *   - 与上一个快照里 size + mtimeMs 完全一致的文件用硬链接（不占新空间），
 *     链接失败（EXDEV/EPERM/ENOENT）回退普通复制，并保留源 mtime。
 *   - 上限：maxFileBytes 单文件跳过；maxFiles / maxBytesPerSnapshot 命中即停并标 partial。
 *     其中 maxBytesPerSnapshot 统计的是「本次新复制的字节」（硬链接不占空间，不计入）。
 *   - 保留：只清理 autosave 根目录下、名字符合快照格式且带 meta.json 的目录，其余一律不碰。
 */
import * as fsp from 'node:fs/promises'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { loadSettings, normalizeSettings } from './settings.mjs'
import { detectProfile } from './runtime.mjs'

/** 快照遍历时整个目录跳过的名字。 */
export const EXCLUDED_DIRS = [
  'node_modules', '.git', '.hg', '.svn', 'dist', 'build', 'out', 'coverage', 'target',
  '.venv', 'venv', '__pycache__', '.cache', '.next', '.vite', '.turbo', '.pnpm-store',
]
const EXCLUDED_SET = new Set(EXCLUDED_DIRS)
const PROFILE_FILES = ['package.json', 'cordis.patch.yml', 'cordis.yml']
const SNAPSHOT_RE = /^\d{8}-\d{6}(-\d+)?$/

const snapshotRoot = (home) => join(home, 'safety', 'autosave')

const errorMessage = (error) => (error && error.message ? String(error.message) : String(error))

const pad2 = (n) => String(n).padStart(2, '0')

/** 本地时间 YYYYMMDD-HHmmss。 */
function localStamp (date) {
  return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}-` +
    `${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
}

function toDate (value) {
  const date = value instanceof Date ? value : new Date(value)
  return Number.isFinite(date.getTime()) ? date : new Date()
}

/** 工作区 id → 目录名：UUID 原样保留，含路径分隔符/保留名的 id 做转义。 */
function safeSegment (value) {
  const text = String(value)
  if (!text || text === '.' || text === '..') return 'ws_' + Buffer.from(text || 'empty').toString('hex')
  return encodeURIComponent(text)
}

/** rel 统一用 '/' 记录；落到磁盘时再按平台拼。 */
function joinRel (base, rel) {
  return join(base, ...String(rel).split('/'))
}

async function pathExists (p) {
  try {
    await fsp.access(p)
    return true
  } catch {
    return false
  }
}

/**
 * 读 `<home>/storages/workspace.json` 里的工作区列表。
 * 只接受绝对路径；文件缺失 / 坏 JSON 返回 []。同步函数，方便调用方直接渲染。
 */
export function listWorkspaces (home) {
  let data
  try {
    const text = readFileSync(join(home, 'storages', 'workspace.json'), 'utf8').replace(/^\uFEFF/, '')
    data = JSON.parse(text)
  } catch {
    return []
  }
  const table = data?.tables?.workspaces
  if (!table || typeof table !== 'object' || Array.isArray(table)) return []
  const out = []
  for (const [id, ws] of Object.entries(table)) {
    if (!ws || typeof ws !== 'object') continue
    const wsPath = ws.path
    if (typeof wsPath !== 'string' || !isAbsolute(wsPath)) continue
    let exists = false
    try { exists = statSync(wsPath).isDirectory() } catch { exists = false }
    out.push({
      id,
      title: typeof ws.title === 'string' && ws.title ? ws.title : basename(wsPath),
      path: wsPath,
      exists,
    })
  }
  return out
}

/** 现有快照目录名（带 meta.json），按名字倒序 = 新→旧。 */
async function listSnapshotDirs (root) {
  const entries = await fsp.readdir(root, { withFileTypes: true })
  const names = []
  for (const entry of entries) {
    if (!entry.isDirectory() || !SNAPSHOT_RE.test(entry.name)) continue
    if (await pathExists(join(root, entry.name, 'meta.json'))) names.push(entry.name)
  }
  return names.sort().reverse()
}

/** 找最近一个可用的旧快照（meta.json 损坏就继续往前找）。 */
async function findPreviousSnapshot (root, currentId) {
  let names
  try {
    names = await listSnapshotDirs(root)
  } catch {
    return null
  }
  for (const name of names) {
    if (name === currentId) continue
    const dir = join(root, name)
    try {
      const text = await fsp.readFile(join(dir, 'meta.json'), 'utf8')
      const meta = JSON.parse(text.replace(/^\uFEFF/, ''))
      if (!meta || typeof meta !== 'object' || !meta.files || typeof meta.files !== 'object') continue
      return { dir, meta }
    } catch { /* 损坏 / 消失 → 试更旧的 */ }
  }
  return null
}

/**
 * 创建一次快照。永不抛错。
 * @returns {{ok:true,id:string,dir:string,files:number,bytesTotal:number,bytesLinked:number,bytesCopied:number,partial:boolean,kept:number,pruned:number,reason:string}|{ok:false,error?:string,skipped?:boolean,reason?:string}}
 */
export async function runAutosave ({
  home,
  profile,
  reason = 'manual',
  version = '',
  now = new Date(),
  settings,
  deps = {},
} = {}) {
  let partialDir = null
  try {
    if (typeof home !== 'string' || home === '') return { ok: false, error: '缺少 DSH_HOME' }
    reason = typeof reason === 'string' && reason !== '' ? reason : 'manual'
    const auto = (settings ? normalizeSettings(settings) : loadSettings(home)).autosave

    // 定时任务在关闭时不动手；手动 / 更新前快照始终允许。
    if (!auto.enabled && reason === 'auto') return { ok: false, skipped: true, reason: 'disabled' }

    const root = snapshotRoot(home)
    await fsp.mkdir(root, { recursive: true })

    // 磁盘保护：剩余空间不足直接拒绝，不创建任何快照目录。
    const statfs = typeof deps.statfs === 'function' ? deps.statfs : fsp.statfs
    let freeBytes
    try {
      const info = await statfs(root)
      const available = Number(info?.bavail ?? info?.bfree)
      const blockSize = Number(info?.bsize ?? info?.frsize)
      if (!Number.isFinite(available) || !Number.isFinite(blockSize)) throw new Error('statfs 返回值无效')
      freeBytes = available * blockSize
    } catch (error) {
      return { ok: false, error: '无法读取磁盘剩余空间：' + errorMessage(error) }
    }
    if (freeBytes < auto.minFreeBytes) {
      return { ok: false, error: `磁盘剩余空间不足：可用 ${freeBytes} 字节，至少需要 ${auto.minFreeBytes} 字节` }
    }

    // profile：参数像路径就按路径，否则是 home/profiles/<name>；没给就探测。
    const profileLabel = typeof profile === 'string' && profile !== '' ? profile : detectProfile(home)
    const profileDir = /[\\/]/.test(profileLabel)
      ? resolve(home, profileLabel)
      : join(home, 'profiles', profileLabel)

    // 占住快照目录名：<stamp>、<stamp>-1、<stamp>-2 ...
    const date = toDate(now)
    const stamp = localStamp(date)
    let id = null
    for (let i = 0; i < 1000; i++) {
      const candidate = i === 0 ? stamp : `${stamp}-${i}`
      const candidateDir = join(root, candidate)
      const candidatePartial = candidateDir + '.partial'
      if ((await pathExists(candidateDir)) || (await pathExists(candidatePartial))) continue
      try {
        await fsp.mkdir(candidatePartial)
      } catch (error) {
        if (error?.code === 'EEXIST') continue
        throw error
      }
      id = candidate
      partialDir = candidatePartial
      break
    }
    if (!id) throw new Error('无法分配快照目录名')
    const tmpDir = partialDir
    const snapDir = join(root, id)

    // 配置：workspace.json + profile 的三份核心文件，原样复制（含可能的 BOM，便于恢复）。
    const configDir = join(tmpDir, 'config')
    await fsp.mkdir(configDir, { recursive: true })
    let workspaceJson = false
    try {
      await fsp.copyFile(join(home, 'storages', 'workspace.json'), join(configDir, 'workspace.json'))
      workspaceJson = true
    } catch { /* 没有 workspace.json 也照样存工作区文件 */ }
    const profileFiles = []
    for (const name of PROFILE_FILES) {
      try {
        await fsp.mkdir(join(configDir, 'profile'), { recursive: true })
        await fsp.copyFile(join(profileDir, name), join(configDir, 'profile', name))
        profileFiles.push(name)
      } catch { /* 不存在 / 不可读 → 跳过 */ }
    }

    const workspaces = listWorkspaces(home)
    const files = {}
    const stats = {
      files: 0,
      bytesTotal: 0,
      bytesLinked: 0,
      bytesCopied: 0,
      filesSkipped: 0,
      bytesSkipped: 0,
      partial: false,
      excludes: [...EXCLUDED_DIRS],
    }

    if (auto.includeWorkspaceFiles) {
      const prev = await findPreviousSnapshot(root, id)
      let stopped = false
      for (const ws of workspaces) {
        if (stopped) break
        if (!ws.exists) continue
        const safeId = safeSegment(ws.id)
        const destWsDir = join(tmpDir, 'workspaces', safeId)
        const prevWsDir = prev ? join(prev.dir, 'workspaces', safeId) : null
        // 迭代式 DFS；只从 readdir 名字往下拼，不信任/不跟随路径外的任何东西。
        const stack = [{ dir: ws.path, rel: '' }]
        while (stack.length > 0 && !stopped) {
          const current = stack.pop()
          let entries
          try {
            entries = await fsp.readdir(current.dir, { withFileTypes: true })
          } catch {
            stats.partial = true
            continue
          }
          entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
          for (const entry of entries) {
            if (stopped) break
            const name = entry.name
            if (entry.isSymbolicLink()) continue
            const rel = current.rel ? current.rel + '/' + name : name
            if (entry.isDirectory()) {
              if (EXCLUDED_SET.has(name)) continue
              stack.push({ dir: join(current.dir, name), rel })
              continue
            }
            if (!entry.isFile()) continue
            if (stats.files >= auto.maxFiles) {
              stats.partial = true
              stopped = true
              break
            }
            let st
            try {
              st = await fsp.stat(join(current.dir, name))
            } catch { continue }
            if (st.size > auto.maxFileBytes) {
              stats.filesSkipped++
              stats.bytesSkipped += st.size
              continue
            }
            const key = ws.id + ':' + rel
            const dest = joinRel(destWsDir, rel)
            const previous = prev?.meta?.files?.[key]
            let linked = false
            if (prevWsDir && previous && previous.size === st.size && previous.mtimeMs === st.mtimeMs) {
              try {
                await fsp.mkdir(dirname(dest), { recursive: true })
                await fsp.link(joinRel(prevWsDir, rel), dest)
                linked = true
              } catch { linked = false /* EXDEV/EPERM/ENOENT → 走复制 */ }
            }
            if (!linked) {
              // 上限只卡「新复制的字节」；硬链接几乎不占空间，不计入。
              if (stats.bytesCopied + st.size > auto.maxBytesPerSnapshot) {
                stats.partial = true
                stopped = true
                break
              }
              try {
                await fsp.mkdir(dirname(dest), { recursive: true })
                await fsp.copyFile(join(current.dir, name), dest)
                const when = new Date(st.mtimeMs)
                try { await fsp.utimes(dest, when, when) } catch { /* mtime 失败不算丢文件 */ }
              } catch {
                stats.filesSkipped++
                stats.bytesSkipped += st.size
                stats.partial = true
                continue
              }
            }
            stats.files++
            stats.bytesTotal += st.size
            if (linked) stats.bytesLinked += st.size
            else stats.bytesCopied += st.size
            files[key] = { size: st.size, mtimeMs: st.mtimeMs }
          }
        }
      }
    }

    const meta = {
      id,
      at: date.toISOString(),
      reason,
      version: typeof version === 'string' ? version : String(version ?? ''),
      profile: profileLabel,
      home,
      workspaces,
      files,
      stats,
      config: { workspaceJson, profileFiles },
    }
    await fsp.writeFile(join(tmpDir, 'meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8')
    await fsp.rename(tmpDir, snapDir)
    partialDir = null

    // 保留策略：只删 autosave 根下、带 meta.json 且名字像快照的目录，由新到旧保留 keep 个。
    let kept = 0
    let pruned = 0
    const prunedIds = []
    try {
      const snapshots = await listSnapshotDirs(root)
      for (const name of snapshots.slice(auto.keep)) {
        try {
          await fsp.rm(join(root, name), { recursive: true, force: true })
          pruned++
          prunedIds.push(name)
        } catch { /* 删不掉就留着，下次再试 */ }
      }
      kept = snapshots.length - pruned
    } catch { /* 清理失败不影响快照本身 */ }

    return {
      ok: true,
      id,
      dir: snapDir,
      files: stats.files,
      bytesTotal: stats.bytesTotal,
      bytesLinked: stats.bytesLinked,
      bytesCopied: stats.bytesCopied,
      partial: stats.partial,
      kept,
      pruned,
      prunedIds,
      reason,
    }
  } catch (error) {
    if (partialDir) {
      try { await fsp.rm(partialDir, { recursive: true, force: true }) } catch { /* ignore */ }
    }
    return { ok: false, error: errorMessage(error) }
  }
}

/** 快照摘要列表，最新在前。同步函数，调用方 await 也没问题。 */
export function listSnapshots (home) {
  const root = snapshotRoot(home)
  let names
  try {
    names = readdirSync(root, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && SNAPSHOT_RE.test(entry.name))
      .map((entry) => entry.name)
      .sort()
      .reverse()
  } catch {
    return []
  }
  const out = []
  for (const name of names) {
    try {
      const meta = JSON.parse(readFileSync(join(root, name, 'meta.json'), 'utf8').replace(/^\uFEFF/, ''))
      if (!meta || typeof meta !== 'object') continue
      const stats = meta.stats && typeof meta.stats === 'object' ? meta.stats : {}
      out.push({
        id: typeof meta.id === 'string' && meta.id ? meta.id : name,
        at: typeof meta.at === 'string' ? meta.at : null,
        reason: typeof meta.reason === 'string' ? meta.reason : '',
        files: Number.isFinite(stats.files) ? stats.files : 0,
        bytesTotal: Number.isFinite(stats.bytesTotal) ? stats.bytesTotal : 0,
        partial: stats.partial === true,
        version: typeof meta.version === 'string' ? meta.version : '',
      })
    } catch { /* 坏 meta 跳过 */ }
  }
  return out
}

/** 自动保存的当前状态；last 为最新快照摘要或 null。 */
export function getAutosaveStatus ({ home, settings } = {}) {
  const auto = (settings ? normalizeSettings(settings) : loadSettings(home)).autosave
  const snapshots = listSnapshots(home)
  return {
    enabled: auto.enabled === true,
    intervalMinutes: auto.intervalMinutes,
    keep: auto.keep,
    count: snapshots.length,
    last: snapshots[0] || null,
  }
}

/**
 * 定时器：启动后先等一个 interval 再跑（不立即跑），跑完再排下一次；
 * 同一时刻只跑一个；设置关闭 / stop 后不再排。setTimeout 可注入方便测试。
 */
export function createScheduler ({
  home,
  getSettings,
  log = () => {},
  setTimeoutImpl = setTimeout,
  clearTimeoutImpl = clearTimeout,
  run = runAutosave,
} = {}) {
  let timer = null
  let running = false
  let stopped = true
  let generation = 0

  function clearTimer () {
    if (timer !== null && timer !== undefined) {
      try { clearTimeoutImpl(timer) } catch { /* ignore */ }
    }
    timer = null
  }

  function readSettings () {
    try {
      const value = getSettings()
      if (value && typeof value.then === 'function') return value
      return Promise.resolve(value)
    } catch (error) {
      return Promise.reject(error)
    }
  }

  function schedule () {
    clearTimer()
    const myGeneration = ++generation
    const apply = (settings) => {
      if (stopped || myGeneration !== generation) return
      if (!settings || !settings.autosave || settings.autosave.enabled !== true) return
      if (running) return
      const minutes = Number(settings.autosave.intervalMinutes)
      const ms = (Number.isFinite(minutes) && minutes > 0 ? minutes : 10) * 60000
      timer = setTimeoutImpl(() => {
        timer = null
        if (stopped || myGeneration !== generation) return undefined
        return tick()
      }, ms)
      if (timer && typeof timer.unref === 'function') timer.unref()
    }
    let value
    try {
      value = getSettings()
    } catch (error) {
      log('读取设置失败：' + errorMessage(error))
      return
    }
    if (value && typeof value.then === 'function') {
      value.then(apply).catch((error) => { log('读取设置失败：' + errorMessage(error)) })
    } else {
      apply(value)
    }
  }

  async function tick () {
    if (running || stopped) return
    running = true
    try {
      const settings = await readSettings()
      if (!settings || !settings.autosave || settings.autosave.enabled !== true) return
      const result = await run({ home, reason: 'auto', settings })
      log(result && result.ok ? `快照 ${result.id} 完成（${result.files} 个文件）` : `快照未完成：${result?.error || result?.reason || 'unknown'}`)
    } catch (error) {
      log('快照失败：' + errorMessage(error))
    } finally {
      running = false
      if (!stopped) schedule()
    }
  }

  return {
    start () {
      stopped = false
      schedule()
    },
    stop () {
      stopped = true
      generation++
      clearTimer()
    },
    reschedule () {
      if (stopped) return
      schedule()
    },
  }
}
