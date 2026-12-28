import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import {
  mkdtemp,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises'
import { join } from 'node:path'
import { execFileSync, execFile } from 'node:child_process'
import { promisify } from 'node:util'

import {
  parseVersion,
  compareVersions,
  checkForUpdate,
  checkForRollback,
  downloadUpdate,
  buildAppImageHelper,
  applyUpdate,
  shellQuote,
} from './updates.mjs'

const execFileAsync = promisify(execFile)
const TEMP_ROOT = process.env.SAFETY_UPDATE_TMP || '/mnt/mydisk/safety-tmp'

async function makeTempDir (t) {
  await mkdir(TEMP_ROOT, { recursive: true })
  const dir = await mkdtemp(join(TEMP_ROOT, 'updates-test-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

async function withServer (handler, fn) {
  const server = createServer(handler)
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const { port } = server.address()
  const base = `http://127.0.0.1:${port}`
  try {
    return await fn(base)
  } finally {
    server.closeAllConnections?.()
    await new Promise((resolve) => server.close(resolve))
  }
}

function sha256 (buf) {
  return createHash('sha256').update(buf).digest('hex')
}

function makeRelease ({
  version,
  prerelease = version.includes('-'),
  draft = false,
  notes = '',
  assets = [],
  publishedAt = '2026-12-01T00:00:00Z',
}) {
  const tag = `v${version}`
  return {
    tag_name: tag,
    name: `DSH Safety Center ${tag}`,
    draft,
    prerelease,
    body: notes,
    html_url: `https://github.com/harm-m422/dsh-safety-center/releases/tag/${tag}`,
    published_at: publishedAt,
    assets,
  }
}

function jsonAsset (base, name, path, size) {
  return { name, browser_download_url: `${base}${path}`, size }
}

/* ------------------------------------------------------------------ *
 * 版本号
 * ------------------------------------------------------------------ */

test('parseVersion / compareVersions 支持 semver 预发布排序', () => {
  const p = parseVersion('0.5.0-beta.1')
  assert.deepEqual(
    { major: p.major, minor: p.minor, patch: p.patch, prerelease: p.prerelease },
    { major: 0, minor: 5, patch: 0, prerelease: ['beta', '1'] }
  )
  assert.deepEqual(parseVersion('v0.5.0').prerelease, [])
  assert.deepEqual(parseVersion('0.5.0+build.9').prerelease, [])
  assert.equal(parseVersion('nope'), null)
  assert.equal(parseVersion('1.2'), null)
  assert.equal(parseVersion(null), null)

  // 主链
  assert.ok(compareVersions('0.4.3', '0.5.0-beta.1') < 0)
  assert.ok(compareVersions('0.5.0-beta.1', '0.5.0') < 0)
  assert.ok(compareVersions('0.5.0', '0.5.1') < 0)
  assert.equal(compareVersions('v0.5.0', '0.5.0+build.7'), 0)

  // 预发布标识符顺序：数字按数值、数字 < 字母、标识符多者更大
  const ordered = [
    '1.0.0-1',
    '1.0.0-2',
    '1.0.0-alpha',
    '1.0.0-alpha.1',
    '1.0.0-alpha.beta',
    '1.0.0-beta',
    '1.0.0-beta.2',
    '1.0.0-beta.10',
    '1.0.0-beta.11',
    '1.0.0-rc.1',
    '1.0.0',
  ]
  for (let i = 0; i < ordered.length - 1; i++) {
    assert.ok(
      compareVersions(ordered[i], ordered[i + 1]) < 0,
      `${ordered[i]} 应小于 ${ordered[i + 1]}`
    )
  }
  assert.throws(() => compareVersions('bad', '0.5.0'), TypeError)
})

/* ------------------------------------------------------------------ *
 * checkForUpdate
 * ------------------------------------------------------------------ */

test('checkForUpdate: 稳定版跳过预发布，allowPrerelease 才接受', async () => {
  const requests = []
  await withServer(
    (req, res) => {
      requests.push(req)
      if (req.url === '/feed') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify({
          releases: [
            makeRelease({ version: '0.5.1-beta.1', prerelease: true }),
            makeRelease({ version: '0.5.0' }),
          ],
        }))
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const stable = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/feed`,
        platform: 'linux',
      })
      assert.equal(stable.ok, true)
      assert.equal(stable.hasUpdate, true)
      assert.equal(stable.latest.version, '0.5.0')
      assert.equal(stable.latest.prerelease, false)
      assert.equal(stable.current, '0.4.3')
      assert.equal(typeof stable.checkedAt, 'string')

      // 当前 0.5.0 已是最高正式版 → 跳过 0.5.1-beta.1
      const none = await checkForUpdate({
        current: '0.5.0',
        feedUrl: `${base}/feed`,
        platform: 'linux',
      })
      assert.equal(none.ok, true)
      assert.equal(none.hasUpdate, false)
      assert.equal(none.latest, null)

      // 显式允许预发布 → 选 0.5.1-beta.1
      const pre = await checkForUpdate({
        current: '0.5.0',
        feedUrl: `${base}/feed`,
        allowPrerelease: true,
        platform: 'linux',
      })
      assert.equal(pre.ok, true)
      assert.equal(pre.hasUpdate, true)
      assert.equal(pre.latest.version, '0.5.1-beta.1')
      assert.equal(pre.latest.prerelease, true)

      // GitHub API 请求头
      assert.ok(requests.length >= 3)
      assert.match(String(requests[0].headers.accept), /application\/vnd\.github\+json/)
      assert.equal(requests[0].headers['user-agent'], 'dsh-safety-center')
    }
  )
})

test('checkForUpdate: 当前是预发布时也考虑预发布，并跳过 draft', async () => {
  await withServer(
    (req, res) => {
      if (req.url === '/feed-has-stable') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify([
          makeRelease({ version: '0.5.0-beta.2', prerelease: true }),
          makeRelease({ version: '0.5.0-beta.10', prerelease: true }),
          makeRelease({ version: '0.5.0' }),
          makeRelease({ version: '0.9.0', draft: true }),
          makeRelease({ version: '0.4.3' }),
        ]))
        return
      }
      if (req.url === '/feed-only-pre') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify([
          makeRelease({ version: '0.5.0-beta.2', prerelease: true }),
          makeRelease({ version: '0.5.0-beta.10', prerelease: true }),
          makeRelease({ version: '0.4.3' }),
        ]))
        return
      }
      if (req.url === '/feed-pre') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify([
          makeRelease({ version: '0.5.0-alpha.9', prerelease: true }),
          makeRelease({ version: '0.5.0-beta.1', prerelease: true }),
          makeRelease({ version: '0.4.3' }),
        ]))
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      // 预发布当前版本 + 有更高的正式版 → 选正式版
      const r1 = await checkForUpdate({
        current: '0.5.0-beta.1',
        feedUrl: `${base}/feed-has-stable`,
        platform: 'linux',
      })
      assert.equal(r1.ok, true)
      assert.equal(r1.latest.version, '0.5.0')

      // 预发布当前版本 + 只有预发布更高 → 选 beta.10（数值比较）
      const r2 = await checkForUpdate({
        current: '0.5.0-beta.1',
        feedUrl: `${base}/feed-only-pre`,
        platform: 'linux',
        allowPrerelease: false,
      })
      assert.equal(r2.ok, true)
      assert.equal(r2.latest.version, '0.5.0-beta.10')

      // 稳定版当前 + allowPrerelease → 选预发布
      const r3 = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/feed-pre`,
        platform: 'linux',
        allowPrerelease: true,
      })
      assert.equal(r3.ok, true)
      assert.equal(r3.latest.version, '0.5.0-beta.1')
    }
  )
})

test('checkForUpdate: 资产选择与元数据（AppImage / Setup / Portable / 其他平台）', async () => {
  const notes = 'n'.repeat(5000) + '\n'
  const feed = (base) => [
    makeRelease({
      version: '0.5.0',
      notes,
      publishedAt: '2026-12-17T08:00:00Z',
      assets: [
        jsonAsset(base, 'DSH-Safety-Center-0.5.0-arm64.AppImage', '/arm.AppImage', 10),
        jsonAsset(base, 'DSH-Safety-Center-0.5.0-x86_64.AppImage', '/x64.AppImage', 2048),
        jsonAsset(base, 'DSH-Safety-Center-Setup-0.5.0.exe', '/setup.exe', 4096),
        jsonAsset(base, 'DSH-Safety-Center-Portable-0.5.0.exe', '/portable.exe', 3072),
        jsonAsset(base, 'SHA256SUMS.txt', '/SHA256SUMS.txt', 100),
        { name: 'notes.txt' },
      ],
    }),
  ]

  await withServer(
    (req, res) => {
      if (req.url === '/feed') {
        res.writeHead(200, { 'content-type': 'application/json' })
        // 这里用 base 的相对路径不行，下面再用请求 host 拼
        const base = `http://${req.headers.host}`
        res.end(JSON.stringify(feed(base)))
        return
      }
      if (req.url === '/feed-portable') {
        const base = `http://${req.headers.host}`
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify([
          makeRelease({
            version: '0.5.0',
            assets: [
              jsonAsset(base, 'DSH-Safety-Center-Portable-0.5.0.exe', '/portable.exe', 3072),
              jsonAsset(base, 'SHA256SUMS.txt', '/SHA256SUMS.txt', 100),
            ],
          }),
        ]))
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const linux = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/feed`,
        platform: 'linux',
        arch: 'x64',
      })
      assert.equal(linux.ok, true)
      assert.equal(linux.latest.version, '0.5.0')
      assert.equal(linux.latest.tag, 'v0.5.0')
      assert.equal(linux.latest.name, 'DSH Safety Center v0.5.0')
      assert.equal(linux.latest.prerelease, false)
      assert.equal(linux.latest.notes.length, 4000)
      assert.equal(linux.latest.notes, notes.trim().slice(0, 4000))
      assert.equal(
        linux.latest.htmlUrl,
        'https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.5.0'
      )
      assert.equal(linux.latest.publishedAt, '2026-12-17T08:00:00Z')
      assert.deepEqual(linux.latest.asset, {
        name: 'DSH-Safety-Center-0.5.0-x86_64.AppImage',
        url: `${base}/x64.AppImage`,
        size: 2048,
      })
      assert.equal(linux.latest.checksumUrl, `${base}/SHA256SUMS.txt`)

      const win = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/feed`,
        platform: 'win32',
      })
      assert.equal(win.latest.asset.name, 'DSH-Safety-Center-Setup-0.5.0.exe')

      const portable = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/feed-portable`,
        platform: 'win32',
      })
      assert.equal(portable.latest.asset.name, 'DSH-Safety-Center-Portable-0.5.0.exe')

      const other = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/feed`,
        platform: 'darwin',
      })
      assert.equal(other.ok, true)
      assert.equal(other.hasUpdate, true)
      assert.equal(other.latest.asset, null)
    }
  )
})

