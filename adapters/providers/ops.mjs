import { basename } from 'node:path'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { findPackage, binOf, runCli, parseLoose, finding, detectHost, describeRunFailure } from './contract.mjs'

export const id = 'dsh-plugin-ops'
export const title = 'dsh-plugin-ops'
export const packageName = 'dsh-plugin-ops'
export const verifiedVersion = '0.21.5'
export const caps = ['check', 'scan', 'gate', 'verify', 'preview']
export const cmd = 'dsh-ops check --json'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-ops')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const host = detectHost()
  let tmp = null
  const args = ['check', '--home', where.home, '--json']
  if (host.anchor) {
    tmp = mkdtempSync(join(tmpdir(), 'dsh-safety-ops-'))
    const cfg = join(tmp, 'dsh-ops.yml')
    writeFileSync(cfg, 'installAnchor: ' + JSON.stringify(host.anchor) + '\n')
    args.push('--config', cfg)
  }
  try {
    const r = await runCli({ file: where.bin, args, env: { DSH_HOME: where.home }, timeout: 60000 })
    const data = parseLoose(r.stdout)
    if (!data) return { ok: false, error: describeRunFailure(r, 'ops'), findings: [] }
    const findings = []
    const pushList = (list) => {
      for (const f of list || []) {
        findings.push(finding({
          id: 'ops-' + (f.ruleId || 'finding') + '-' + findings.length,
          sev: f.severity || 'warn',
          title: f.message || f.ruleId || 'ops finding',
          detail: [f.ruleId, f.packageName, f.detail].filter(Boolean).join(' · '),
          source: id,
          rule: f.ruleId || 'finding',
        }))
      }
    }
    for (const p of data.profiles || []) pushList(p.findings)
    pushList(data.findings)
    return { ok: true, findings, data }
  } finally {
    if (tmp) { try { rmSync(tmp, { recursive: true, force: true }) } catch { /* ignore */ } }
  }
}
