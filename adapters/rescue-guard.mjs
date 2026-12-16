/**
 * 适配器：dsh-rescue-guard（MIT，0.9.2，零依赖 / 只用 Node 内置模块）。
 * 调用它的独立 CLI，把 JSON 归一化成安全中心的 Finding。
 * 不做任何修改：只跑 scan / diagnose / repair（只读）——apply 必须由安全中心的
 * plan/确认流程显式发起（见 run 的 args）。
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { resolveContext, findPackage, binOf } from './providers/contract.mjs'
import { runCli, describeRunFailure } from './lib/cli.mjs'

export const id = 'dsh-rescue-guard'
export const verifiedVersion = '0.9.2'

export function locate({ home, profile } = {}) {
  const ctx = resolveContext({ home, profile })
  const found = findPackage({ packageName: id, home: ctx.home, profile: ctx.profileDir })
  if (!found.ok) {
    return { ok: false, reason: 'not-installed', dir: join(ctx.profileDir, 'node_modules', id), profileDir: ctx.profileDir, home: ctx.home }
  }
  const bin = binOf(found, 'dsh-rescue') || join(found.dir, 'bin', 'dsh-rescue.mjs')
  if (!existsSync(bin)) {
    return { ok: false, reason: 'bin-missing', dir: found.dir, profileDir: ctx.profileDir, home: ctx.home, version: found.version }
  }
  return {
    ok: true,
    dir: found.dir,
    profileDir: ctx.profileDir,
    home: ctx.home,
    version: found.version,
    bin,
    status: found.version === verifiedVersion ? 'ok' : 'drift',
  }
}

/** dsh-rescue 的 JSON 前面可能还印一段中文方案（repair --apply 时见过）。 */
function parseLoose(text) {
  const s = String(text ?? '').trim()
  if (!s) return null
  try { return JSON.parse(s) } catch { /* 试着从第一个 { 开始截 */ }
  const start = s.indexOf('{')
  const end = s.lastIndexOf('}')
  if (start >= 0 && end > start) {
    try { return JSON.parse(s.slice(start, end + 1)) } catch { /* 放弃 */ }
  }
  return null
}

export async function run({ home, profile, args = ['scan'], timeout = 60000 } = {}) {
  const where = locate({ home, profile })
  if (!where.ok) return { ok: false, provider: id, error: where.reason, where }
  const fullArgs = ['--home', where.home, '--profile', where.profileDir, ...args, '--json']
  const r = await runCli({ file: where.bin, args: fullArgs, timeout, env: { DSH_HOME: where.home } })
  // dsh-rescue repair 在有可修步骤时 exit 1（不是失败）；repair --apply 的 stdout 还可能在前头带一段中文方案。
  // 只要 stdout 能解析成 JSON 就按成功处理，把退出码记下来。
  const data = parseLoose(r.stdout)
  if (data === null) return { ok: false, provider: id, error: describeRunFailure(r, 'dsh-rescue'), args, exitCode: r.code }
  return { ok: true, provider: id, version: where.version, args, data, exitCode: r.code }
}

/** scan / diagnose 的 JSON → 安全中心 Finding[]（source 标成 provider）。 */
export function normalize(result, kind = 'scan') {
  if (!result.ok) return [{
    id: 'rescue-guard-unavailable', sev: 'warn', title: 'dsh-rescue-guard 不可用', detail: result.error,
    source: id, fixable: false, rule: 'unavailable',
    hint: '先确认随包 provider 完整；在工具箱里查看错误详情。',
  }]
  const data = result.data || {}
  const scan = data.scan || data
  const findings = []
  for (const c of scan.collisions || []) {
    findings.push({
      id: 'rescue-collision-' + c.name, sev: 'warn', title: '命令名冲突 /' + c.name + '：' + (c.plugins || []).join(' 与 '),
      detail: '命令冲突会让启动停在 register 阶段', source: id, fixable: false, rule: 'collision',
      hint: '这个版本不能自动修；需手动排查冲突插件，在修好前不要忽略。',
    })
  }
  for (const m of scan.missingFiles || []) {
    findings.push({
      id: 'rescue-missingfile-' + m.plugin + '-' + (m.line || 0), sev: 'warn', title: '构造期读缺失文件：' + m.plugin + ' 读取 ' + m.path,
      detail: m.file + ':' + (m.line || '?'), source: id, fixable: false, rule: 'missing-file',
      hint: '先禁用或修复读取缺失文件的插件；rescue-guard repair 可能能处理 bundles。',
    })
  }
  for (const s of scan.routeShadows || []) {
    findings.push({
      id: 'rescue-routeshadow-' + (s.plugin || '') + '-' + (s.line || 0), sev: 'warn', title: '路由遮蔽：' + (s.plugin || '?') + ' 注册了 ' + s.path,
      detail: '可能拦掉桌面端握手', source: id, fixable: false, rule: 'route-shadow',
      hint: '检查该插件是否拦掉桌面端握手；确认前不要忽略。',
    })
  }
  for (const w of scan.warnings || []) findings.push({
    id: 'rescue-warning-' + Math.random().toString(36).slice(2, 8), sev: 'info', title: String(w).slice(0, 160),
    detail: '', source: id, fixable: false, rule: 'warning',
    hint: '查看插件 / provider 日志；确认不是问题后可忽略。',
  })
  // diagnose 独有
  if (kind === 'diagnose') {
    const crashes = data.crashes?.summary?.total || 0
    if (crashes > 0) findings.push({
      id: 'rescue-crashes', sev: 'info', title: '检测到 ' + crashes + ' 次崩溃日志',
      detail: JSON.stringify(data.crashes.summary.byCause || {}).slice(0, 160), source: id, fixable: false, rule: 'crashes',
      hint: '查看崩溃日志定位原因；确认无需处理后可以忽略。',
    })
    if (data.preset && data.preset.dangling === true) findings.push({
      id: 'rescue-preset-dangling', sev: 'warn', title: '默认预设指针悬空',
      detail: 'dsh-rescue preset --fix --rewrite-sessions', source: id, fixable: false, rule: 'preset-dangling',
      hint: '按提示运行 dsh-rescue preset --fix --rewrite-sessions。',
    })
    if (data.safeMode && data.safeMode.armed === true) findings.push({
      id: 'rescue-safemode', sev: 'info', title: '安全模式已布防（下次启动只加载官方 bundle）',
      detail: data.safeMode.reason || '', source: id, fixable: false, rule: 'safe-mode',
      hint: '确认是主动开启的安全模式后可忽略。',
    })
  }
  return findings
}

export function repairPlan(result) {
  if (!result.ok) return []
  const steps = result.data?.steps || []
  return steps.map((s) => ({ id: s.id, title: s.title, detail: s.detail, risk: s.risk, needsClosed: s.needsClosed === true, provider: id }))
}
export { parseLoose }
