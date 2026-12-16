import { basename } from 'node:path'
import { findPackage, binOf, runCli, parseLoose, finding, describeRunFailure } from './contract.mjs'

export const id = 'dsh-fix'
export const title = 'dsh-fix'
export const packageName = 'dsh-fix'
export const verifiedVersion = '0.2.0'
export const caps = ['doctor', 'safe-mode', 'bisect', 'disable', 'restore']
export const cmd = 'dsh-fix doctor --json'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-fix')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const r = await runCli({
    file: where.bin,
    args: ['doctor', '--home', where.home, '--profile', basename(where.profileDir), '--json'],
    env: { DSH_HOME: where.home }, timeout: 60000,
  })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: describeRunFailure(r, 'dsh-fix'), findings: [] }
  const findings = []
  for (const [i, f] of (data.findings || []).entries()) {
    findings.push(finding({
      id: 'fix-' + (f.code || f.rule || 'finding') + '-' + i,
      sev: f.severity || f.level || 'warn',
      title: f.title || f.message || f.code || f.rule || 'dsh-fix finding',
      detail: [f.detail, f.file || f.path].filter(Boolean).join(' · '),
      source: id,
      rule: f.code || f.rule || 'finding',
    }))
  }
  return { ok: true, findings, data }
}