test('checkForRollback: 选同一 major.minor 下最高、带安装包和校验的旧版本', async () => {
  const baseAssets = (version) => [
    { name: `DSH-Safety-Center-Setup-${version}.exe`, browser_download_url: `https://example.test/Setup-${version}.exe`, size: 123 },
    { name: 'SHA256SUMS.txt', browser_download_url: 'https://example.test/SHA256SUMS.txt', size: 10 },
  ]
  await withServer(
    (req, res) => {
      if (req.url === '/feed-rollback') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify([
          makeRelease({ version: '0.6.2-beta', prerelease: true, assets: baseAssets('0.6.2-beta') }),
          makeRelease({ version: '0.6.1-beta', prerelease: true, assets: baseAssets('0.6.1-beta') }),
          makeRelease({ version: '0.6.0-beta.12', prerelease: true, assets: [] }),
          makeRelease({ version: '0.6.0-beta.11', prerelease: true, assets: baseAssets('0.6.0-beta.11') }),
          makeRelease({ version: '0.6.0-beta.10', prerelease: true, assets: baseAssets('0.6.0-beta.10') }),
          makeRelease({ version: '0.5.0', assets: baseAssets('0.5.0') }),
          makeRelease({ version: '0.6.0-beta.13', prerelease: true, assets: baseAssets('0.6.0-beta.13'), draft: true }),
        ]))
        return
      }
      if (req.url === '/feed-no-rollback') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify([
          makeRelease({ version: '0.6.1-beta.1', prerelease: true, assets: baseAssets('0.6.1-beta.1') }),
          makeRelease({ version: '0.5.0', assets: baseAssets('0.5.0') }),
        ]))
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const rollback = await checkForRollback({
        current: '0.6.1-beta.1',
        feedUrl: `${base}/feed-rollback`,
        platform: 'win32',
      })
      assert.equal(rollback.ok, true)
      assert.equal(rollback.hasRollback, true)
      assert.equal(rollback.latest.version, '0.6.1-beta')
      assert.equal(rollback.latest.asset.name, 'DSH-Safety-Center-Setup-0.6.1-beta.exe')
      assert.match(rollback.latest.checksumUrl, /SHA256SUMS\.txt$/)

      // Only a different minor version is lower: do not jump to 0.5.0.
      const none = await checkForRollback({
        current: '0.6.1-beta.1',
        feedUrl: `${base}/feed-no-rollback`,
        platform: 'win32',
      })
      assert.equal(none.ok, true)
      assert.equal(none.hasRollback, false)
      assert.equal(none.latest, null)
    }
  )
})

