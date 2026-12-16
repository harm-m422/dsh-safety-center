#!/usr/bin/env node
/** 适配器试跑 CLI：node adapters/cli.mjs [scan|diagnose|repair] [--home DIR] [--profile NAME_OR_DIR] [--json] */
import { run, normalize, repairPlan, locate, id } from './rescue-guard.mjs'

const args = process.argv.slice(2)
const flag = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt }
const mode = args.find((a) => !a.startsWith('--') && !['--home', '--profile'].includes(a)) || 'scan'
const home = flag('home', process.env.DSH_HOME || '')
const profile = flag('profile', 'lab')
const raw = args.includes('--json')

const where = locate({ home: home || undefined, profile })
console.log(`provider: ${id}  version: ${where.version || '?'}  status: ${where.status || where.reason}  at: ${where.dir}`)
const result = await run({ home: home || undefined, profile, args: [mode === 'repair' ? 'repair' : mode] })
if (raw) { console.log(JSON.stringify(result, null, 2)); process.exit(result.ok ? 0 : 1) }
if (!result.ok) { console.log('error:', result.error); process.exit(1) }
if (mode === 'repair') {
  const steps = repairPlan(result)
  console.log('repair steps:', steps.length)
  for (const s of steps) console.log(' -', s.id, '|', s.title, '|', JSON.stringify(s.detail), '| risk', s.risk, '| needsClosed', s.needsClosed)
  console.log('notes:', JSON.stringify(result.data.notes || [], null, 0).slice(0, 500))
} else {
  const findings = normalize(result, mode)
  console.log('findings:', findings.length)
  for (const f of findings) console.log(' -', f.sev, '|', f.title, '|', (f.detail || '').slice(0, 120))
  if (mode === 'scan') {
    const scan = result.data.scan || result.data
    console.log('collisions:', (scan.collisions || []).length, ' missingFiles:', (scan.missingFiles || []).length, ' routeShadows:', (scan.routeShadows || []).length, ' warnings:', (scan.warnings || []).length)
  }
}
