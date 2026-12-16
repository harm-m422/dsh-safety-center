/** 发现并加载 adapters/providers/ 下所有 provider 适配器。 */
import { readdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const DIR = dirname(fileURLToPath(import.meta.url))
const SKIP = new Set(['contract.mjs', '_TEMPLATE.mjs', 'index.mjs'])
let cache = null

export async function loadProviders() {
  if (cache) return cache
  const files = (await readdir(DIR)).filter((f) => f.endsWith('.mjs') && !SKIP.has(f) && !f.startsWith('_')).sort()
  const mods = []
  for (const f of files) {
    try {
      const m = await import(pathToFileURL(join(DIR, f)).href)
      if (m.id && typeof m.scan === 'function') mods.push(m)
      else console.error('[providers] skip', f, '(not a provider adapter)')
    } catch (error) {
      console.error('[providers] failed to import', f, error?.message ?? error)
    }
  }
  cache = mods
  return mods
}

function withTimeout(promise, ms) {
  let timer
  const t = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout after ' + ms + 'ms')), ms) })
  return Promise.race([promise, t]).finally(() => clearTimeout(timer))
}

/** 同时跑所有 provider 的 scan；单个失败/超时不影响其它。 */
export async function scanAll({ home, profile, timeoutMs = 45000 } = {}) {
  const mods = await loadProviders()
  return Promise.all(mods.map(async (m) => {
    const started = Date.now()
    const base = { id: m.id, title: m.title || m.id, packageName: m.packageName || m.id, caps: m.caps || [], cmd: m.cmd || m.packageName || m.id }
    let where = { ok: false, status: 'missing' }
    try { where = m.locate ? m.locate({ home, profile }) : { ok: true } } catch (error) { where = { ok: false, status: 'broken', reason: String(error?.message ?? error) } }
    if (!where || where.ok === false) {
      return { ...base, version: where?.version || '', status: where?.status || 'missing', findings: [], error: where?.reason || null, ms: Date.now() - started }
    }
    try {
      const r = await withTimeout(m.scan({ home, profile }), timeoutMs)
      const failed = !!(r && r.ok === false)
      return {
        ...base,
        version: where.version || '',
        status: failed ? 'error' : (where.status || 'ok'),
        findings: r?.findings || [],
        error: failed ? (r.error || 'scan failed') : null,
        ms: Date.now() - started,
      }
    } catch (error) {
      return { ...base, version: where.version || '', status: 'error', findings: [], error: String(error?.message ?? error), ms: Date.now() - started }
    }
  }))
}

export async function planAll({ home, profile, timeoutMs = 20000 } = {}) {
  const mods = await loadProviders()
  const withPlan = mods.filter((m) => typeof m.plan === 'function')
  return Promise.all(withPlan.map(async (m) => {
    try {
      const r = await withTimeout(m.plan({ home, profile }), timeoutMs)
      return { id: m.id, ok: r?.ok !== false, steps: r?.steps || [], notes: r?.notes || [], error: r?.error || null }
    } catch (error) {
      return { id: m.id, ok: false, steps: [], notes: [], error: String(error?.message ?? error) }
    }
  }))
}
