# DSH 安全中心

独立于 DSH 进程的安全体检与恢复前端：**WebUI + 本地适配器服务 + 可选 Electron 窗口壳 + 技能投毒扫描**。
DSH 起不来时也能打开（安全中心自己起本地服务读 DSH 的 home/profile）。

> 这是**原型**：不是 DSH 插件，写操作只覆盖「工作区 BOM」与 rescue-guard 的 repair。
> 其余 provider 目前只做**只读体检**，不自动执行它们的修复。
>
> **0.4.1** 针对 Windows 桌面版本机做了可用性适配：自动找 DSH 自带 Node / Electron / 安装锚点、
> 自动选 `desktop` profile、内置 workspace BOM 检查，不再依赖 PATH 里的 `node` 或外部 `dsh-guard`。
> **0.4.2** 给每条待处理项加了「处理建议」，并支持**按条忽略 / 恢复**（忽略记录写在本机 DSH_HOME）。
> **0.4.3** 首页盾牌变成「打开 DSH」按钮；盾牌后加同色旋转呼吸背影，支持按压弹性反馈和「一键修复」5 秒加速。

## 快速开始（Windows · 本机已验证）

双击 **`start.cmd`**。

它会：

1. 自动定位 DSH 桌面版的 Node 运行时（`%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\...\node.exe`），
   不要求把 `node` 加进 PATH；
2. 自动选择要体检的 profile（优先 `desktop`，其次 `web` / `lab`）；
3. 启动 `adapters/server.mjs`；默认端口 8766，被占用时自动换空闲端口；
4. 等 `/api/health` 就绪后，用 Edge / Chrome 的 `--app` 模式打开无地址栏独立窗口
   （找不到则以系统默认浏览器打开；`--default-browser` 可强制用默认浏览器）。
5. 首页盾牌就是「打开 DSH」按钮：单击启动桌面版；按下有缩放回弹反馈，盾牌后有同色旋转呼吸背影。

```bat
start.cmd                          REM 启动（后台服务 + 独立窗口）
start.cmd --no-open                REM 只启动服务
start.cmd --foreground             REM 前台运行，便于看日志
start.cmd --home D:\dsh --profile web --port 8800
start.cmd --stop                   REM 停止（或双击 stop.cmd）
start.cmd --help
```

- 日志/启动记录：`%LOCALAPPDATA%\dsh-safety-center\logs\server.{out,err}.log`、`last-start.json`
  （可用 `SAFETY_DATA_DIR` 改目录）。
- 如果未设置 `NODE_EXTRA_CA_CERTS`，启动器会尝试用 `%USERPROFILE%\.dsh\kaspersky-ca.pem`
  给子进程补上本机卡巴斯基根证书，避免子 CLI 的 HTTPS 请求被中间人拦截后报
  `SELF_SIGNED_CERT_IN_CHAIN`。
- 需要 Node 20+；没有桌面版时，会回退到 PATH 里的 `node.exe`，或 DSH Electron 的 `ELECTRON_RUN_AS_NODE` 模式。
- 待处理风险里每行都有「忽略」；首页 / 体检页的「已忽略 N 项」可查看并恢复。记录在
  `$DSH_HOME/safety/ignored.json`（可用 `SAFETY_IGNORED_FILE` 改路径）。

## 目录

| 路径 | 内容 |
|---|---|
| `VERSION` | 当前版本（启动器和服务都从这里读取） |
| `start.cmd` / `stop.cmd` | Windows 启动 / 停止（调用 `scripts/*.ps1`） |
| `scripts/` | 进程外启动器：运行时探测、profile 探测、端口避让、健康检查、日志 |
| `adapters/` | 本地服务 `server.mjs`、rescue-guard 适配器、`providers/` 下 9 个 CLI 适配器 |
| `adapters/lib/` | 公共运行时探测（`runtime.mjs`）和子进程执行（`cli.mjs`） |
| `preview/av/` | 杀软风格 WebUI（有 `/api/state` 时进入 live，否则回落 mock） |
| `preview/` | 旧版 DSH 设置页风格预览（留存） |
| `app/` | 可选 Electron 独立窗口原型（需要自行装 electron；本机启动不依赖它） |
| `skills/` | skill 投毒静态扫描 prototype |
| `providers/` | **随包自带的 provider CLI**（9 个，已装好依赖） |
| `方案-v0.1/0.2/0.3.md`、`兼容清单.md` | 设计与生态调研 |

## 已经融合进来的 provider（9 个 CLI + 1 个内置）

