# 插件市场

插件市场是**用户插件**的浏览 / 安装入口，安装目标仍是 `$DSH_HOME/safety/plugins/<id>/`，与手动放入的插件完全等价（清单字段、两种类型、只读边界见 [PLUGIN-SDK.md](PLUGIN-SDK.md)）。市场只负责分发：不会自动安装，也不会绕过安装前的确认。

## 1. 索引来源

市场按顺序读取两个索引：

1. **远程索引**：默认 `https://raw.githubusercontent.com/harm-m422/dsh-safety-center/main/marketplace/index.json`
2. **随包索引**：应用自带 `marketplace/index.json`

远程索引优先：读到远程索引时，市场列表只来自远程索引；**远程索引不可达时才整体回退到随包索引**，所以离线时仍能看到并安装随包条目。环境变量 `SAFETY_PLUGIN_MARKET_URL` 可以覆盖远程地址，用于镜像或本地测试；设置了它之后仍遵循“取不到就回退随包索引”的规则。界面市场的“刷新市场”会重新拉取远程索引，不依赖上一次的缓存。

离线时只能看到随包索引里的条目；其中 `bundled` 条目可直接安装，依赖远程文件的条目仍需网络。

## 2. 索引格式

顶层字段：

| 字段 | 说明 |
|---|---|
| `version` | 索引格式版本 |
| `updatedAt` | 最近更新时间（如 `2026-12-26`） |
| `plugins` | 插件条目数组 |

每个条目的展示 / 识别字段：

| 字段 | 说明 |
|---|---|
| `id` | 插件 id，必须与清单里的 `id`、目录名一致，符合 id 规则 |
| `name` | 展示名 |
| `version` | 插件版本 |
| `description` | 一句话说明 |
| `author` | 作者 / 组织 |
| `license` | 许可证标识 |
| `homepage` | 主页 / 文档 |
| `tags` | string[]，市场里的分类 / 搜索标签 |
| `risk` | 风险提示：`low` / `medium` / `high`（缺省或其它值按 `medium`） |
| `type` | `js` 或 `cli` |
| `bundled` | 随包条目：相对 `marketplace/` 的目录，如 `"plugins/<id>"` |
| `manifest` | 远程条目：内联的完整 `plugin.json` 清单 |
| `files` | 远程条目：`[{ path, url, sha256 }]` 文件清单 |

随包条目（形状示例）：

```json
{
  "id": "my-plugin",
  "name": "我的插件",
  "version": "0.1.0",
  "description": "只读检查某个目录",
  "author": "your-name",
  "license": "MIT",
  "homepage": "https://example.com/my-plugin",
  "tags": ["security", "skills"],
  "risk": "low",
  "type": "cli",
  "bundled": "plugins/my-plugin"
}
```

安装随包条目时，安装器把 `marketplace/<bundled>` 整个目录复制进插件目录；不加网络校验，内容随应用发布。

## 3. 远程条目与 sha256

远程条目在展示字段之外自带 `manifest` 和 `files`（形状示例）：

```json
{
  "id": "my-remote-plugin",
  "name": "远程插件",
  "version": "0.2.0",
  "description": "远程分发示例",
  "author": "your-name",
  "license": "MIT",
  "homepage": "https://example.com/my-remote-plugin",
  "tags": ["security"],
  "risk": "low",
  "type": "js",
  "manifest": {
    "id": "my-remote-plugin",
    "name": "远程插件",
    "version": "0.2.0",
    "type": "js",
    "entry": "index.mjs"
  },
  "files": [
    { "path": "index.mjs", "url": "https://example.com/dist/index.mjs", "sha256": "<64 位十六进制 sha256>" }
  ]
}
```

`manifest` 必须是一份完整 `plugin.json`（`id`、`name`、`version`、`type` 必填，与 SDK 的校验一致），且 `manifest.id` 要与条目 `id` 相同；安装器会把它写成插件目录里的 `plugin.json`。

约束：

- `files[].url` 只允许 **https**；只有 **localhost 的 http**（`localhost` / `127.0.0.1` / `::1`）作为测试例外被接受。
- 每个远程文件都必须带 `sha256`（64 位十六进制，小写）。安装器逐个下载、**校验 sha256**，校验不通过则拒绝这次安装。
- 写入方式是：先把 `plugin.json`（来自 `manifest`）和所有文件写进**临时目录**，全部成功后再整体 rename 到 `plugins/<id>/`；中途失败不会留下半个插件目录。
- `path` 是相对插件根目录的文件路径，会决定 `manifest` 里 `entry` / 脚本能找到的位置。
- 远程索引本身也是网络内容；换镜像时只指向你信任的索引，因为文件的哈希来自索引。

## 4. 从市场安装、停用、卸载

