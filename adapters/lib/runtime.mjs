/**
 * 本机 DSH 环境探测（只读）。
 *
 * 目标：让安全中心在 Windows 桌面版 / Linux CLI 安装上都能自己找到
 *   - DSH_HOME 与 profile
 *   - DSH 桌面版附带的 Node 运行时（无需用户把 node 加进 PATH）
 *   - DSH 桌面版 Electron（provider CLI 需要它才能读 app.asar 里的 install anchor）
 *   - 宿主版本 / install anchor
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, win32 as pathWin32 } from 'node:path'
import { homedir } from 'node:os'

function safeExists (p) {
  try { return !!p && existsSync(p) } catch { return false }
}

function readJson (p) {
  try { return JSON.parse(readFileSync(p, 'utf8')) } catch { return null }
}

const WINDOWS_UNINSTALL_KEYS = [
  'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
  'HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
  'HKLM\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
]
let windowsUninstallCache = null

function cleanRegistryPath (value) {
  return String(value || '').trim().replace(/^"+|"+$/g, '').trim()
}

/**
 * Parse `reg query ...\Uninstall /s /f "DeepSeek Harness" /d` output.
 * Returns install-root candidates derived from InstallLocation / DisplayIcon /
 * UninstallString / QuietUninstallString. Exported for unit tests; it does not
 * touch the registry itself.
 */
export function parseWindowsUninstallOutput (text) {
  const roots = new Set()
  if (typeof text !== 'string' || !text) return []
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s+(DisplayIcon|InstallLocation|UninstallString|QuietUninstallString)\s+REG_[A-Z_]+\s+(.*)$/i.exec(line)
    if (!m) continue
    const kind = m[1].toLowerCase()
    const value = m[2].trim()
    if (!value) continue
    if (kind === 'installlocation') {
      const root = cleanRegistryPath(value)
      if (root) roots.add(root)
      continue
    }
    let exe = ''
    const quoted = /"([^"]+\.(?:exe|com|bat|cmd|ico))"/i.exec(value)
    if (quoted) exe = quoted[1]
    else {
      const unquoted = /^(.*?\.(?:exe|com|bat|cmd|ico))\b/i.exec(value)
      if (unquoted) exe = unquoted[1]
    }
    exe = cleanRegistryPath(exe.replace(/,\s*-?\d+$/, ''))
    if (!exe || !/[\\/]/.test(exe)) continue
    const base = pathWin32.basename(exe).toLowerCase()
    if (base === 'msiexec.exe' || base === 'msiexec') continue
    roots.add(pathWin32.dirname(exe))
  }
  return [...roots]
}

/** Windows 卸载注册表 → DSH 安装根候选（非 Windows 返回空）。 */
function windowsUninstallRoots () {
  if (process.platform !== 'win32') return []
  if (windowsUninstallCache) return windowsUninstallCache
  const roots = new Set()
  for (const key of WINDOWS_UNINSTALL_KEYS) {
    try {
      const stdout = execFileSync('reg.exe', ['query', key, '/s', '/f', 'DeepSeek Harness', '/d'], {
        encoding: 'utf8',
        windowsHide: true,
        timeout: 4000,
        maxBuffer: 4 * 1024 * 1024,
      })
      for (const root of parseWindowsUninstallOutput(stdout)) roots.add(root)
    } catch { /* key absent / no matching value / timeout */ }
  }
  windowsUninstallCache = [...roots]
  return windowsUninstallCache
}

/** 测试用：清掉 Windows 卸载项缓存。 */
export function resetWindowsUninstallCache () {
  windowsUninstallCache = null
}

/** 没有 --home / DSH_HOME 时的默认 DSH_HOME。 */
export function defaultHome () {
  return process.env.DSH_HOME || join(homedir(), '.dsh')
}

/**
 * 自动挑 profile：显式 DSH_PROFILE 优先，其次 desktop，再 web / lab / 其它存在的目录。
 * 只认带 package.json 或 cordis.yml 的目录，避免把杂项目录当成 profile。
 */
