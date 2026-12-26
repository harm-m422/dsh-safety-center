# Marketplace（内置插件市场）

本目录是 DSH Safety Center 随应用附带的初始插件内容。

## 结构

```
marketplace/
├── index.json                  # 插件清单（应用读取它来展示/安装）
├── plugins/
│   ├── skills-poison-scan/
│   │   ├── plugin.json         # 插件元信息
│   │   └── index.mjs           # 入口，导出 async scan(ctx)
│   └── workspace-missing-paths/
│       ├── plugin.json
│       └── index.mjs
└── README.md
```

`index.json`：

```json
{
  "version": 1,
  "updatedAt": "2026-12-26",
  "plugins": [
    {
      "id": "skills-poison-scan",
      "name": "Skills 投毒扫描",
      "version": "0.1.0",
      "description": "...",
      "author": "DSH Safety Center Contributors",
      "license": "MIT",
      "homepage": "https://github.com/harm-m422/dsh-safety-center",
      "tags": ["skills", "security", "scan"],
      "risk": "medium",
      "type": "js",
      "bundled": "plugins/skills-poison-scan"
    }
  ]
}
```

- `id` 必须与 `plugins/<id>/` 目录名及该目录下 `plugin.json` 的 `id` 一致。
- `bundled` 是相对本目录（`marketplace/`）的插件目录路径，安装时复制该目录即可。
- `plugin.json` 里的 `entry` 是相对插件目录的入口文件；`type: "js"` 表示入口导出 `async scan(ctx)`。
- `scan(ctx)` 的 `ctx = { home, profile, resourcesRoot, pluginDir, manifest }`，返回
  `{ ok: true, findings: [{ id, sev, title, detail, fixable }] }`（`sev` 为 `bad|warn|info`），
  或出错时 `{ ok: false, error, findings: [] }`。插件只读，`fixable` 恒为 `false`。

## 内置插件

| id | 说明 | 风险 |
| --- | --- | --- |
| `skills-poison-scan` | 扫描用户技能目录，调用应用内置的 `skills/scan-skills.mjs`。检查 `$HOME/skills`、`$HOME/.agents/skills`（仅存在的目录）。 | medium |
| `workspace-missing-paths` | 读取 `$HOME/storages/workspace.json`，检查每个工作区 `path` 是否是可达目录。 | low |

## 测试插件

仅用 Node 内置模块。在仓库根目录下：

```bash
# 语法检查
node --check marketplace/plugins/skills-poison-scan/index.mjs
node --check marketplace/plugins/workspace-missing-paths/index.mjs

# 校验清单与目录结构
node -e '
const fs = require("node:fs");
const idx = JSON.parse(fs.readFileSync("marketplace/index.json", "utf8"));
for (const p of idx.plugins) {
  const dir = "marketplace/" + p.bundled;
  const man = JSON.parse(fs.readFileSync(dir + "/plugin.json", "utf8"));
  if (man.id !== p.id) throw new Error("id mismatch: " + p.id);
  if (!fs.existsSync(dir + "/" + man.entry)) throw new Error("missing entry: " + p.id);
  console.log("ok", p.id, "->", p.bundled);
}
'
```

调用示例（`resourcesRoot` 指向仓库根，测试用 home 可放在临时目录）：

```js
import { scan } from './marketplace/plugins/skills-poison-scan/index.mjs'

const result = await scan({
  home: '/tmp/test-home',
  profile: 'web',
  resourcesRoot: process.cwd(),   // 仓库根目录，skills/scan-skills.mjs 在其中
  pluginDir: process.cwd() + '/marketplace/plugins/skills-poison-scan',
  manifest: {}
})
console.log(result)
```

- `skills-poison-scan`：在临时 home 下创建 `skills/<name>/SKILL.md`（可写入注入短语、零宽字符等触发扫描），
  `resourcesRoot` 用仓库根目录。没有 `skills/` 也没有 `.agents/skills/` 时直接返回 `{ ok: true, findings: [] }`，不会启动子进程。
- `workspace-missing-paths`：在临时 home 下创建 `storages/workspace.json`，例如
  `{ "tables": { "workspaces": { "w1": { "path": "/does/not/exist", "title": "示例" } } } }`，
  应得到一条 `sev: "warn"`、`id: "ws-missing-w1"` 的 finding。

手工运行扫描器（不经插件）可对照输出：

```bash
node skills/scan-skills.mjs --root /tmp/test-home/skills --json
```