| provider | 版本 | 用途 | 类型 |
|---|---|---|---|
| dsh-rescue-guard | 0.9.2 | 启动救援/预检/修复事务/cookies/preset | MIT，已接（有 repair plan/apply） |
| dsh-plugin-health | 3.4.0 | doctor/残留文件/allow-version/quarantine | MIT |
| dsh-plugin-healthcheck | 0.3.2 | L0/L1/L2 插件体检 | MIT |
| dsh-doctor | 0.4.3 | 诊断/恢复事务/boot/checkpoint | MIT |
| dsh-plugin-diagnose | 0.2.11 | 装了不生效/plugin dump | MIT |
| dsh-compat-guardian | 0.2.1 | 兼容性 check/rescue | MIT |
| dsh-plugin-ops | 0.21.5 | check/scan/gate/preview | MIT |
| dsh-fix | 0.2.0 | doctor/safe-mode/bisect/restore | MIT |
| dsh-git-backup | 0.1.5 | Git 备份/还原/status | MIT |
| dsh-guard (内置) | 0.4.3 | 工作区 BOM 检测/修复、备份列表 | 自有，零外部依赖 |

本机实测（2026-12-16，Windows 桌面版 DSH `0.3.0-rc.2`、`desktop` profile）：
10 个 provider 全部 `ok`；provider 报出 18 条 finding。常见的有：

- `dsh-guard-panel` 未声明 `engines.dsh` / DSH 兼容范围；
- `dsh-memory-acc` 装了但未挂进 `dsh.profile.bundles`；
- profile 里残留 `.bak` 文件（`cordis.patch.yml.bak-memory-acc`、`package.json.bak-guardpanel`）；
- `dsh-doctor` 报「无法探测宿主版本」（`profiles/node_modules/@deepseek-ai/*` 是断掉的 junction）；
- `dsh-plugin-ops` 报尚无成功启动基线、声明了缺失的 `types` 入口。

**没融合**（原因）：
- `dsh-clinic`：面向**插件仓**的 CI 检查（要 `--repo`），不扫已装 DSH。
- `dsh-session-health/session-repair/undohaven/secure-audit/security-audit`：没有 bin，导出的是 Cordis 插件（需要 `ctx` / DSH 运行时），不能简单在进程外调。
- 只在 GitHub 的（session-surgeon 等）：不在 npm，需要用户自己装。
- 证书/许可：GPL/AGPL/无 license 的只调用不抄代码；没有接入。

## 跑（WebUI · 本地服务，手动方式）

```bash
# Linux/macOS
DSH_HOME=~/.dsh ./start.sh
# 或直接（任何有 node 的地方）：
node adapters/server.mjs --home ~/.dsh --profile desktop --port 8766
# 打开 http://127.0.0.1:8766/
```

Windows 不想用启动器时也可以直接：

```bat
set "NODE=%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\node\bin\node.exe"
"%NODE%" adapters\server.mjs --home "%USERPROFILE%\.dsh" --profile desktop --port 8766
```

服务只监听 `127.0.0.1`；写接口（`/api/repair/apply`、`/api/guard/workspace/fix`、`/api/findings/ignore`、
`/api/findings/unignore`、`/api/dsh/start`）必须 `?confirm=1` 且同源。
`/api/health` 是轻量就绪/状态接口（服务身份、PID、home/profile、DSH 进程是否在跑）。

## 待处理项：处理建议 + 忽略 / 恢复（0.4.2）

- 每条 finding 都带 `rule` 和 `hint`。provider 自己有修复说明的（例如 dsh-plugin-health 的
  `fix.description`）直接透传；没有的由服务端按来源/规则补一句「建议：…」。
- 风险行里除了「修复预览 / 打开供应商」，现在还有「忽略」。忽略不是删除：
  它只是把这条指纹写进 `$DSH_HOME/safety/ignored.json`，下次扫描时不再显示、也不计入待处理数量。
- 首页和体检结果页会显示「已忽略 N 项」，点开可以看到被忽略的提示并逐条「恢复」。
- 指纹 = `source + rule + title + detail` 的 sha1 前 16 位，不依赖 provider 里会变的下标。
- 写接口仍然是回环 + 同源 + `confirm=1`：
  `POST /api/findings/ignore?confirm=1`、`POST /api/findings/unignore?confirm=1`，请求体是 `{ "key": "..." }`。
- 这只是「不再打扰」，不会让对应 provider 停止报告；想彻底消除，还是按建议改插件或环境。

