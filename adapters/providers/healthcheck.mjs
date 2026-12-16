import { basename } from 'node:path'
import { findPackage, binOf, runCli, parseLoose, finding, detectHost, describeRunFailure } from './contract.mjs'

export const id = 'dsh-plugin-healthcheck'
export const title = 'dsh-plugin-healthcheck'
export const packageName = 'dsh-plugin-healthcheck'
export const verifiedVersion = '0.3.2'
export const caps = ['static', 'composition', 'boot-verify']
export const cmd = 'dsh-plugin-healthcheck --json'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-plugin-healthcheck')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const host = detectHost()
  const args = ['--profile', basename(where.profileDir), '--json']
  if (host.version) args.push('--dsh', host.version)
  const r = await runCli({ file: where.bin, args, env: { DSH_HOME: where.home }, timeout: 60000 })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: describeRunFailure(r, 'healthcheck'), findings: [] }
  const profiles = Array.isArray(data) ? data : (data.profiles || [data])
  const findings = []
  for (const p of profiles) {
    for (const pl of p.plugins || []) {
      for (const [i, f] of (pl.findings || []).entries()) {
        findings.push(finding({
          id: 'healthcheck-' + (pl.name || 'plugin') + '-' + (f.rule || 'finding') + '-' + i,
          sev: f.level || 'warn',
          title: (pl.name || 'plugin') + ': ' + (f.message || f.rule || 'finding'),
          detail: [f.rule, f.line ? 'line ' + f.line : null].filter(Boolean).join(' · '),
          source: id,
          rule: f.rule || 'finding',
        }))
      }
    }
  }
  return { ok: true, findings, data }
}
