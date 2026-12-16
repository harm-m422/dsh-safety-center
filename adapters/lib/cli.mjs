/**
 * 跑外部 Node CLI 的公共实现。
 *
 * 不用 execFile 的管道 stdio：在 DSH 的 Windows 沙箱里，未获授权的子进程无法创建命名管道，
 * 会直接得到 spawn EPERM。改成把 stdout/stderr 重定向到临时文件，沙箱内外都稳定，
 * 也顺便避免 maxBuffer 截断。
 */
import { spawn } from 'node:child_process'
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { detectCliRuntime, defaultHome, tlsEnvironment } from './runtime.mjs'

export function resolveCliRuntime () {
  return detectCliRuntime()
}

function safeRead (p) {
  try { return readFileSync(p, 'utf8') } catch { return '' }
}

/**
 * 启动一个不等待退出的 GUI 进程（例如 DSH 桌面版）。
 * 返回 { ok, pid } 或 { ok:false, error }。
 */
export async function launchDetached ({ command, args = [], cwd, env = process.env } = {}) {
  return await new Promise((resolve) => {
    let settled = false
    let timer = null
    let child = null
    const done = (result) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      resolve(result)
    }
    try {
      child = spawn(command, args, {
        detached: true,
        stdio: 'ignore',
        windowsHide: false,
        cwd,
        env,
      })
    } catch (error) {
      resolve({ ok: false, error: String(error?.message ?? error) })
      return
    }
    child.once('error', (error) => done({ ok: false, error: String(error?.message ?? error) }))
    child.once('spawn', () => {
      try { child.unref() } catch { /* ignore */ }
      done({ ok: true, pid: child.pid })
    })
    timer = setTimeout(() => done({ ok: false, error: '启动子进程超时' }), 5000)
  })
}

/**
 * 启动一个进程，把输出写到临时文件后读回。
 * 返回 { code, signal, stdout, stderr, timedOut, error? }，不抛异常。
 */
export function runProcess ({ command, args = [], env = process.env, cwd, timeout = 30000, shell = false, windowsHide = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-safety-'))
  const outPath = join(dir, 'stdout.log')
  const errPath = join(dir, 'stderr.log')
  let outFd = -1
  let errFd = -1
  let timedOut = false

  return new Promise((resolvePromise) => {
    let settled = false
    let child = null
    let timer = null
    let hardTimer = null

    const finish = (payload) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (hardTimer) clearTimeout(hardTimer)
      try { if (outFd >= 0) closeSync(outFd) } catch { /* ignore */ }
      try { if (errFd >= 0) closeSync(errFd) } catch { /* ignore */ }
      outFd = -1
      errFd = -1
      const stdout = safeRead(outPath)
      const stderr = safeRead(errPath)
      try { rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 }) } catch { /* ignore */ }
      resolvePromise({ ...payload, stdout, stderr, timedOut })
    }

    try {
      outFd = openSync(outPath, 'w')
      errFd = openSync(errPath, 'w')
      child = spawn(command, args, {
        env,
        cwd,
        shell,
        windowsHide,
        stdio: ['ignore', outFd, errFd],
      })
      child.once('error', (error) => {
        finish({ code: 1, signal: null, error })
      })
      child.once('close', (code, signal) => {
        finish({ code: typeof code === 'number' ? code : 1, signal })
      })
      timer = setTimeout(() => {
        timedOut = true
        try { child.kill() } catch { /* ignore */ }
        hardTimer = setTimeout(() => finish({ code: 124, signal: 'TIMEOUT' }), 2500)
      }, Math.max(1000, Number(timeout) || 30000))
    } catch (error) {
      finish({ code: 1, signal: null, error })
    }
  })
}

/**
 * 跑 package.json 里的 Node CLI。
 * 返回 { code, stdout, stderr }；失败也返回结构化结果，不抛异常。
 */
export async function runCli ({ file, args = [], env = {}, timeout = 30000, cwd, name } = {}) {
  const isJs = /\.(?:[cm]?js)$/i.test(String(file))
  const isPs1 = /\.ps1$/i.test(String(file))
  const isBatch = /\.(?:cmd|bat)$/i.test(String(file))
  let command = file
  let commandArgs = args
  let shell = false
  let childEnv = tlsEnvironment({ ...process.env, ...env }, env.DSH_HOME || defaultHome())

  if (isJs) {
    command = resolveCliRuntime()
    commandArgs = [file, ...args]
    // Node 会忽略它；Electron 需要它才会以纯 Node 方式启动。
    childEnv = { ...childEnv, ELECTRON_RUN_AS_NODE: '1' }
  } else if (isPs1) {
    command = 'powershell.exe'
    commandArgs = ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file, ...args]
  } else if (isBatch) {
    shell = true
  }

  try {
    const r = await runProcess({ command, args: commandArgs, env: childEnv, cwd, timeout, shell })
    return {
      code: r.code,
      signal: r.signal || null,
      stdout: r.stdout || '',
      stderr: r.stderr || (r.error ? String(r.error.message || r.error) : ''),
      timedOut: r.timedOut === true,
      command: name || command,
    }
  } catch (error) {
    return { code: 1, signal: null, stdout: '', stderr: String(error?.message ?? error), timedOut: false, command: name || command }
  }
}

/** 统一的错误描述：优先 stderr，其次超时/空输出。 */
export function describeRunFailure (r, what = 'CLI') {
  if (!r) return what + ' 没有输出'
  if (r.timedOut) return what + ' 超时'
  const stderr = String(r.stderr || '').trim()
  if (stderr) return what + ' 失败（exit ' + (r.code ?? '?') + '）：' + stderr.slice(0, 300)
  const stdout = String(r.stdout || '').trim()
  if (stdout) return what + ' 输出不是 JSON（exit ' + (r.code ?? '?') + '）：' + stdout.slice(0, 200)
  return what + ' 没有任何输出（exit ' + (r.code ?? '?') + '）'
}
