/**
 * 适配器模板 —— 复制成 <id>.mjs 后改。
 * 看 adapters/providers/contract.mjs 顶部契约。
 */
import { findPackage, binOf, runCli, parseLoose, finding } from './contract.mjs'

export const id = 'example-provider'
export const title = 'Example Provider'
export const packageName = 'example-provider'
export const verifiedVersion = '1.0.0'
export const caps = ['scan']

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'example-cli')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return {
    ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift',
    dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir,
  }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const r = await runCli({ file: where.bin, args: ['scan', '--json'], env: { DSH_HOME: where.home } })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: 'CLI 输出不是 JSON: ' + r.stdout.slice(0, 160), findings: [] }
  // TODO: 根据该提供器输出结构生成 findings
  return { ok: true, findings: [], data }
}

export async function plan({ home, profile } = {}) {
  return { ok: true, steps: [], notes: [] }
}