1. 打开界面 **插件** 标签 → **插件市场**，选中插件点**安装**。
2. 弹出确认框，提示插件会以当前用户权限运行代码（JS 插件还与安全中心同进程），需要你确认后才会复制 / 下载。
3. 随包条目从 `marketplace/plugins/<id>/` 复制；远程条目按上一节校验并落地。**同一个 id 已安装时安装会被拒绝**，需要先卸载再装。
4. 安装完成后插件出现在 **插件** 页，并作为 provider 参与下一次扫描；如果列表没有立刻刷新，用**重新加载**或重启应用。
5. 安装目录里会多一个 `_meta.json`，记录来源（随包 / 远程）、安装时间和版本；插件页用它显示“来自随包市场 / 来自远程市场”。
6. **停用**：把插件 id 写入 `$DSH_HOME/safety/plugins-state.json` 的 `disabled` 数组，之后扫描跳过它；再点一次即可恢复。
7. **卸载**：插件目录整体移到 `$DSH_HOME/safety/plugins-trash/`，不是直接删除；回收目录名带时间戳，从 `disabled` 列表里也会移除。

## 5. 随包的两个示例插件

| id | 用途 |
|---|---|
| `skills-poison-scan` | **Skills 投毒扫描**（`type:"js"`，`risk:"medium"`）。存在 `$DSH_HOME/skills` 或 `$DSH_HOME/.agents/skills` 时，调用随包的 `skills/scan-skills.mjs --root … --json`，检查提示词注入、要求对用户隐瞒、敏感路径 / 凭据、危险命令、隐藏字符、frontmatter 泛化触发等；明细保留 skill / file / line / rule / excerpt。找不到技能目录时返回空结果。 |
| `workspace-missing-paths` | **工作区目录体检**（`type:"js"`，`risk:"low"`）。读取 `$DSH_HOME/storages/workspace.json` 的 `tables.workspaces`，逐个检查 `path` 是否仍是可达目录，把已删除、被移动、无权访问或不是目录的工作区报成 `warn`，并附上错误码（如 `ENOENT`、`ENOTDIR`）。 |

两个随包插件都是 JS 类型：前者演示在 `scan(ctx)` 里调用内置 CLI，后者演示直接读文件；`type:"cli"` 的写法见 `examples/plugins/cli-example/plugin.json`。它们既是可以直接安装使用的只读体检，也是插件写法的参照，只产 findings，不修改工作区。

## 6. 安全模型

- 市场不是信任背书。远程文件逐个校验 sha256，防的是下载损坏和索引发布后的文件被替换；如果索引本身被篡改，哈希也会跟着变。
- 安装必须由用户点击并在确认框里同意；**不存在自动安装**。
- 插件代码 / CLI 以用户权限运行，JS 插件在安全中心进程内。只装你信任、或至少读过源码的插件；不放心就先看 `plugin.json` 的 `type` / `risk` 和入口文件。
- 停用与卸载都可逆：停用只写状态文件，卸载只移到 `plugins-trash/`。
- 本版本不向插件暴露写入 / 修复；如果某个插件声称能“自动修”，它做不到，也不该被信任。

## 7. 本地测试市场

**测试随包条目**：把插件目录放到 `marketplace/plugins/<id>/`，在 `marketplace/index.json` 的 `plugins` 里加一条带 `"bundled": "plugins/<id>"` 的条目。因为远程索引优先，默认地址可达时看不到你本地新增的随包条目；把 `SAFETY_PLUGIN_MARKET_URL` 指向一个不可达地址（如 `http://127.0.0.1:9/index.json`）让市场回退到随包索引，再重启应用并从市场安装。

**测试远程条目**：本地起一个 HTTP 服务托管索引和文件，再通过环境变量覆盖远程地址（localhost 的 http 是允许的测试例外）：

```bash
mkdir -p /tmp/my-market && cd /tmp/my-market
# 放 index.json，以及 index 里 files[] 指向的文件
python3 -m http.server 8787
```

启动安全中心时把 `SAFETY_PLUGIN_MARKET_URL` 设为 `http://127.0.0.1:8787/index.json`。安装前用 `sha256sum` 或 `shasum -a 256` 生成并核对文件哈希；把索引里的 `url` 指向 `http://127.0.0.1:8787/...` 即可。

## 8. 把你的插件提交到市场

1. **准备插件目录**：让 `marketplace/plugins/<id>/plugin.json` 与可运行文件齐全，`id`、目录名、清单一致；本地跑通扫描（见 SDK 的 §6 自检）。
2. **加索引条目**：向仓库的 `marketplace/index.json` 追加展示字段，并写 `"bundled": "plugins/<id>"`；更新 `updatedAt`。随包条目不需要文件哈希，所以内容变化时请**提升 `version`**，并在 PR 里说明变更。
3. **远程托管（可选）**：如果不想随仓库提交插件文件，条目改为在索引里内联完整 `manifest` 与 `files`，文件托管在你自己的 https 源上，每个文件都**固定 sha256**（必须，不能只放 URL）。localhost http 仅限本地测试，不要提交到索引。
4. **提交 PR**：推荐形式上，改动只包含新增的 `marketplace/plugins/<id>/` 目录和 `marketplace/index.json` 的条目；选择远程托管时，改动是 index 条目（含 `manifest` 与每个文件的 sha256）。在描述里写清楚插件做什么、读取哪些数据、是否访问网络、风险等级与许可证。
5. **评审要点**：只读扫描、不尝试写入 / 修复、不携带凭据或密钥、id 合法、许可证明确、示例行为与描述一致。维护者可能要求在描述或文档中补充免责声明。

通过后，用户就能在 **插件 → 插件市场** 看到并安装你的插件。手动分发（直接把目录发给用户放进 `plugins/`）同样可用，只是没有市场的 sha256 校验和确认流程。
