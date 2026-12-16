/**
 * 适配器公共契约（所有 adapters/providers/*.mjs 都用它）。
 *
 * 每个适配器模块导出：
 *   export const id            // 唯一 id，例如 'dsh-plugin-health'
 *   export const title         // 展示名
 *   export const packageName   // npm 包名
 *   export const verifiedVersion // 我们验证过的版本（版本不同 → status 'drift'）
 *   export const caps          // 能力标签数组
 *   export function locate({ home, profile }) -> { ok, status, dir, version, bin, home, profileDir, reason? }
 *   export async function scan({ home, profile }) -> { ok, findings, data?, error? }
 *   export async function plan({ home, profile }) -> { ok, steps, notes?, error? }   // 可选
 *
 * Finding: { id, sev: 'bad'|'warn'|'info', title, detail, source: id, fixable: false }
 * Step:    { id, title, detail, risk, needsClosed, provider: id }
 *
 * 约定：
 *   - 只跑只读命令；绝不加 --apply / --fix / --yes（执行必须由安全中心确认流程发起）
 *   - 找不到包/命令 → locate 返回 { ok:false, status:'missing' }
 *   - 不抛异常：scan/plan 自己 catch，返回 { ok:false, error, findings:[] }
 */
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runCli as runCliImpl, describeRunFailure } from '../lib/cli.mjs'
import { detectHostInfo, detectProfile } from '../lib/runtime.mjs'

export function resolveContext({ home, profile } = {}) {
  const homeDir = resolve(home || process.env.DSH_HOME || join(homedir(), '.dsh'))
  let profileDir
  if (typeof profile === 'string' && (profile.includes('/') || profile.includes('\\'))) profileDir = resolve(profile)
  else profileDir = join(homeDir, 'profiles', profile || detectProfile(homeDir))
  return { home: homeDir, profileDir }
}

/** 在 profile 的 node_modules 或安全中心的 provider 缓存里找包。 */
export function findPackage({ packageName, home, profile } = {}) {
  const ctx = resolveContext({ home, profile })
  const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
  const dirs = [
    join(ctx.profileDir, 'node_modules', packageName),
    join(ctx.home, 'safety', 'providers', packageName, 'node_modules', packageName),
    join(ctx.home, 'safety', 'providers', 'node_modules', packageName),
    join(ctx.home, 'safety', 'providers', packageName),
    // 随安全中心打包的 provider（ZIP 自包含）
    ...(process.env.DSH_SAFETY_PROVIDERS ? [join(process.env.DSH_SAFETY_PROVIDERS, packageName, 'node_modules', packageName)] : []),
    join(repoRoot, 'providers', packageName, 'node_modules', packageName),
    join(repoRoot, 'providers', packageName, 'node_modules', packageName, packageName),
  ]
  for (const dir of dirs) {
    const pkgFile = join(dir, 'package.json')
    if (!existsSync(pkgFile)) continue
    try {
      const pkg = JSON.parse(readFileSync(pkgFile, 'utf8'))
      return { ok: true, dir, pkg, version: String(pkg.version || ''), ...ctx }
    } catch { /* try next */ }
  }
  return { ok: false, ...ctx }
}

/** 从 package.json 的 bin 字段解析可执行文件给 binName（找不到就取第一个）。 */
export function binOf(found, binName) {
  const b = found?.pkg?.bin
  const rel = typeof b === 'string' ? b : b?.[binName] || (b ? Object.values(b)[0] : null)
  if (!rel) return null
  const file = join(found.dir, rel)
  return existsSync(file) ? file : null
}

/** 跑一个 Node CLI（不经过 shell，输出走临时文件）。返回 { code, stdout, stderr }，不抛。 */
export async function runCli({ file, args = [], env = {}, timeout = 30000, cwd } = {}) {
  return runCliImpl({ file, args, env, timeout, cwd })
}

export { describeRunFailure }

/** 有的 CLI 会在 JSON 前印中文方案；从第一个 { 到最后一个 } 取。 */
export function parseLoose(text) {
  const s = String(text ?? '').trim()
  if (!s) return null
  try { return JSON.parse(s) } catch { /* fall through */ }
  const start = s.indexOf('{')
  const end = s.lastIndexOf('}')
  if (start >= 0 && end > start) {
    try { return JSON.parse(s.slice(start, end + 1)) } catch { /* fall through */ }
  }
  return null
}

export function normSev(level) {
  const v = String(level ?? '').toLowerCase()
  if (v === 'error' || v === 'fatal' || v === 'critical' || v === 'block' || v === 'bad') return 'bad'
  if (v === 'warning' || v === 'warn') return 'warn'
  return 'info'
}

export function finding({ id, sev = 'warn', title, detail = '', source, fixable = false, rule = '', hint = '' }) {
  return {
    id: String(id),
    sev: normSev(sev),
    title: String(title),
    detail: String(detail),
    source: String(source),
    fixable: fixable === true,
    rule: String(rule || ''),
    hint: String(hint || ''),
  }
}

/**
 * 探测本机 DSH 安装（install anchor）与宿主版本。
 * 有 anchor 的 provider（compat-guardian / ops）就能正确解析随宿主安装的官方 bundle，避免「找不到 @deepseek-ai/*」的假警。
 */
export function detectHost() {
  return detectHostInfo()
}