export function detectProfile (home = defaultHome()) {
  const profilesDir = join(home, 'profiles')
  const valid = (name) => {
    if (!name) return false
    const dir = join(profilesDir, name)
    return safeExists(join(dir, 'package.json')) || safeExists(join(dir, 'cordis.yml')) || safeExists(join(dir, 'cordis.patch.yml'))
  }
  const explicit = process.env.DSH_PROFILE
  if (explicit && !explicit.includes('/') && !explicit.includes('\\') && valid(explicit)) return explicit
  for (const name of ['desktop', 'web', 'lab']) if (valid(name)) return name
  try {
    const names = readdirSync(profilesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
    for (const name of names) if (valid(name)) return name
    if (names.length > 0) return names[0]
  } catch { /* no profiles dir */ }
  return explicit || 'web'
}

/** DSH 桌面版安装目录候选（app 目录，即含 resources 的那一层）。 */
function desktopRootCandidates () {
  const out = new Set()
  const add = (p) => { if (p) out.add(resolve(p)) }
  const addAncestors = (p, depth = 10) => {
    if (!p) return
    let dir = resolve(p)
    for (let i = 0; i < depth && dir; i++) {
      add(dir)
      const parent = dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  }

  // DSH_DESKTOP_DIR/DSH_DESKTOP_ROOT 可能指向 app 根；DSH_INSTALL_DIR 在不同
  // 入口下可能是 @deepseek-ai/dsh 包目录甚至 resources/app 内部。把每一级
  // 祖先都交给 detectDesktop 的 resources 校验，而不是只认路径本身。
  addAncestors(process.env.DSH_DESKTOP_DIR)
  addAncestors(process.env.DSH_DESKTOP_ROOT)
  addAncestors(process.env.DSH_INSTALL_DIR)
  if (process.env.DSH_LAUNCH_EXE) addAncestors(dirname(process.env.DSH_LAUNCH_EXE))

  // 从当前 node/electron 可执行文件一路向上找 resources/app.asar
  let dir = dirname(process.execPath)
  for (let i = 0; i < 8 && dir; i++) {
    if (safeExists(join(dir, 'resources', 'app.asar'))) add(dir)
    if (safeExists(join(dir, 'app.asar'))) add(dirname(dir))
    const parent = dirname(dir)
    if (parent === dir) break
    dir = parent
  }

  if (process.env.LOCALAPPDATA) add(join(process.env.LOCALAPPDATA, 'Programs', 'DeepSeek Harness'))
  if (process.env.ProgramFiles) add(join(process.env.ProgramFiles, 'DeepSeek Harness'))
  if (process.env['ProgramFiles(x86)']) add(join(process.env['ProgramFiles(x86)'], 'DeepSeek Harness'))
  if (process.env.HOME && process.platform !== 'win32') {
    add(join(process.env.HOME, '.local', 'share', 'deepseek-harness'))
  }
  // 独立启动的安全中心不继承 DSH 会话环境；DSH 装在非标准目录时，用
  // Windows 卸载注册表里的 DisplayIcon / InstallLocation 反推安装根。
  for (const root of windowsUninstallRoots()) addAncestors(root, 4)
  return [...out]
}

function findExecutable (dir, preferredNames) {
  for (const name of preferredNames) {
    const p = join(dir, name)
    if (safeExists(p)) return p
  }
  try {
    const files = readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isFile())
      .map((d) => d.name)
    for (const name of files) {
      if (!/\.exe$/i.test(name)) continue
      if (/^uninstall/i.test(name)) continue
      if (/harness|deepseek/i.test(name)) return join(dir, name)
    }
  } catch { /* ignore */ }
  return null
}

/**
 * 找 DSH 桌面版：
 *   { appRoot, resources, electron, node, version, anchor }
 * 找不到返回 null。读取 app.asar 的判断只看 archive 文件本身，因此
 * 普通 node 也能识别（真正读取 asar 内的 package.json 交给 Electron-as-Node 子进程）。
 * dsh-purge 等工具把 app.asar 解包为 resources/app 后，也接受该形态，并返回
 * 可被普通 node 读取的 anchor（resources/app/dsh/package.json）。
 */
export function detectDesktop () {
  for (const root of desktopRootCandidates()) {
    const candidates = [
      join(root, 'resources'),
      root,
    ]
    for (const resources of candidates) {
      const asar = join(resources, 'app.asar')
      const unpackedApp = join(resources, 'app')
      const hasAsar = safeExists(asar)
      const hasUnpacked = safeExists(join(unpackedApp, 'package.json'))
      // dsh-purge 会把 app.asar 解包成 resources/app 并移走归档；
      // 这两种形态都可能是当前 DSH 的安装方式。
      if (!hasAsar && !hasUnpacked) continue
      const appRoot = dirname(resources)
      const electron = findExecutable(appRoot, [
        'DeepSeek Harness.exe',
        'DeepSeekHarness.exe',
        'deepseek-harness.exe',
        'deepseek-harness',
      ])
      let node = null
      let version = null
      let hasRuntime = false
      const runtimeRoot = join(resources, 'runtime')
      try {
        for (const entry of readdirSync(runtimeRoot, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue
          const rt = join(runtimeRoot, entry.name)
          const runtimeJson = join(rt, 'runtime.json')
          if (existsSync(runtimeJson)) hasRuntime = true
          if (existsSync(runtimeJson) && !version) {
            const info = readJson(runtimeJson)
            if (info && typeof info.desktopVersion === 'string') version = info.desktopVersion
          }
          if (!node) {
            for (const rel of [
              join('dependencies', 'node', 'bin', 'node.exe'),
              join('dependencies', 'node', 'bin', 'node'),
            ]) {
              const p = join(rt, rel)
              if (safeExists(p)) { node = p; break }
            }
          }
        }
      } catch { /* runtime dir missing */ }
      // 安全中心自己也是 Electron 应用，也有 resources/app.asar；它没有 runtime/<name>/runtime.json。
      // 只认带 DSH runtime 清单的目录，避免把自己当成 DSH 安装（否则宿主版本和启动 exe 都会错）。
      if (!hasRuntime) continue
      return {
        appRoot,
        resources,
        electron: electron || null,
        node: node || null,
        version: version || null,
        anchor: hasAsar
          ? join(asar, 'dsh', 'package.json')
          : join(unpackedApp, 'dsh', 'package.json'),
      }
    }
  }
  return null
}

/** 找 DSH 桌面版可执行文件，用于 UI 的“打开 DSH”。 */
export function detectDshLauncher () {
  if (process.env.DSH_LAUNCH_EXE) {
    const exe = resolve(process.env.DSH_LAUNCH_EXE)
    if (safeExists(exe)) return { ok: true, exe, cwd: dirname(exe), source: 'env:DSH_LAUNCH_EXE' }
    return { ok: false, error: 'DSH_LAUNCH_EXE 不存在：' + exe }
  }
  const desktop = detectDesktop()
  if (desktop && desktop.electron) {
    return { ok: true, exe: desktop.electron, cwd: desktop.appRoot, source: 'dsh-desktop' }
  }
  return { ok: false, error: '找不到 DSH 桌面版可执行文件（DeepSeek Harness.exe）' }
}

/**
 * 子进程运行 Node CLI 时优先用的运行时：
 *   显式 DSH_SAFETY_NODE > 当前 Electron > 显式 DSH_SAFETY_ELECTRON > DSH 桌面版 Electron > 当前 node。
 * 用 DSH 桌面版 Electron 才能让 install anchor 指向 app.asar 时仍能解析官方 bundle。
 */
export function detectCliRuntime () {
  if (process.env.DSH_SAFETY_NODE && safeExists(process.env.DSH_SAFETY_NODE)) return process.env.DSH_SAFETY_NODE
  if (process.versions.electron) return process.execPath
  if (process.env.DSH_SAFETY_ELECTRON && safeExists(process.env.DSH_SAFETY_ELECTRON)) return process.env.DSH_SAFETY_ELECTRON
  const desktop = detectDesktop()
  if (desktop && desktop.electron) return desktop.electron
  return process.execPath
}

/**
 * 探测宿主版本与 install anchor。
 * 顺序：显式环境变量 → DSH 桌面版 → ~/.dsh-cli。
 * 返回 { anchor, version, source }。
 */
export function detectHostInfo () {
  const desktop = detectDesktop()
  const candidates = []
  const push = (anchor, version, source, requireReadable = false) => {
    if (anchor) candidates.push({ anchor: resolve(anchor), version: version || null, source, requireReadable })
  }

  if (process.env.DSH_INSTALL_ANCHOR) push(process.env.DSH_INSTALL_ANCHOR, null, 'env:DSH_INSTALL_ANCHOR')
  if (process.env.DSH_INSTALL_DIR) {
    const base = resolve(process.env.DSH_INSTALL_DIR)
    // 不同版本/入口对 DSH_INSTALL_DIR 的约定不同：可能是 app 目录，也可能是 @deepseek-ai/dsh 包目录。
    // 这些候选只接受“读得出 package.json”的；asar 里的路径交给 desktop 检测那条确定路径。
    push(join(base, 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
    push(join(base, 'node_modules', '@deepseek-ai', 'dsh', 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
    push(join(base, 'node_modules', '@deepseek-ai', 'dsh-base', 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
    push(join(base, 'resources', 'app.asar', 'dsh', 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
    push(join(base, 'resources', 'app', 'dsh', 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
    push(join(base, 'app.asar', 'dsh', 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
    push(join(base, 'app', 'dsh', 'package.json'), null, 'env:DSH_INSTALL_DIR', true)
  }
  if (desktop && desktop.anchor) push(desktop.anchor, desktop.version, 'dsh-desktop')

  const cliHome = process.env.DSH_CLI_HOME || join(homedir(), '.dsh-cli')
  try {
    const versions = readdirSync(cliHome).sort().reverse()
    for (const v of versions) {
      push(join(cliHome, v, 'node_modules', '@deepseek-ai', 'dsh', 'package.json'), null, 'dsh-cli')
      push(join(cliHome, v, 'node_modules', '@deepseek-ai', 'dsh-base', 'package.json'), null, 'dsh-cli')
      push(join(cliHome, v, 'package.json'), null, 'dsh-cli')
    }
  } catch { /* no ~/.dsh-cli */ }

  for (const c of candidates) {
    let version = c.version
    let readable = false
    try {
      const pkg = JSON.parse(readFileSync(c.anchor, 'utf8'))
      if (pkg && typeof pkg.version === 'string') version = pkg.version
      readable = true
    } catch { /* asar 内的 package.json 在普通 node 里读不到，交给 Electron 子进程 */ }
    const inAsar = /\.asar([\\/]|$)/i.test(c.anchor)
    if (c.requireReadable && !readable) continue
    if (readable || version || (inAsar && desktop && desktop.version)) {
      return { anchor: c.anchor, version: version || (inAsar ? desktop?.version || null : null), source: c.source }
    }
  }
  return { anchor: null, version: desktop?.version || null, source: null }
}

/** 如果本机有 DSH 导出的卡巴斯基根证书，给子进程补上（不覆盖用户已有设置）。 */
export function tlsEnvironment (env = process.env, home = defaultHome()) {
  if (env.NODE_EXTRA_CA_CERTS) return env
  const ca = join(home, 'kaspersky-ca.pem')
  if (safeExists(ca)) return { ...env, NODE_EXTRA_CA_CERTS: ca }
  return env
}
