import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import {
  detectDesktop,
  detectHostInfo,
  parseWindowsUninstallOutput,
} from './runtime.mjs'

const ENV_KEYS = [
  'DSH_DESKTOP_DIR',
  'DSH_DESKTOP_ROOT',
  'DSH_INSTALL_DIR',
  'DSH_LAUNCH_EXE',
  'DSH_INSTALL_ANCHOR',
]

function snapshotEnv () {
  return Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]))
}

function restoreEnv (snapshot) {
  for (const key of ENV_KEYS) {
    if (snapshot[key] === undefined) delete process.env[key]
    else process.env[key] = snapshot[key]
  }
}

async function makeDesktop (home, { unpacked = true, version = '0.3.0-rc.5' } = {}) {
  const root = join(home, 'DSH')
  const resources = join(root, 'resources')
  await mkdir(join(resources, 'runtime', 'primary-runtime'), { recursive: true })
  await writeFile(
    join(resources, 'runtime', 'primary-runtime', 'runtime.json'),
    JSON.stringify({ desktopVersion: version }),
  )
  await writeFile(join(root, 'DeepSeek Harness.exe'), '')
  if (unpacked) {
    await mkdir(join(resources, 'app', 'dsh'), { recursive: true })
    await writeFile(join(resources, 'app', 'package.json'), '{}')
    await writeFile(
      join(resources, 'app', 'dsh', 'package.json'),
      JSON.stringify({ name: '@deepseek-ai/dsh', version }),
    )
  } else {
    await writeFile(join(resources, 'app.asar'), '')
  }
  return { root, resources }
}

test('detectDesktop accepts unpacked resources/app and anchors on dsh/package.json', async () => {
  const home = await mkdtemp(join(tmpdir(), 'dsh-runtime-unpacked-'))
  const saved = snapshotEnv()
  try {
    for (const key of ENV_KEYS) delete process.env[key]
    const { root } = await makeDesktop(home, { unpacked: true })
    // Simulate DSH_INSTALL_DIR pointing deep inside the package, not at the app root.
    process.env.DSH_INSTALL_DIR = join(root, 'resources', 'app', 'dsh', 'node_modules', '@deepseek-ai', 'dsh')

    const desktop = detectDesktop()
    assert.ok(desktop, 'unpacked DSH desktop should be detected via ancestor candidates')
    assert.equal(desktop.appRoot, root)
    assert.equal(desktop.anchor, join(root, 'resources', 'app', 'dsh', 'package.json'))
    assert.equal(desktop.version, '0.3.0-rc.5')

    const host = detectHostInfo()
    assert.equal(host.anchor, desktop.anchor)
    assert.equal(host.version, '0.3.0-rc.5')
    assert.equal(host.source, 'dsh-desktop')
  } finally {
    restoreEnv(saved)
    await rm(home, { recursive: true, force: true })
  }
})

test('detectDesktop still supports app.asar installs', async () => {
  const home = await mkdtemp(join(tmpdir(), 'dsh-runtime-asar-'))
  const saved = snapshotEnv()
  try {
    for (const key of ENV_KEYS) delete process.env[key]
    const { root } = await makeDesktop(home, { unpacked: false })
    process.env.DSH_DESKTOP_DIR = root

    const desktop = detectDesktop()
    assert.ok(desktop)
    assert.equal(desktop.anchor, join(root, 'resources', 'app.asar', 'dsh', 'package.json'))
    assert.equal(desktop.version, '0.3.0-rc.5')
  } finally {
    restoreEnv(saved)
    await rm(home, { recursive: true, force: true })
  }
})

test('parseWindowsUninstallOutput derives roots from InstallLocation / DisplayIcon / UninstallString', () => {
  const output = [
    'HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\dsh',
    '    DisplayName    REG_SZ    DeepSeek Harness',
    '    DisplayIcon    REG_SZ    D:\\DSH\\DeepSeek Harness.exe,0',
    '    InstallLocation    REG_SZ    D:\\DSH',
    '    UninstallString    REG_SZ    "D:\\DSH\\Uninstall DeepSeek Harness.exe" /currentuser',
    '',
    'HKEY_LOCAL_MACHINE\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\dsh2',
    '    DisplayName    REG_SZ    DeepSeek Harness',
    '    DisplayIcon    REG_SZ    "C:\\Program Files\\DeepSeek Harness\\DeepSeek Harness.exe",0',
    '    UninstallString    REG_SZ    MsiExec.exe /I{00000000-0000-0000-0000-000000000000}',
  ].join('\r\n')
  assert.deepEqual(parseWindowsUninstallOutput(output).sort(), [
    'C:\\Program Files\\DeepSeek Harness',
    'D:\\DSH',
  ])
  assert.deepEqual(parseWindowsUninstallOutput(''), [])
})
