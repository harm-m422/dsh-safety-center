import { basename } from 'node:path'
import { findPackage, binOf, runCli, parseLoose, finding, describeRunFailure } from './contract.mjs'

export const id = 'dsh-git-backup'
export const title = 'dsh-git-backup'
export const packageName = 'dsh-git-backup'
export const verifiedVersion = '0.1.5'
export const caps = ['git-backup', 'restore', 'status', 'log']
export const cmd = 'dsh-backup status --json'

export function locate({ home, profile } = {}) {
  const found = findPackage({ packageName, home, profile })
  if (!found.ok) return { ok: false, status: 'missing', reason: 'not installed' }
  const bin = binOf(found, 'dsh-backup')
  if (!bin) return { ok: false, status: 'broken', reason: 'bin missing', version: found.version, dir: found.dir }
  return { ok: true, status: found.version === verifiedVersion ? 'ok' : 'drift', dir: found.dir, version: found.version, bin, home: found.home, profileDir: found.profileDir }
}

export async function scan({ home, profile } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, error: where.reason || where.status, findings: [] }
  const r = await runCli({
    file: where.bin,
    args: ['status', '--profile', basename(where.profileDir), '--dsh-home', where.home, '--json'],
    env: { DSH_HOME: where.home }, timeout: 60000,
  })
  const data = parseLoose(r.stdout)
  if (!data) return { ok: false, error: describeRunFailure(r, 'dsh-backup'), findings: [] }
  const findings = []
  for (const [i, w] of (data.warnings || []).entries()) {
    findings.push(finding({ id: 'gitbackup-warn-' + i, sev: 'warn', title: typeof w === 'string' ? w : (w.message || JSON.stringify(w)), detail: '', source: id, rule: 'warning' }))
  }
  if (!data.repo) {
    findings.push(finding({ id: 'gitbackup-unconfigured', sev: 'info', title: 'Git 备份未配置（repo 为空）', detail: 'workdir: ' + (data.workdir || '') + ' · 仅本地视图', source: id, rule: 'unconfigured' }))
  }
  const changes = Array.isArray(data.changes) ? data.changes : []
  if (changes.length > 0) {
    findings.push(finding({ id: 'gitbackup-changes', sev: 'warn', title: 'Git 备份有 ' + changes.length + ' 项本地变更未提交', detail: changes.slice(0, 5).map((c) => c.path || c.name || JSON.stringify(c)).join(', '), source: id, rule: 'changes' }))
  }
  return { ok: true, findings, data }
}
