import { basename } from 'node:path'
import { findPackage, binOf, runCli, parseLoose, finding, detectHost, describeRunFailure } from './contract.mjs'

export const id = 'dsh-doctor'
export const title = 'dsh-doctor'
export const packageName = 'dsh-doctor'
export const verifiedVersion = '0.4.3'
export const caps = ['scan', 'recover', 'boot', 'checkpoint', 'auto-update']
export const cmd = 'dsh-doctor scan --json'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-doctor')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const r = await runCli({
    file: where.bin,
    args: ['scan', '--profile', basename(where.profileDir), '--json'],
    env: { DSH_HOME: where.home },
    timeout: 60000,
  })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: describeRunFailure(r, 'dsh-doctor'), findings: [] }
  const findings = []
  for (const [i, f] of (data.issues || []).entries()) {
    const rule = f.code || 'issue'
    findings.push(finding({
      id: 'doctor-' + rule + '-' + i,
      sev: f.severity || 'warn',
      title: f.title || f.message || f.code || 'doctor issue',
      detail: [f.message, f.recoverability ? 'recoverability: ' + f.recoverability : null].filter(Boolean).join(' · '),
      source: id,
      rule,
    }))
  }
  return { ok: true, findings, data }
}
