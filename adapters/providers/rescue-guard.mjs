/** 已有适配器（adapters/rescue-guard.mjs）包成统一 provider 契约。 */
import * as base from '../rescue-guard.mjs'

export const id = 'dsh-rescue-guard'
export const title = 'dsh-rescue-guard'
export const packageName = 'dsh-rescue-guard'
export const verifiedVersion = base.verifiedVersion || '0.9.2'
export const caps = ['diagnose', 'scan', 'repair', 'undo', 'cookies', 'preset']
export const cmd = 'dsh-rescue scan --json'

export function locate({ home, profile } = {}) {
  const w = base.locate({ home, profile })
  if (!w.ok) return { ok: false, status: w.reason === 'not-installed' ? 'missing' : 'broken', reason: w.reason }
  return { ok: true, status: w.status === 'ok' ? 'ok' : 'drift', dir: w.dir, version: w.version, bin: w.bin, home: w.home, profileDir: w.profileDir }
}

export async function scan({ home, profile } = {}) {
  const r = await base.run({ home, profile, args: ['scan'] })
  if (!r.ok) return { ok: false, error: r.error, findings: [] }
  return { ok: true, findings: base.normalize(r, 'scan'), data: r.data }
}

export async function plan({ home, profile } = {}) {
  const r = await base.run({ home, profile, args: ['repair'] })
  if (!r.ok) return { ok: false, error: r.error, steps: [], notes: [] }
  return { ok: true, steps: base.repairPlan(r), notes: r.data?.notes || [] }
}
