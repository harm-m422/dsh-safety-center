import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { stat } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const execFileAsync = promisify(execFile)
const MAX_FINDINGS = 100
const MAX_TITLE = 160
const VALID_SEVS = new Set(['bad', 'warn', 'info'])

async function isDirectory(dir) {
  try {
    return (await stat(dir)).isDirectory()
  } catch {
    return false
  }
}

// The scanner prints pretty JSON; exit code 1 only means "bad findings exist".
// Parse from the first `{` to the last `}` so any stray stdout noise is ignored.
function parseScannerJson(text) {
  if (typeof text !== 'string') return null
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    return JSON.parse(text.slice(start, end + 1))
  } catch {
    return null
  }
}

async function runScanner(scanner, roots) {
  const args = [scanner, ...roots.flatMap((root) => ['--root', root]), '--json']
  try {
    const { stdout } = await execFileAsync(process.execPath, args, {
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
      timeout: 30000,
      maxBuffer: 32 * 1024 * 1024,
      windowsHide: true
    })
    return { stdout }
  } catch (err) {
    if (err && err.code === 1 && typeof err.stdout === 'string' && err.stdout.trim()) {
      return { stdout: err.stdout }
    }
    throw err
  }
}

export async function scan(ctx) {
  try {
    const { home, resourcesRoot } = ctx || {}
    if (!home) return { ok: false, error: 'ctx.home is required', findings: [] }
    if (!resourcesRoot) return { ok: false, error: 'ctx.resourcesRoot is required', findings: [] }

    const scanner = join(resourcesRoot, 'skills', 'scan-skills.mjs')
    if (!existsSync(scanner)) {
      return { ok: false, error: 'scanner not found: ' + scanner, findings: [] }
    }

    const roots = []
    for (const dir of [join(home, 'skills'), join(home, '.agents', 'skills')]) {
      if (await isDirectory(dir)) roots.push(dir)
    }
    if (roots.length === 0) return { ok: true, findings: [] }

    const { stdout } = await runScanner(scanner, roots)
    const parsed = parseScannerJson(stdout)
    if (!parsed || !Array.isArray(parsed.findings)) {
      return { ok: false, error: 'scanner output was not valid JSON', findings: [] }
    }

    const findings = []
    for (const raw of parsed.findings) {
      if (findings.length >= MAX_FINDINGS) break
      if (!raw || typeof raw !== 'object') continue
      const rule = String(raw.rule || 'unknown')
      const skill = String(raw.skill || 'unknown')
      const message = String(raw.message || '')
      const file = String(raw.file || '')
      const line = raw.line ? ':' + raw.line : ''
      const excerpt = raw.excerpt ? ' · ' + String(raw.excerpt) : ''
      findings.push({
        id: 'skill-' + findings.length + '-' + rule,
        sev: VALID_SEVS.has(raw.sev) ? raw.sev : 'warn',
        title: (skill + ': ' + message).slice(0, MAX_TITLE),
        detail: file + line + ' · ' + rule + excerpt,
        fixable: false
      })
    }
    return { ok: true, findings }
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err), findings: [] }
  }
}
