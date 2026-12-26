/**
 * DSH 安全中心 · 用户插件 JS 示例（最小可运行版）。
 *
 * 宿主加载本文件并调用：
 *   await scan({ home, profile, resourcesRoot, pluginDir, manifest })
 *
 * ctx 字段：
 *   home          DSH_HOME 绝对路径（$DSH_HOME）
 *   profile       当前 profile 名
 *   resourcesRoot 安全中心资源根（打包后在 resources/，开发时为仓库根，内含 skills/）
 *   pluginDir     本插件目录绝对路径
 *   manifest      解析后的 plugin.json
 *
 * 返回 { ok: true, findings: [...] }（也可以直接返回 findings 数组）。
 * 每条 finding：{ id, sev: 'bad' | 'warn' | 'info', title, detail, fixable }。
 * source 由宿主统一写成插件 id。本函数不向外抛异常。
 */
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const FALLBACK_TITLE = 'js-example: 示例插件已运行'

export async function scan({ home, profile, pluginDir, manifest } = {}) {
  try {
    // 可选输入：插件目录下的 note.txt（$DSH_HOME/safety/plugins/js-example/note.txt）。
    let note = ''
    if (pluginDir) {
      try {
        note = (await readFile(join(pluginDir, 'note.txt'), 'utf8')).trim()
      } catch {
        // 没有 note.txt 就走默认文案。
      }
    }

    const detail = note
      ? `读取到 note.txt：${note}`
      : `home=${home || '(未知)'}, profile=${profile || '(未知)'}, 版本=${manifest?.version || '0.0.0'}`

    return {
      ok: true,
      findings: [
        {
          id: 'js-example.ran',
          sev: 'info',
          title: FALLBACK_TITLE,
          detail,
          fixable: false,
        },
      ],
    }
  } catch (error) {
    return { ok: false, findings: [], error: String(error?.message ?? error) }
  }
}