## 首页盾牌：打开 DSH + 旋转呼吸背影（0.4.3）

- **打开 DSH**：首页盾牌是一个按钮（label 为「打开 DSH」）。单击调用
  `POST /api/dsh/start?confirm=1`：服务端先查 DSH 进程，已在运行就返回 `alreadyRunning`；
  否则用 `detectDshLauncher()` 找桌面版 exe（`%LOCALAPPDATA%\Programs\DeepSeek Harness\DeepSeek Harness.exe`，
  可用 `DSH_LAUNCH_EXE` 覆盖），以 detached 方式启动。启动后 UI 最多轮询 20 秒确认进程出现。
- **按压反馈**：按下时盾牌缩到 `scale(.92)`（约 0.16s，带轻微过冲），松手用
  `cubic-bezier(.34,1.7,.64,1)` 弹性回弹，属于非线性动效。
- **旋转呼吸背影**：盾牌后面是同色的 halo（`currentColor`，跟着 `ok / warn / bad` 变）。
  DSH 运行时旋转 + 呼吸；DSH 停止或状态未知时冻结；UI 每 3 秒对 `/api/health` 轮询更新状态。
- **一键修复加速**：点「一键修复」时 halo 切到 5 倍速的 boost 环（1.8s/圈，正常 9s/圈），
  持续 5 秒后自动回到当前 DSH 状态对应的速度（运行则正常转，停止则暂停）。

## 内置 workspace BOM：不再依赖外部 `dsh-guard`

0.4.1 把 workspace BOM 检查/修复直接做进 `adapters/server.mjs`：

- 检查 `$DSH_HOME/storages/workspace.json` 是否以 `EF BB BF` 开头；
- 修复前先复制原文件到 `$DSH_HOME/safety/backups/bom/workspace-<时间>.json`；
- 去掉 3 字节后先用 `JSON.parse` 校验（不合法就拒绝写入，原文件不动）；
- 用同目录临时文件 + rename 原子替换，写后复验；
- `/api/guard/workspace/fix?confirm=1` 与 UI 的一键修复走同一条路径。

这样 Windows 上即使没有 `dsh-guard workspace` 子命令（本机 `~/.local/bin/dsh-guard` 只有备份 CLI），
安全中心仍然能发现并安全修复 BOM。备份列表仍读 `$DSH_HOME/guard/backups` 的现有 manifest。

## provider 适配器（0.4.1 的变化）

- 所有 provider 子进程改成 **临时文件输出**，不再用 `execFile` 管道 stdio：
  在 DSH 的 Windows 沙箱里，子进程创建命名管道会被拒绝（`spawn EPERM`）；文件方式在沙箱内外都稳定，
  也避免大输出被 `maxBuffer` 截断。
- 错误信息优先带 **stderr**（并记录退出码/超时），失败不再只显示「输出非 JSON」。
- 子 CLI 优先用 DSH 桌面版 Electron 以 `ELECTRON_RUN_AS_NODE=1` 运行，
  这样 install anchor 指向 `resources/app.asar/dsh/package.json` 时，
  `compat-guardian` / `ops` 仍能解析 app.asar 里的官方 bundle。
- 宿主锚点/版本探测顺序：显式环境变量 → DSH 桌面版（`resources/runtime/*/runtime.json` + app.asar）→ `~/.dsh-cli`。
  不再把会话里的 `DSH_INSTALL_DIR`（可能指向 asar 内某个包）误当成安装根目录。
- `dsh-rescue-guard` 适配器也支持随包自带的 `providers/` 目录，不再只认 profile 的 `node_modules`。
- provider 状态：定位成功但扫描失败时标为 `error`，UI 工具箱里直接显示错误原文。

0.4.2 追加：每个 provider finding 都带上稳定的 `rule`（原 CLI 的 code/rule/id）与 `hint`，
UI 的「建议」和忽略指纹都基于它们；provider 自己的修复描述（如 health 的 quarantine）会显示在建议里。

## 跑（Electron 独立窗口 · 可选）

```bash
cd app
npm i          # 首次需要装 electron
npm start      # 或 DSH_HOME=~/.dsh DSH_PROFILE=desktop npm start
```

`app/main.js` 用 `ELECTRON_RUN_AS_NODE` 拉起 `adapters/server.mjs`，不依赖 DSH 是否运行。
本机没有 npm / electron 时无需走这条路：`start.cmd` 的 Edge/Chrome `--app` 窗口已经能提供无地址栏界面。

