import { basename } from 'node:path'
import { findPackage, binOf, runCli, parseLoose, finding, detectHost, describeRunFailure } from './contract.mjs'

export const id = 'dsh-plugin-health'
export const title = 'dsh-plugin-health'
export const packageName = 'dsh-plugin-health'
export const verifiedVersion = '3.4.0'
export const caps = ['doctor', 'repair', 'allow-version', 'quarantine']
export const cmd = 'dsh-health doctor --json'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-health')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const host = detectHost()
  const args = ['doctor', '--home', where.home, '--profile', basename(where.profileDir), '--json']
  if (host.version) args.push('--runtime', host.version)
  const r = await runCli({ file: where.bin, args, env: { DSH_HOME: where.home }, timeout: 60000 })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: describeRunFailure(r, 'health doctor'), findings: [] }
  const findings = []
  for (const [i, f] of (data.findings || []).entries()) {
    findings.push(finding({
      id: 'health-' + (f.id || 'finding') + '-' + i,
      sev: f.severity || 'warn',
      title: f.title || f.id || 'health finding',
      detail: [f.detail, f.fix && f.fix.description].filter(Boolean).join(' · '),
      source: id,
      rule: f.id || 'finding',
      hint: f.fix && f.fix.description ? f.fix.description : '',
    }))
  }
  return { ok: true, findings, data }
}