test('checkForUpdate: SAFETY_UPDATE_FEED 环境变量可覆盖默认源，显式参数优先', async () => {
  const old = process.env.SAFETY_UPDATE_FEED
  try {
    await withServer(
      (req, res) => {
        if (req.url === '/env') {
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify([makeRelease({ version: '0.6.0' })]))
          return
        }
        if (req.url === '/explicit') {
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ releases: [makeRelease({ version: '0.7.0' })] }))
          return
        }
        res.writeHead(404)
        res.end('nope')
      },
      async (base) => {
        process.env.SAFETY_UPDATE_FEED = `${base}/env`
        const fromEnv = await checkForUpdate({ current: '0.4.3', platform: 'linux' })
        assert.equal(fromEnv.ok, true)
        assert.equal(fromEnv.latest.version, '0.6.0')

        const explicit = await checkForUpdate({
          current: '0.4.3',
          feedUrl: `${base}/explicit`,
          platform: 'linux',
        })
        assert.equal(explicit.ok, true)
        assert.equal(explicit.latest.version, '0.7.0')
      }
    )
  } finally {
    if (old === undefined) delete process.env.SAFETY_UPDATE_FEED
    else process.env.SAFETY_UPDATE_FEED = old
  }
})

test('checkForUpdate: 500 / 坏 JSON / 坏结构 / 网络错误都返回 ok:false 而不抛出', async () => {
  await withServer(
    (req, res) => {
      if (req.url === '/500') {
        res.writeHead(500, { 'content-type': 'application/json' })
        res.end('{"message":"boom"}')
        return
      }
      if (req.url === '/badjson') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end('{not json')
        return
      }
      if (req.url === '/badshape') {
        res.writeHead(200, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ nope: true }))
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const r500 = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/500`,
        platform: 'linux',
      })
      assert.equal(r500.ok, false)
      assert.match(r500.error, /500/)
      assert.equal(r500.hasUpdate, undefined)
      assert.equal(typeof r500.checkedAt, 'string')

      const badJson = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/badjson`,
        platform: 'linux',
      })
      assert.equal(badJson.ok, false)
      assert.match(badJson.error, /JSON/i)

      const badShape = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/badshape`,
        platform: 'linux',
      })
      assert.equal(badShape.ok, false)
      assert.match(badShape.error, /releases|格式/)

      const thrown = await checkForUpdate({
        current: '0.4.3',
        feedUrl: `${base}/never`,
        platform: 'linux',
        fetchImpl: async () => { throw new Error('network down') },
      })
      assert.equal(thrown.ok, false)
      assert.match(thrown.error, /network down/)

      const badCurrent = await checkForUpdate({
        current: 'not-a-version',
        feedUrl: `${base}/never`,
        platform: 'linux',
      })
      assert.equal(badCurrent.ok, false)
      assert.match(badCurrent.error, /版本号/)
    }
  )
})

/* ------------------------------------------------------------------ *
 * downloadUpdate
 * ------------------------------------------------------------------ */

test('downloadUpdate: 校验成功、流式写入、改名为正式文件并清理 .part', async (t) => {
  const assetName = 'DSH-Safety-Center-0.5.0-x86_64.AppImage'
  const payload = Buffer.alloc(300 * 1024 + 7)
  for (let i = 0; i < payload.length; i++) payload[i] = (i * 31 + 7) & 0xff
  const digest = sha256(payload)
  const checksumText = `${'0'.repeat(64)}  DSH-Safety-Center-0.5.0-arm64.AppImage\n${digest}  ${assetName}\n`

  await withServer(
    (req, res) => {
      if (req.url === '/SHA256SUMS.txt') {
        res.writeHead(200, { 'content-type': 'text/plain' })
        res.end(checksumText)
        return
      }
      if (req.url === '/asset') {
        res.writeHead(200, {
          'content-type': 'application/octet-stream',
          'content-length': payload.length,
        })
        let offset = 0
        const pump = () => {
          if (offset >= payload.length) {
            res.end()
            return
          }
          const end = Math.min(offset + 64 * 1024, payload.length)
          res.write(payload.subarray(offset, end))
          offset = end
          setImmediate(pump)
        }
        pump()
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const dir = await makeTempDir(t)
      const result = await downloadUpdate({
        asset: { name: assetName, url: `${base}/asset`, size: payload.length },
        checksumUrl: `${base}/SHA256SUMS.txt`,
        version: '0.5.0',
        destDir: dir,
      })
      assert.equal(result.ok, true, result.ok ? '' : result.error)
      assert.equal(result.name, assetName)
      assert.equal(result.bytes, payload.length)
      assert.equal(result.sha256, digest)
      assert.equal(result.path, join(dir, assetName))
      assert.deepEqual(await readFile(result.path), payload)
      assert.deepEqual(await readdir(dir), [assetName])
      if (process.platform !== 'win32') {
        assert.equal((await stat(result.path)).mode & 0o777, 0o755)
      }
    }
  )
})

test('downloadUpdate: 支持 sha256sum 的 *filename 二进制格式', async (t) => {
  const assetName = 'DSH-Safety-Center-0.5.0-x86_64.AppImage'
  const payload = Buffer.from('binary-mode checksum test payload\n')
  const digest = sha256(payload)
  const checksumText = `${digest} *${assetName}\n${'1'.repeat(64)}  other.txt\n`

  await withServer(
    (req, res) => {
      if (req.url === '/sums') {
        res.writeHead(200, { 'content-type': 'text/plain' })
        res.end(checksumText)
        return
      }
      if (req.url === '/asset') {
        res.writeHead(200, { 'content-type': 'application/octet-stream' })
        res.end(payload)
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const dir = await makeTempDir(t)
      const result = await downloadUpdate({
        asset: { name: assetName, url: `${base}/asset` },
        checksumUrl: `${base}/sums`,
        version: '0.5.0',
        destDir: dir,
      })
      assert.equal(result.ok, true, result.ok ? '' : result.error)
      assert.equal(result.sha256, digest)
      assert.deepEqual(await readFile(result.path), payload)
    }
  )
})

test('downloadUpdate: SHA-256 不匹配时拒绝安装并删除 .part', async (t) => {
  const assetName = 'DSH-Safety-Center-0.5.0-x86_64.AppImage'
  const payload = Buffer.from('the real payload')
  const wrong = sha256(Buffer.from('different payload'))
  const checksumText = `${wrong}  ${assetName}\n`

  await withServer(
    (req, res) => {
      if (req.url === '/sums') {
        res.writeHead(200, { 'content-type': 'text/plain' })
        res.end(checksumText)
        return
      }
      if (req.url === '/asset') {
        res.writeHead(200, { 'content-type': 'application/octet-stream' })
        res.end(payload)
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const dir = await makeTempDir(t)
      const result = await downloadUpdate({
        asset: { name: assetName, url: `${base}/asset` },
        checksumUrl: `${base}/sums`,
        version: '0.5.0',
        destDir: dir,
      })
      assert.equal(result.ok, false)
      assert.match(result.error, /SHA-256/)
      assert.deepEqual(await readdir(dir), [])
    }
  )
})

test('downloadUpdate: 校验文件缺失/无法解析/没有对应条目都拒绝下载', async (t) => {
  const assetName = 'DSH-Safety-Center-0.5.0-x86_64.AppImage'
  let assetHits = 0
  await withServer(
    (req, res) => {
      if (req.url === '/sums-404') {
        res.writeHead(404)
        res.end('not found')
        return
      }
      if (req.url === '/sums-garbage') {
        res.writeHead(200, { 'content-type': 'text/plain' })
        res.end('this is not a checksum file\n')
        return
      }
      if (req.url === '/sums-other') {
        res.writeHead(200, { 'content-type': 'text/plain' })
        res.end(`${'a'.repeat(64)}  something-else.AppImage\n`)
        return
      }
      if (req.url === '/asset') {
        assetHits++
        res.writeHead(200, { 'content-type': 'application/octet-stream' })
        res.end('payload')
        return
      }
      res.writeHead(404)
      res.end('not found')
    },
    async (base) => {
      const dir = await makeTempDir(t)
      const asset = { name: assetName, url: `${base}/asset` }
      for (const sums of ['/sums-404', '/sums-garbage', '/sums-other']) {
        const result = await downloadUpdate({
          asset,
          checksumUrl: `${base}${sums}`,
          version: '0.5.0',
          destDir: dir,
        })
        assert.equal(result.ok, false, sums)
        assert.equal(typeof result.error, 'string')
      }
      const noChecksum = await downloadUpdate({
        asset,
        checksumUrl: '',
        version: '0.5.0',
        destDir: dir,
      })
      assert.equal(noChecksum.ok, false)
      assert.match(noChecksum.error, /SHA256SUMS|校验/)
      // 校验没过之前不应该开始下载安装包
      assert.equal(assetHits, 0)
      assert.deepEqual(await readdir(dir), [])
    }
  )
})

/* ------------------------------------------------------------------ *
 * 安装 / 脚本生成
 * ------------------------------------------------------------------ */

test('buildAppImageHelper: 单引号转义所有路径，脚本通过 sh -n 语法检查', async (t) => {
  const dir = await makeTempDir(t)
  const file = "/opt/up d/My 'new' $file.AppImage"
  const appImage = "/opt/DSH 'Safety' $HOME/app.AppImage"
  const script = buildAppImageHelper({ file, appImage, parentPid: 4321 })

  assert.ok(script.startsWith('#!/bin/sh\n'))
  assert.ok(script.includes('while kill -0 4321 2>/dev/null; do sleep 0.3; done'))
  assert.ok(script.includes(shellQuote(file)))
  assert.ok(script.includes(shellQuote(appImage)))
  assert.ok(script.includes(`cp ${shellQuote(file)} ${shellQuote(appImage)}".new.$$" && chmod 755 ${shellQuote(appImage)}".new.$$" && mv ${shellQuote(appImage)}".new.$$" ${shellQuote(appImage)}`))
  assert.ok(script.includes(`( ${shellQuote(appImage)} >/dev/null 2>&1 & )`))

  const scriptPath = join(dir, 'helper.sh')
  await writeFile(scriptPath, script, { mode: 0o755 })
  await execFileAsync('/bin/sh', ['-n', scriptPath])

  assert.throws(() => buildAppImageHelper({ file, appImage, parentPid: 0 }), /parentPid/)
  assert.equal(shellQuote("a'b"), "'a'\\''b'")
})

test('applyUpdate: 非 AppImage / 不支持平台 / 安装包缺失都返回错误', async (t) => {
  const dir = await makeTempDir(t)

  const noEnv = applyUpdate({
    file: '/tmp/fake.AppImage',
    platform: 'linux',
    env: { SAFETY_UPDATE_TMP: dir },
    parentPid: 123,
    now: 1,
  })
  assert.deepEqual(noEnv, {
    ok: false,
    error: '当前不是 AppImage 运行，无法自动安装；请从发布页下载安装包',
  })

  const darwin = applyUpdate({
    file: '/tmp/fake.dmg',
    platform: 'darwin',
    env: {},
    parentPid: 123,
    now: 1,
  })
  assert.deepEqual(darwin, { ok: false, error: '不支持自动安装的平台' })

  const missingExe = applyUpdate({
    file: join(dir, 'missing.exe'),
    platform: 'win32',
    env: {},
    parentPid: 123,
    now: 1,
  })
  assert.equal(missingExe.ok, false)
  assert.match(missingExe.error, /找不到更新安装包|missing\.exe/)
})

test('applyUpdate: Linux 下等待父进程退出后安全替换并重启 AppImage', async (t) => {
  const root = await makeTempDir(t)
  // 目录名带单引号、空格、$() 注入尝试；转义失效则 pwned 会被创建
  const pwned = join(root, 'pwned')
  const weird = join(root, `we ird ' $ (touch ${pwned})`)
  await mkdir(weird, { recursive: true })

  const appImage = join(weird, 'DSH Safety App.AppImage')
  const newFile = join(weird, 'new $file.AppImage')
  const marker = join(root, 'relaunched.marker')

  await writeFile(appImage, '#!/bin/sh\nexit 0\n', { mode: 0o755 })
  const newContent = `#!/bin/sh\nprintf '%s' 'ok' > ${shellQuote(marker)}\n`
  await writeFile(newFile, newContent, { mode: 0o755 })

  // 一个已经退出的进程 PID → helper 里的等待循环立刻结束
  const deadPid = Number(execFileSync('/bin/sh', ['-c', 'echo $$']).toString().trim())

  const result = applyUpdate({
    file: newFile,
    assetName: 'DSH-Safety-Center-0.5.0-x86_64.AppImage',
    platform: 'linux',
    env: { APPIMAGE: appImage, SAFETY_UPDATE_TMP: root },
    parentPid: deadPid,
    now: 1234567890,
  })
  assert.equal(result.ok, true, result.error)
  assert.equal(result.scheduled, true)
  assert.equal(result.newFile, newFile)
  assert.equal(result.target, appImage)
  assert.equal(result.parentPid, deadPid)
  assert.ok(result.script.startsWith(root))
  assert.equal((await stat(result.script)).mode & 0o777, 0o755)

  // 轮询等待新的 AppImage 被拉起并写 marker
  let seen = false
  for (let i = 0; i < 200; i++) {
    try {
      await stat(marker)
      seen = true
      break
    } catch { /* 还没写出来 */ }
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  assert.equal(seen, true, 'helper 没有重新启动新的 AppImage')
  assert.equal(await readFile(marker, 'utf8'), 'ok')
  assert.equal(await readFile(appImage, 'utf8'), newContent)
  assert.equal((await stat(appImage)).mode & 0o777, 0o755)
  await assert.rejects(() => stat(pwned), '路径注入不应被执行')

  const names = await readdir(weird)
  assert.ok(!names.some((n) => n.includes('.new.')), '不应残留 .new 临时文件')
})
