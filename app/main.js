/**
 * DSH 安全中心 · Electron 独立窗口
 *
 * 打包后：
 *   - 主进程在 app.asar 里，服务端 / providers / 静态页面在 process.resourcesPath
 *   - 本地服务用同一个 exe 以 ELECTRON_RUN_AS_NODE 方式启动
 *   - 只监听 127.0.0.1；窗口加载本地页面
 *
 * 环境变量：
 *   DSH_HOME / DSH_PROFILE   要体检的 DSH
 *   SAFETY_PORT              首选本地端口（默认 8787；占用时自动换）
 *   SAFETY_DATA_DIR          日志目录（默认 %LOCALAPPDATA%\dsh-safety-center；Linux 为 ~/.dsh/safety/center）
 *   SAFETY_CAPTURE           无头自动截图后退出（验证用）
 */
const { app, BrowserWindow, dialog, Menu } = require('electron')
const { spawn } = require('node:child_process')
const path = require('node:path')
const fs = require('node:fs')
const http = require('node:http')
const os = require('node:os')
const net = require('node:net')

const RESOURCES_ROOT = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..')
const SERVER_SCRIPT = path.join(RESOURCES_ROOT, 'adapters', 'server.mjs')
const CAPTURE = process.env.SAFETY_CAPTURE || ''
const REQUESTED_PORT = Number(process.env.SAFETY_PORT || 0)
const DSH_HOME = path.resolve(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'))
const DATA_DIR = process.env.SAFETY_DATA_DIR
  ? path.resolve(process.env.SAFETY_DATA_DIR)
  : process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'dsh-safety-center')
    : path.join(os.homedir(), '.dsh', 'safety', 'center')
const LOG_DIR = path.join(DATA_DIR, 'app-logs')

function findDshNode() {
  const candidates = []
  const nodeBinary = process.platform === 'win32' ? 'node.exe' : 'node'
  if (process.env.DSH_SAFETY_SERVER_NODE) candidates.push(process.env.DSH_SAFETY_SERVER_NODE)
  const roots = []
  if (process.env.DSH_DESKTOP_DIR) roots.push(process.env.DSH_DESKTOP_DIR)
  if (process.env.DSH_INSTALL_DIR) roots.push(process.env.DSH_INSTALL_DIR)
  if (process.platform === 'win32') {
    if (process.env.LOCALAPPDATA) roots.push(path.join(process.env.LOCALAPPDATA, 'Programs', 'DeepSeek Harness'))
    if (process.env.ProgramFiles) roots.push(path.join(process.env.ProgramFiles, 'DeepSeek Harness'))
    const pf86 = process.env['ProgramFiles(x86)']
    if (pf86) roots.push(path.join(pf86, 'DeepSeek Harness'))
  }
  for (const root of roots) {
    for (const base of [root, path.join(root, 'resources')]) {
      const runtimeRoot = path.join(base, 'runtime')
      try {
        for (const entry of fs.readdirSync(runtimeRoot, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue
          candidates.push(path.join(runtimeRoot, entry.name, 'dependencies', 'node', 'bin', nodeBinary))
        }
      } catch { /* not a DSH runtime dir */ }
    }
  }
  return candidates.find((p) => { try { return fs.existsSync(p) } catch { return false } }) || null
}

const NODE_RUNTIME = (() => {
  const dshNode = findDshNode()
  if (dshNode) return dshNode
  const bundled = path.join(RESOURCES_ROOT, 'node', process.platform === 'win32' ? 'node.exe' : 'node')
  return fs.existsSync(bundled) ? bundled : process.execPath
})()

let server = null
let win = null
let port = 0
let quitting = false
let serverReady = false
let serverExited = false

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function appLog(message) {
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true })
    fs.appendFileSync(path.join(LOG_DIR, 'app.log'), '[' + new Date().toISOString() + '] ' + message + '\n')
  } catch { /* ignore */ }
}

function existingProfile(home, name) {
  if (!name) return false
  const dir = path.join(home, 'profiles', name)
  return fs.existsSync(path.join(dir, 'package.json')) || fs.existsSync(path.join(dir, 'cordis.yml')) || fs.existsSync(path.join(dir, 'cordis.patch.yml'))
}

