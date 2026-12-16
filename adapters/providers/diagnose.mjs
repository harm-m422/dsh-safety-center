import { findPackage, binOf, runCli, finding, describeRunFailure } from './contract.mjs'

export const id = 'dsh-plugin-diagnose'
export const title = 'dsh-plugin-diagnose'
export const packageName = 'dsh-plugin-diagnose'
export const verifiedVersion = '0.2.11'
export const caps = ['plugin-effect', 'dump-check']
export const cmd = 'dsh-plugin-diagnose --profile-dir <dir>'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-plugin-diagnose')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

/** 该 CLI 只有文本输出；解析 ✓/⚠/✗ 行 + 结论行。 */
export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const r = await runCli({ file: where.bin, args: ['--profile-dir', where.profileDir], env: { DSH_HOME: where.home }, timeout: 60000 })
  const text = r.stdout + '\n' + r.stderr
  if (!text.trim()) return { ok: false, error: describeRunFailure(r, 'diagnose'), findings: [] }
  const findings = []
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.match(/^\s*([✓⚠✗])\s+(.+?)\s*$/)
    if (!m || m[1] === '✓') continue
    const parts = m[2].split(/\s{2,}|\s+→\s+/).filter(Boolean)
    findings.push(finding({
      id: 'diagnose-' + findings.length,
      sev: m[1] === '✗' ? 'bad' : 'warn',
      title: parts[0] || m[2],
      detail: parts.slice(1).join(' · '),
      source: id,
      rule: 'diagnose',
    }))
  }
  const conclusion = text.match(/结论:\s*([✓✗⚠])\s*([^\n]*)/)
  if (conclusion && !/健康/.test(conclusion[2]) && findings.length === 0) {
    findings.push(finding({ id: 'diagnose-conclusion', sev: conclusion[1] === '✗' ? 'bad' : 'warn', title: 'diagnose: ' + (conclusion[2].trim() || 'issues'), detail: '', source: id, rule: 'conclusion' }))
  }
  return { ok: true, findings, data: { raw: r.stdout.slice(0, 4000), exit: r.code } }
}
