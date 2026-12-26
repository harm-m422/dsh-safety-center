/** 界面版本偏好：classic（preview/av）或 apple（preview/apple，Liquid Glass 新建模预览）。 */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'

export const UI_VERSIONS = ['classic', 'apple']

export function uiVersionPath (home) {
  return join(home, 'safety', 'ui.json')
}

export function readUiVersion (home) {
  try {
    const data = JSON.parse(readFileSync(uiVersionPath(home), 'utf8').replace(/^\uFEFF/, ''))
    return data && data.version === 'apple' ? 'apple' : 'classic'
  } catch { return 'apple' }
}

export function writeUiVersion (home, version) {
  if (!UI_VERSIONS.includes(version)) throw new Error('unknown UI version: ' + version)
  const file = uiVersionPath(home)
  mkdirSync(dirname(file), { recursive: true })
  const tmp = file + '.tmp-' + process.pid + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
  writeFileSync(tmp, JSON.stringify({ version }, null, 2) + '\n', 'utf8')
  renameSync(tmp, file)
  return version
}
