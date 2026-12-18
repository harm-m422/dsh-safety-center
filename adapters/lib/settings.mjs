/**
 * 安全中心设置（$DSH_HOME/safety/config.json）。
 *
 * 只有两个段落：updates（自动更新）与 autosave（自动保存工作）。
 * 读取永不抛错：文件缺失 / JSON 损坏一律回落默认值；
 * 写入走「临时文件 + rename」，避免把设置写成半截。
 */
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const DEFAULT_SETTINGS = {
  updates: { autoCheck: true, allowPrerelease: false, autoDownload: false },
  autosave: {
    enabled: false,
    intervalMinutes: 10,
    keep: 3,
    includeWorkspaceFiles: true,
    maxBytesPerSnapshot: 268435456,
    maxFileBytes: 26214400,
    minFreeBytes: 314572800,
    maxFiles: 20000,
  },
}

/** $DSH_HOME/safety/config.json */
export function settingsPath (home) {
  return join(home, 'safety', 'config.json')
}

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function pickBoolean (value, fallback) {
  return typeof value === 'boolean' ? value : fallback
}

function pickNumber (value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    if (Number.isFinite(n)) return n
  }
  return null
}

function clampInteger (value, fallback, min, max) {
  const n = pickNumber(value)
  if (n === null) return fallback
  const rounded = Math.round(n)
  if (rounded < min) return min
  if (rounded > max) return max
  return rounded
}

/**
 * 只保留已知字段，并把数字夹到合法范围；非法值回落默认值。
 * 未知字段会被丢弃（设置文件是安全中心自己的，不做透传）。
 */
export function normalizeSettings (input) {
  const raw = isPlainObject(input) ? input : {}
  const rawUpdates = isPlainObject(raw.updates) ? raw.updates : {}
  const rawAutosave = isPlainObject(raw.autosave) ? raw.autosave : {}
  const ac = DEFAULT_SETTINGS.autosave
  const up = DEFAULT_SETTINGS.updates
  return {
    updates: {
      autoCheck: pickBoolean(rawUpdates.autoCheck, up.autoCheck),
      allowPrerelease: pickBoolean(rawUpdates.allowPrerelease, up.allowPrerelease),
      autoDownload: pickBoolean(rawUpdates.autoDownload, up.autoDownload),
    },
    autosave: {
      enabled: pickBoolean(rawAutosave.enabled, ac.enabled),
      intervalMinutes: clampInteger(rawAutosave.intervalMinutes, ac.intervalMinutes, 1, 1440),
      keep: clampInteger(rawAutosave.keep, ac.keep, 1, 50),
      includeWorkspaceFiles: pickBoolean(rawAutosave.includeWorkspaceFiles, ac.includeWorkspaceFiles),
      maxBytesPerSnapshot: clampInteger(rawAutosave.maxBytesPerSnapshot, ac.maxBytesPerSnapshot, 1, Number.MAX_SAFE_INTEGER),
      maxFileBytes: clampInteger(rawAutosave.maxFileBytes, ac.maxFileBytes, 1, Number.MAX_SAFE_INTEGER),
      minFreeBytes: clampInteger(rawAutosave.minFreeBytes, ac.minFreeBytes, 1, Number.MAX_SAFE_INTEGER),
      maxFiles: clampInteger(rawAutosave.maxFiles, ac.maxFiles, 1, Number.MAX_SAFE_INTEGER),
    },
  }
}

/** 读取设置；任何错误（缺失、坏 JSON、权限）都返回默认值，不抛。 */
export function loadSettings (home) {
  let raw = {}
  try {
    const text = readFileSync(settingsPath(home), 'utf8').replace(/^\uFEFF/, '')
    const parsed = JSON.parse(text)
    if (isPlainObject(parsed)) raw = parsed
  } catch { /* 首启 / 损坏 → 默认值 */ }
  return normalizeSettings(raw)
}

/**
 * 合并 patch 后原子写入，返回合并并规范化后的完整设置。
 * updates / autosave 按段落合并（只写一个字段不会清掉同段其它字段）。
 * 写入失败会抛错（调用方需要知道设置没存下去）。
 */
export function saveSettings (home, patch) {
  const current = loadSettings(home)
  const next = isPlainObject(patch) ? patch : {}
  const merged = {
    updates: { ...current.updates, ...(isPlainObject(next.updates) ? next.updates : {}) },
    autosave: { ...current.autosave, ...(isPlainObject(next.autosave) ? next.autosave : {}) },
  }
  const settings = normalizeSettings(merged)
  const file = settingsPath(home)
  mkdirSync(dirname(file), { recursive: true })
  const tmp = file + '.tmp-' + process.pid + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
  try {
    writeFileSync(tmp, JSON.stringify(settings, null, 2) + '\n', 'utf8')
    renameSync(tmp, file)
  } catch (error) {
    try { rmSync(tmp, { force: true }) } catch { /* ignore */ }
    throw error
  }
  return settings
}
