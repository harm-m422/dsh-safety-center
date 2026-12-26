# 用户插件 SDK

> 适用版本：DSH 安全中心 0.6.x 用户插件系统。
> 用户插件是**只读扫描源**，不是 DSH 自己的插件；本版本不向用户插件开放写入/修复能力。
>
> 本指南随 Windows 安装版复制到安装目录（`PLUGIN-SDK.md`）。示例插件、插件市场文档和最新新闻见 GitHub 仓库：<https://github.com/harm-m422/dsh-safety-center>。

安全中心有两种扫描来源：

- **内置 provider**：随安全中心分发的适配器，代码与版本校验都在 `adapters/providers/`，资料是另一套数据库（界面里的**工具箱**）；
- **用户插件**：你自己写、放进 `$DSH_HOME/safety/plugins/` 的扫描源，不需要改仓库或重新打包。

安装后在界面的 **插件** 页管理（启用 / 禁用 / 卸载 / 重新加载），并作为 provider 出现在体检结果和 **工具箱** 的 provider 列表里。每条 finding 的 `source` 就是插件 id，界面据此区分来源；被停用的插件不参与扫描。内置 provider 与用户插件互不影响，市场安装也只是把插件放进同一个用户插件目录（见 [PLUGIN-MARKET.md](https://github.com/harm-m422/dsh-safety-center/blob/main/docs/PLUGIN-MARKET.md)）。

## 1. 安装位置与状态

```
$DSH_HOME/safety/
  plugins/
    <id>/
      plugin.json        # 必需：插件清单
      index.mjs          # 仅 type:"js"，或清单 entry 指向的入口文件
  plugins-state.json     # {"version":1,"disabled":["<id>", ...]}
  plugins-trash/         # 卸载时整目录移到这里
```

- `DSH_HOME` 默认 `~/.dsh`（Windows 为 `%USERPROFILE%\.dsh`），可用 `DSH_HOME` 环境变量或启动参数覆盖。
- 一个插件一个目录，**目录名 = 插件 id**。id 必须匹配 `^[a-z0-9][a-z0-9._-]{1,39}$`：小写字母或数字开头，后续可含小写字母、数字、`.`、`_`、`-`，总长 2–40。
- `plugins-state.json` 里的 `disabled` 数组列出被停用的 id；停用的插件**不加载、不执行**，扫描时直接跳过。
- 卸载不是删除：整个插件目录被移到 `$DSH_HOME/safety/plugins-trash/`（目录名会带上卸载时间戳），需要时可以从那里找回。
- 新增或修改插件文件后，在界面里点**重新加载**（或重启应用）来刷新插件列表与体检缓存；扫描本身会重新读取插件目录。

## 2. 清单字段（`plugin.json`）

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | **必填**。插件唯一标识，必须符合上面的 id 规则，且与目录名一致 |
| `name` | string | **必填**。展示名 |
| `version` | string | **必填**。版本号，建议语义化版本（如 `1.2.0`） |
| `description` | string | 一句话说明插件做什么 |
| `author` | string | 作者或组织 |
| `homepage` | string | 主页 / 仓库 / 文档 URL |
| `license` | string | 许可证标识（如 `MIT`） |
| `type` | `"js"` \| `"cli"` | **必填**，决定下面哪组字段生效 |
| `caps` | string[] | 能力 / 分类标签，供展示和筛选（如 `["scan","skills"]`） |
| `risk` | string | 风险提示（如 `low` / `medium` / `high`），安装前给用户看 |
| `entry` | string | 仅 `js`：入口文件，相对插件目录，默认 `index.mjs` |
| `command` | string | 仅 `cli`：要执行的程序（必填） |
| `args` | string[] | 仅 `cli`：参数数组 |
| `env` | object | 仅 `cli`：追加的环境变量（值可含占位符） |
| `cwd` | string | 仅 `cli`：工作目录（可含占位符） |
| `timeoutMs` | number | 仅 `cli`：超时毫秒数，默认 `30000`，上限 `120000` |
| `findingsPath` | string | 仅 `cli`：findings 数组在 JSON 中的位置，默认 `"findings"` |
| `fields` | object | 结果项字段映射，见下文；`cli` 主要用它，`js` 返回的结果也会走同一套归一化 |
| `severityMap` | object | 自定义严重度映射，见下文 |

`id`、`name`、`version`、`type` 必填；`cli` 还必须提供 `command`。其余字段按需要补充，建议至少填上 `description`、`author`、`license`、`homepage`、`caps`、`risk`。`args`（若提供）必须是字符串数组。完整可复制的清单见 [examples/plugins/](https://github.com/harm-m422/dsh-safety-center/tree/main/examples/plugins)。

## 3. `type:"js"`：在安全中心进程里运行的模块

- 入口默认 `index.mjs`（可用 `entry` 改），通过 ESM 动态 import 加载。
- 模块导出 `scan(ctx)`，**必须是异步函数**，返回 `{ ok: true, findings: [...] }`；直接返回 findings 数组也可接受。
- `ctx` 包含：`home`（DSH_HOME 绝对路径）、`profile`（当前 profile 名）、`resourcesRoot`（安全中心资源根，打包后为 `resources/`，开发时为仓库根，内含 `skills/` 等）、`pluginDir`（本插件目录绝对路径）、`manifest`（解析后的 `plugin.json`）。
- 每条 finding：`{ id, sev: 'bad' | 'warn' | 'info', title, detail, fixable }`。`source` 由宿主写成插件 id，不需要自己填。
- **绝不要抛异常**：内部错误自己 `try/catch`，返回 `{ ok: false, findings: [], error: '...' }` 或一条 info finding；未捕获异常会让该插件的扫描记为失败。
- 返回的 findings 同样最多保留 **200 条**，超出部分丢弃。
- JS 插件**在安全中心服务进程内运行**，能访问 Node 全部能力（文件、网络、子进程）。这是任意代码执行，只安装你信任的插件。

```js
export async function scan({ home, profile, resourcesRoot, pluginDir, manifest }) {
  try {
    return {
      ok: true,
      findings: [{ id: 'my-plugin.demo', sev: 'info', title: '示例', detail: profile, fixable: false }],
    }
  } catch (error) {
    return { ok: false, findings: [], error: String(error?.message ?? error) }
  }
}
```

完整示例：[js-example/index.mjs](https://github.com/harm-m422/dsh-safety-center/blob/main/examples/plugins/js-example/index.mjs)。

## 4. `type:"cli"`：以子进程运行的扫描命令

- 用 `execFile` 启动，**不经过 shell**：`args` 是数组，不展开通配符 / 管道 / 重定向，也不会因为参数里有空格或引号而出错。
- `command` 可以是绝对路径，也可以是 PATH 里的命令名。`command` 为 `node` / `nodejs` / `node.exe` 时，宿主改用**应用自带的 Node**（以 `ELECTRON_RUN_AS_NODE=1` 运行），所以打包版用户没装 Node 也能跑；写 `node` 即可，不要写死本机路径。
- `command`、`args`、`env` 的值、`cwd` 都支持以下占位符：

| 占位符 | 含义 |
|---|---|
| `${DSH_HOME}` | DSH 主目录（默认 `~/.dsh`） |
| `${HOME}` | 当前用户主目录 |
| `${PROFILE}` | 当前 profile 名 |
| `${PROFILE_DIR}` | 当前 profile 目录（`$DSH_HOME/profiles/<profile>`） |
| `${SAFETY_ROOT}` | 安全中心资源根（打包后为 `resources/`，开发时为仓库根）；随包的 `skills/` 在这里 |
| `${PLUGIN_DIR}` | 当前插件目录 |

- `stdout` 前面可以有说明文字，不要求整段都是 JSON：宿主从输出里定位 JSON 再取 `findingsPath`。建议先打印的日志不要包含其它完整 JSON 对象，避免干扰定位；诊断信息放到 `stderr` 更稳妥。
- `findingsPath` 是点路径，默认 `"findings"`；支持 `[]` 展开，例如 `profiles[].findings` 会把每个 profile 项里的 `findings` 逐项取出。
- `fields` 把结果项映射成安全中心字段，每个值都是结果项里的点路径。未提供映射时请尽量让结果项直接用 `id` / `sev` / `title` / `detail` / `fixable`：

```json
"fields": {
  "title": "message",
  "severity": "sev",
  "detail": "rule",
  "id": "rule",
  "fixable": "none"
}
```

  映射到不存在的路径时按未提供处理：`fixable` 为 `false`，`severity` 走默认映射。
- `severityMap` 可在默认映射之外补充你自己的级别名。默认规则不区分大小写：

| 原始 severity | 归一化 |
|---|---|
| `error` / `fatal` / `critical` / `bad` / `block` | `bad` |
| `warning` / `warn` | `warn` |
| `info` / `note` | `info` |
| 其它或不提供 | `info` |

- 超时默认 30 秒、上限 120 秒；超时后该次扫描按失败处理，不拖住整个扫描。
- 单次扫描最多保留 **200 条** findings，超出部分丢弃。

## 5. 安全模型

- **只读约定**：插件应只做只读扫描，扫描产物只有 findings；本版本不向用户插件提供写入/修复接口，所有修复仍走安全中心自己的确认流程。注意这是接口边界，不是沙箱：JS 插件在权限上仍可自行写文件。
- **来源标记**：插件产出的 finding 一律带 `source=<plugin id>`，界面能看出是哪条插件报的，也可按插件停用。
- **同等权限**：第三方插件的 JS 代码或 CLI 进程都以当前用户权限运行，能读写本机文件、访问网络。CLI 的“不走 shell”只避免命令注入，不代表程序本身安全。
- **JS 在进程内**：JS 插件与安全中心服务同进程，异常未捕获会影响扫描结果；恶意代码能接触服务内存与凭据。**不要安装不信任的插件。**
- **市场校验**：从市场安装远程插件时，每个文件都要核对 `sha256`；详情与限制见 [PLUGIN-MARKET.md](https://github.com/harm-m422/dsh-safety-center/blob/main/docs/PLUGIN-MARKET.md)。

## 6. 做一个本地插件

“本地插件”指直接放进插件目录、不经市场安装的插件，步骤：

1. 建目录：`mkdir -p "$DSH_HOME/safety/plugins/<id>"`，`<id>` 要符合规则，且与清单里的 `id` 相同。
2. 写入 `plugin.json`（按 §2，`type` 选 `js` 或 `cli`）。
3. `js` 插件再放一个 `index.mjs`（或 `entry` 指向的文件）；`cli` 插件把要跑的命令准备好（可以是随包的 CLI、系统命令，或自己写的脚本）。
4. 在界面的 **插件** 页点**重新加载**，或重启应用。成功后插件出现在“已安装插件”列表里，下次扫描就会执行。
5. 想改示例：复制 [examples/plugins/](https://github.com/harm-m422/dsh-safety-center/tree/main/examples/plugins) 下的目录到插件位置，按需改 `id`、`name`、`version` 等，并保持目录名与 id 一致。

也可以从界面 **插件 → 插件市场 → 安装**：市场安装最终也落到同一个插件目录，区别只是远程条目会核对 sha256，且安装前有确认弹窗。手动放入不做这些校验，来源由你自己负责。

本地自检：

```bash
# 清单是合法 JSON
node -e "JSON.parse(require('node:fs').readFileSync('plugin.json','utf8'))"
# JS 插件入口语法正确
node --check index.mjs
# 在仓库根 / 资源根下实际跑一次 CLI 扫描器，确认 stdout 有 findings
node skills/scan-skills.mjs --json
```

## 7. 示例

### `examples/plugins/cli-example/plugin.json`

调用随安全中心分发的 `skills/scan-skills.mjs --json`，把技能投毒扫描接到插件体系里：

- `command: "node"` 走应用自带 Node；
- `args: ["${SAFETY_ROOT}/skills/scan-skills.mjs", "--json"]`；
- `findingsPath: "findings"`；
- `fields` 把 `message`/`sev`/`rule` 映射到 title/severity/detail/id，`fixable` 指向不存在的 `none`，因此恒为不可修复。

该扫描器每条结果的原始字段是 `skill`、`file`、`line`、`rule`、`sev`、`message`、`excerpt`。示例只映射了其中一部分（`detail` 和 `id` 都取 `rule`），所以不会展示 skill/file/line，同一规则多次命中也会共用同一个 id——这是保持示例短小的取舍。想要更完整的定位，可以写 JS 插件自己拼结果，或包一层自己的 CLI（仍然只读）。另外，`scan-skills.mjs` 在命中 bad 项时退出码为 1，但 JSON 仍完整输出到 stdout；示例按 stdout 取 findings。**这是起点，不是成品**：复制后按自己的需求改 id、name、version 和映射。

### `examples/plugins/js-example/`

最小 JS 插件。`index.mjs` 导出 `async function scan(ctx)`，尝试读取插件目录下的 `note.txt`（存在就写进 detail），否则返回一条 info：`js-example: 示例插件已运行`；整个函数包在 `try/catch` 里，不向外抛异常。它同时演示了 `ctx` 和 finding 的字段形状。

## 8. 与内置 provider、市场的关系

- **内置 provider 的数据库（工具箱）是独立的一套**；用户插件只来自 `$DSH_HOME/safety/plugins/`，不会写进内置 provider 目录，也不影响内置 provider 的版本校验。
- 用户插件在 **插件** 页安装和管理，并在 **工具箱** 的 provider 列表中与内置 provider 并列；finding 的 `source` 是插件 id，扫描结果与内置 provider 一起汇总，沿用同一套 `bad` / `warn` / `info` 语义。
- 市场只是用户插件的分发方式：内置示例来自随包的 `marketplace/plugins/<id>`，远程条目来自索引里的文件清单。安装、卸载、停用与本书写的本地插件完全一致。
- 市场索引格式、远程条目、sha256 校验、两个随包示例（`skills-poison-scan`、`workspace-missing-paths`）和提交方法见 [PLUGIN-MARKET.md](https://github.com/harm-m422/dsh-safety-center/blob/main/docs/PLUGIN-MARKET.md)。