待做：托盘/开机自启/图标/electron-builder 打包/签名。

## provider 依赖怎么来的

`providers/` 里已自带这 9 个包的 `node_modules`（npm 安装的固定版本），所以 WebUI 这半边**开箱即用**。
需要重装/升级时：`bash providers/install.sh`（Windows: `providers\install.cmd`）。
适配器查找顺序：profile 的 `node_modules` → `$DSH_HOME/safety/providers/` → **本包 `providers/`** → `$DSH_SAFETY_PROVIDERS`。

## 已知限制 / 注意

- 体检是**只读**；修复合集目前只有「工作区 BOM」与 rescue-guard repair（其余 provider 的修复要它们自己的面板/CLI）。
- `dsh-doctor` 在宿主版本探测上只看 profile / `profiles/node_modules` 或 PATH 里的 `dsh`；
  本机 profile 的 `@deepseek-ai` junction 已断，所以它仍会提醒「Harness version could not be detected」。
  安全中心自身已通过 `runtime.json` 识别到宿主 `0.3.0-rc.2`，其他 provider 不受影响。
- 如果**在 DSH 的受限命令沙箱里**启动安全中心，`dsh-plugin-ops` 自己会 `spawn("cmd.exe", ..., pipe)`
  去探测 `dsh --version`，会因沙箱禁止命名管道而显示 `error`；双击 `start.cmd` 在正常桌面会话里不受影响。
- 未接登录/多用户；只适合本机。
- 不是官方产品；引入的第三方代码许可见各自 package（MIT / Apache-2.0）。
- 「忽略」只隐藏提示，不修复插件/环境；它保存在 `$DSH_HOME/safety/ignored.json`，可在 UI 里恢复。
- 「打开 DSH」只负责启动桌面版；DSH 已在运行时不会强制切到前台（返回 `alreadyRunning`，UI 给提示）。
- 找不到桌面版 exe 时接口会报错；可用 `DSH_LAUNCH_EXE` 指定路径。非 Windows 平台同样走检测到的桌面可执行文件。

## 0.4.1 改动清单

1. 新增 `scripts/start.ps1` / `stop.ps1`、重写 `start.cmd`：运行时/profile 自动探测、端口避让、健康检查、日志、独立窗口、停止命令。
2. 新增 `adapters/lib/runtime.mjs`：DSH 桌面版 Node/Electron/install anchor/profile 探测。
3. 新增 `adapters/lib/cli.mjs`：文件式子进程输出 + Electron/Node 运行时选择 + stderr 错误摘要。
4. `adapters/server.mjs`：内置 workspace BOM、`/api/health`、DSH 运行状态、修复后清缓存、端口错误提示。
5. `adapters/providers/*`：锚点/版本修正、错误透传、状态修正；`rescue-guard` 支持自带 provider。
6. `preview/av/`：live 文案、provider 错误显示、真实 DSH 运行状态、页脚不再误报「预览/假数据」。
7. `app/main.js`：默认 profile 在存在 `desktop` 时用 `desktop`；仍然保留可选 Electron 壳。

## 0.4.2 改动清单

1. 新增 finding 的 `rule` / `hint`：provider 原样透传，服务端再按来源补齐中文「建议」。
2. 新增 `$DSH_HOME/safety/ignored.json` 与 `POST /api/findings/ignore`、`/api/findings/unignore`；
   忽略条目按稳定指纹保存，扫描时过滤，恢复后立刻回到待处理。
3. UI 风险行加「建议：…」和「忽略」按钮；首页/体检页显示「已忽略 N 项」，弹窗里可逐条恢复。
4. 修复了 provider finding 的 tooltip 回退：不再把 `f.xxx.tip` 这种键名当提示显示。
5. 启动器会识别同一 home/profile 上的旧版本服务：先停止旧进程，再在原端口启动当前版本，避免双击新版却打开旧界面。

## 0.4.3 改动清单

1. `POST /api/dsh/start`：启动 DSH 桌面版（已运行则返回 alreadyRunning），加 `detectDshLauncher()`。
2. 首页盾牌改为按钮：按压缩放 0.92 + 弹性回弹；label「打开 DSH」；启动中状态与 toast。
3. 盾牌后加同色 halo：旋转 + 呼吸；DSH 运行/停止由真实进程状态驱动；每 3 秒轮询/health。
4. 「一键修复」点击触发 boost：加速旋转 5 秒后回到运行/暂停对应状态。
5. 启动器和服务器版本号统一从根目录 `VERSION` 读取。
