import { findPackage, binOf, runCli, parseLoose, finding, detectHost, describeRunFailure } from './contract.mjs'

export const id = 'dsh-compat-guardian'
export const title = 'dsh-compat-guardian'
export const packageName = 'dsh-compat-guardian'
export const verifiedVersion = '0.2.1'
export const caps = ['compat-check', 'quarantine', 'rescue']
export const cmd = 'dsh-compat-guardian check --profile-dir <dir> --dsh-version <ver>'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-compat-guardian')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const host = detectHost()
  const version = host.version
  if (!version) return { ok: false, error: '无法探测宿主版本（DSH install anchor 未找到）', findings: [] }
  const args = ['check', '--profile-dir', where.profileDir, '--dsh-version', version]
  if (host.anchor) args.push('--install-anchor', host.anchor)
  const r = await runCli({ file: where.bin, args, env: { DSH_HOME: where.home }, timeout: 60000 })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: describeRunFailure(r, 'compat-guardian'), findings: [] }
  const findings = []
  for (const [i, f] of (data.report?.findings || []).entries()) {
    const plugins = Array.isArray(f.plugins) ? f.plugins.join(', ') : (f.plugins ? String(f.plugins) : '')
    const rule = f.code || 'finding'
    findings.push(finding({
      id: 'compat-' + rule + '-' + i,
      sev: f.severity || 'warn',
      title: f.message || f.code || 'compat finding',
      detail: plugins ? 'plugins: ' + plugins : '',
      source: id,
      rule,
    }))
  }
  return { ok: true, findings, data }
}
