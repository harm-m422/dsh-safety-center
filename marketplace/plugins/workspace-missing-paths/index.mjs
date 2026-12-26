import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'

const MAX_FINDINGS = 100

// Returns null when the path is a reachable directory, otherwise { code }.
async function pathProblem(target) {
  try {
    const info = await stat(target)
    return info.isDirectory() ? null : { code: 'ENOTDIR' }
  } catch (err) {
    return { code: err && err.code ? String(err.code) : '' }
  }
}

export async function scan(ctx) {
  try {
    const { home } = ctx || {}
    if (!home) return { ok: false, error: 'ctx.home is required', findings: [] }

    const file = join(home, 'storages', 'workspace.json')
    let raw
    try {
      raw = await readFile(file, 'utf8')
    } catch (err) {
      if (err && err.code === 'ENOENT') return { ok: true, findings: [] }
      return {
        ok: false,
        error: 'workspace.json unreadable: ' + String((err && err.message) || err),
        findings: []
      }
    }

    let data
    try {
      data = JSON.parse(raw)
    } catch (err) {
      return {
        ok: false,
        error: 'workspace.json is not valid JSON: ' + String((err && err.message) || err),
        findings: []
      }
    }

    const workspaces = data && data.tables && data.tables.workspaces
    if (!workspaces || typeof workspaces !== 'object' || Array.isArray(workspaces)) {
      return { ok: true, findings: [] }
    }

    const findings = []
    for (const [id, workspace] of Object.entries(workspaces)) {
      if (!workspace || typeof workspace !== 'object') continue
      if (typeof workspace.path !== 'string' || workspace.path.trim() === '') continue
      const target = workspace.path
      const problem = await pathProblem(target)
      if (!problem) continue
      findings.push({
        id: 'ws-missing-' + id,
        sev: 'warn',
        title: '工作区目录不可达: ' + (workspace.title || target),
        detail: target + (problem.code ? ' · ' + problem.code : ''),
        fixable: false
      })
    }

    findings.sort((a, b) => String(a.title).localeCompare(String(b.title)))
    return { ok: true, findings: findings.slice(0, MAX_FINDINGS) }
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err), findings: [] }
  }
}