function detectProfile(home) {
  if (process.env.DSH_PROFILE && existingProfile(home, process.env.DSH_PROFILE)) return process.env.DSH_PROFILE
  for (const name of ['desktop', 'web', 'lab']) if (existingProfile(home, name)) return name
  try {
    const dirs = fs.readdirSync(path.join(home, 'profiles'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
    for (const name of dirs) if (existingProfile(home, name)) return name
  } catch { /* no profiles */ }
  return process.env.DSH_PROFILE || 'web'
}

function getFreePort(start) {
  return new Promise((resolve, reject) => {
    const tryPort = (p) => {
      if (p > 65535) { reject(new Error('找不到可用端口')); return }
      const srv = net.createServer()
      srv.once('error', () => { srv.close(); tryPort(p + 1) })
      srv.listen(p, '127.0.0.1', () => {
        const actual = srv.address().port
        srv.close(() => resolve(actual))
      })
    }
    tryPort(start)
  })
}

function startServer(profile, selectedPort) {
  if (!fs.existsSync(SERVER_SCRIPT)) throw new Error('找不到本地服务文件：' + SERVER_SCRIPT)
  fs.mkdirSync(LOG_DIR, { recursive: true })
  const outFd = fs.openSync(path.join(LOG_DIR, 'server.out.log'), 'w')
  const errFd = fs.openSync(path.join(LOG_DIR, 'server.err.log'), 'w')
  const env = { ...process.env, DSH_HOME, DSH_PROFILE: profile }
  if (NODE_RUNTIME === process.execPath) env.ELECTRON_RUN_AS_NODE = '1'
  else delete env.ELECTRON_RUN_AS_NODE
  server = spawn(NODE_RUNTIME, [
    SERVER_SCRIPT,
    '--home', DSH_HOME,
    '--profile', profile,
    '--port', String(selectedPort),
  ], {
    env,
    cwd: RESOURCES_ROOT,
    stdio: ['ignore', outFd, errFd],
    windowsHide: true,
  })
  fs.closeSync(outFd)
  fs.closeSync(errFd)
  server.on('error', (error) => {
    serverExited = true
    appLog('spawn error: ' + (error && error.message ? error.message : String(error)))
  })
  server.on('exit', (code, signal) => {
    serverExited = true
    appLog('server exited code=' + code + ' signal=' + signal)
    if (quitting || !serverReady) return
    if (CAPTURE) return
    dialog.showErrorBox('DSH 安全中心', '本地服务意外退出。\n日志：' + LOG_DIR)
    quitting = true
    app.quit()
  })
}

function waitForServer(timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs
  return new Promise((resolve) => {
    const finish = (ok) => resolve(ok)
    const ping = () => {
      if (serverExited) return finish(false)
      const req = http.get({ host: '127.0.0.1', port, path: '/api/health', timeout: 800 }, (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => { body += chunk })
        res.on('end', () => {
          if (res.statusCode === 200) {
            try {
              const info = JSON.parse(body)
              if (info && info.service === 'dsh-safety-center') return finish(true)
            } catch { /* try again */ }
          }
          if (Date.now() > deadline) finish(false)
          else setTimeout(ping, 250)
        })
      })
      req.on('error', () => {
        if (Date.now() > deadline) finish(false)
        else setTimeout(ping, 250)
      })
      req.on('timeout', () => {
        req.destroy()
        if (Date.now() > deadline) finish(false)
        else setTimeout(ping, 250)
      })
    }
    ping()
  })
}

function fail(message) {
  serverReady = false
  appLog('STARTUP FAILED: ' + message)
  if (CAPTURE) {
    console.error(message)
  } else {
    dialog.showErrorBox('DSH 安全中心', message)
  }
  quitting = true
  try { if (server && !server.killed) server.kill() } catch { /* ignore */ }
  app.exit(1)
}

function iconPath() {
  const iconName = process.platform === 'win32' ? 'icon.ico' : 'icon.png'
  return app.isPackaged
    ? path.join(process.resourcesPath, iconName)
    : path.join(__dirname, '..', 'build', iconName)
}

async function createWindow() {
  const icon = iconPath()
  win = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    title: 'DSH 安全中心',
    backgroundColor: '#eef2f7',
    autoHideMenuBar: true,
    show: false,
    icon: fs.existsSync(icon) ? icon : undefined,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  })
  win.setMenuBarVisibility(false)
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  const allowedPrefix = 'http://127.0.0.1:' + port + '/'
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(allowedPrefix)) event.preventDefault()
  })
  win.once('ready-to-show', () => { if (!CAPTURE) win.show() })
  await win.loadURL('http://127.0.0.1:' + port + '/')
}

async function captureAndQuit() {
  const deadline = Date.now() + 25000
  while (Date.now() < deadline) {
    const live = await win.webContents.executeJavaScript(
      "document.documentElement.dataset.live === '1'",
      true,
    ).catch(() => false)
    if (live) break
    await sleep(300)
  }
  await sleep(800)
  const img = await win.webContents.capturePage()
  const dir = path.dirname(CAPTURE)
  if (dir) fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(CAPTURE, img.toPNG())
  appLog('captured ' + CAPTURE + ' ' + JSON.stringify(win.getBounds()))
  console.log('[app] captured', win.getBounds())
  quitting = true
  app.quit()
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  if (process.platform === 'win32') app.setAppUserModelId('com.dsh.safetycenter')
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore()
      win.show()
      win.focus()
    }
  })
  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    try {
      const profile = detectProfile(DSH_HOME)
      port = await getFreePort(REQUESTED_PORT > 0 ? REQUESTED_PORT : 8787)
      startServer(profile, port)
      const up = await waitForServer(30000)
      if (!up) {
        fail('本地服务没有在 30 秒内就绪。\n日志：' + LOG_DIR)
        return
      }
      serverReady = true
      await createWindow()
      if (CAPTURE) await captureAndQuit()
    } catch (error) {
      fail('启动失败：' + (error && error.message ? error.message : String(error)) + '\n日志：' + LOG_DIR)
    }
  })
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
  app.on('before-quit', () => {
    quitting = true
    if (server && !server.killed) {
      try { server.kill() } catch { /* ignore */ }
    }
  })
}
