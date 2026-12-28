# DSH 安全中心 0.4.3 · 完整说明（README 整合版）
> **0.6.1-beta.1（2026-12-29）测试版**：采用升级后的 Liquid Glass UI；默认浅色、默认背景为「窗边」图片、
> 玻璃默认 2px；新增版本回退（更新页回退到上一版，下载旧包并校验 SHA-256）；按 HIG 修复液态玻璃上的文字可读性；`docs/RELEASE-0.6.1-beta.1.md`。

> **0.6.0-beta.11（2026-12-29）测试版增量**：修复宿主探测在 Windows 非标准安装路径
> （如 `D:\DSH`）和 dsh-purge 解包 `resources/app`（无 `app.asar`）状态下失败的问题；
> 新增 Windows 卸载注册表/环境变量祖先目录探测，`dsh-compat-guardian` 恢复扫描。
> `docs/RELEASE-0.6.0-beta.11.md`。

> **0.6.0-beta.10（2026-12-26；Windows 资产 2026-12-27）测试版增量**：所有按钮 tooltip 清零（新版 12 个静态 + pill/manual 动态，经典版 3 个静态 + theme/lang/pill 动态）；
> `?` 帮助、列表行 metadata、状态 badge 的非按钮 tooltip 保留。Windows 安装版（展示 0.6.0.1-beta；内部 0.6.0-beta.10；安装目录含 `PLUGIN-SDK.md`）与 Linux 测试包均已发布。`docs/RELEASE-0.6.0-beta.10.md`。

> **0.6.0-beta.9（2026-12-26）测试版增量**：防护页 6 个开关的长说明从 tooltip 移入技术手册；
> 开关点击改为先做 DOM 乐观切换 + 300ms 延迟重绘，让开/关过渡动画完整播放。`docs/RELEASE-0.6.0-beta.9.md`。

> **0.6.0-beta.8（2026-12-26）测试版增量**：`.deb` 的 synopsis/description 改为英文，避开 Ubuntu Snap Store / App Center 的
> PackageKit locale 问题（非 ASCII 变成 `?`）；应用内界面仍中文。`docs/RELEASE-0.6.0-beta.8.md`。

> **0.6.0-beta.7（2026-12-26）测试版增量**：零发现首页不再用大号绿色“当前状态良好”，改为
> 绿色对勾 + “无需操作 / No action needed”（参考 Windows Security / Google Security Checkup / 1Password Watchtower 的表达）。
> `docs/RELEASE-0.6.0-beta.7.md`。

> **0.6.0-beta.6（2026-12-26）测试版增量**：首页主按钮自适应 — 有可修复项“一键修复（n）”、
> 仅有需要关注项“一键忽略”、无发现“一键自检”（经典版/新版同步）；`docs/RELEASE-0.6.0-beta.6.md`。

> **0.6.0-beta.5（2026-12-26）测试版增量**：新版 UI 增加插件页/插件市场；默认 UI 改为新版；
> 新版默认液态玻璃 + 2px 模糊；修复 live 体检完成后检查项仍显示“待检查”；新内容沿用动画多、文字少/说明进 tooltip 的设计语言。
> `docs/RELEASE-0.6.0-beta.5.md`。

> **0.6.0-beta.4（2026-12-26）测试版增量**：新版 Liquid Glass UI 接本机实时数据 — DSH 运行状态、
> findings、providers、备份、更新与自动保存；接入体检/忽略/恢复/BOM 修复/更新设置/自动保存操作。
> `docs/RELEASE-0.6.0-beta.4.md`。

> **0.6.0-beta.3（2026-12-26）测试版增量**：修复新版 UI 的大尺寸自定义背景在 Electron/Chromium 下不生效 —
> Chromium 对 CSS 自定义属性约 2M 字符的长度上限让 `--wall-image` 被静默丢弃；改为直接设 `.wall` inline `background-image`。
> `docs/RELEASE-0.6.0-beta.3.md`。

> **0.6.0-beta.2（2026-12-26）测试版增量**：新增「经典版 / Liquid Glass 新版」双界面切换（两套 UI 的设置页都有），
> 偏好写入 `$DSH_HOME/safety/ui.json`；新版 UI 从 DSH 工作区 redesign/safety-apple 收入 `preview/apple/`。
> 新版目前是静态设计预览（示例数据、无插件页）；`docs/RELEASE-0.6.0-beta.2.md`。本轮仅构建 Linux 测试包。


> **0.6.0-beta.1（2026-12-26）测试版增量**：新增用户插件 SDK（`$DSH_HOME/safety/plugins/`，JS/CLI 两类，只读扫描）、
> 「插件」页与插件市场（远程索引优先、随包索引回退；随包示例 `skills-poison-scan` / `workspace-missing-paths`）。
> 文档：`docs/PLUGIN-SDK.md`、`docs/PLUGIN-MARKET.md`、`docs/RELEASE-0.6.0-beta.1.md`。本轮仅构建 Linux 测试包。


> **0.5.0-beta.1（2026-12-18；Windows 资产 2026-12-19）测试版增量**：新增 Windows Setup/Portable、
> Linux AppImage/deb、自动更新（GitHub Releases + SHA-256，Windows 交给 Setup，AppImage 自替换）、
> 自动保存工作模式（增量硬链接快照 + 磁盘保护）。本文件其余部分为 0.4.3 Windows 版说明；
> 新版行为以根目录 `README.md` 与最新 `docs/RELEASE-0.6.0-beta.10.md` 为准。
>
> **旧版 0.4.3 已下架**（2026-12-19）：本文中 0.4.3 的下载与安装说明仅作历史参考，请以根目录 `README.md` 的最新发布页为准。


> 整合日期：2026-12-16  
> 适用版本：0.4.3（Windows x64 打包版）  
> 本文件整合了项目内所有自有 README：根目录 `README.md`、`adapters/README.md`、
> `app/README.md`、`preview/README.md`、`preview/av/README.md`、`skills/README.md`、
> 发布版 `README.md`，并结合了当前 0.4.3 的 Electron 打包、管理员安装和全出血界面状态。
>
> 单个 README 仍保留为分模块说明和历史记录。**本文件与单个 README 不一致时，以本文件和当前发布物为准。**
>
> 第三方 provider 包内部的 README（`providers/**/node_modules/**/README.md`）没有合并到本文件；
> 它们属于第三方组件，随包保留各自的 README 和 LICENSE。
>
> DSH 安全中心是非官方工具，不是 DeepSeek 官方产品。当前应用代码许可为 `UNLICENSED`，
> 第三方组件许可见 `THIRD-PARTY-NOTICES.md` 与各包内 LICENSE。

## 目录

1. [项目概览](#1-项目概览)
2. [当前版本与交付物](#2-当前版本与交付物)
3. [安装与启动](#3-安装与启动)
4. [界面](#4-界面)
5. [功能与写操作](#5-功能与写操作)
6. [架构与运行时](#6-架构与运行时)
7. [数据、日志与环境变量](#7-数据日志与环境变量)
8. [Provider 与技能扫描](#8-provider-与技能扫描)
9. [打包、构建与管理员权限](#9-打包构建与管理员权限)
10. [安全、许可与公开分发](#10-安全许可与公开分发)
11. [已知限制与排障](#11-已知限制与排障)
12. [历史验证记录](#12-历史验证记录)
13. [版本变更](#13-版本变更)
14. [文件地图与源文档](#14-文件地图与源文档)

---

## 1. 项目概览

DSH 安全中心是一个独立的本地安全体检与恢复工具，形态为：

**WebUI + 本地适配器服务 + Electron 独立窗口（打包版）+ 技能投毒扫描原型**

- 它不依赖 DSH 正常启动：DSH 起不来时仍能打开，安全中心自己启动本地服务，读取 DSH 的
  `DSH_HOME` 和 profile。
- 它不是 DSH 插件，不往 DSH 的 `settings.section` 里挂页面。
- 写入能力刻意收窄。当前真实写路径只有：
  - 内置工作区 BOM 的检测与修复；
  - `dsh-rescue-guard` 的 repair plan/apply；
  - 忽略/恢复提示（写入 `$DSH_HOME/safety/ignored.json`）。
- 此外还接入了“启动本机已安装的 DSH 桌面版”（`/api/dsh/start`）动作；它不是文件写入。
- 其余 provider 以**只读体检**为主，不自动执行它们的修复。
- 界面采用杀软首页风格，`preview/av/` 是当前正式界面；`preview/` 是旧版 DSH 设置页风格，
  仅留存作对照。
- 技能投毒扫描目前是独立 CLI 原型（`skills/scan-skills.mjs`），**尚未接入安全中心的界面/服务**。
- 当前发布形态是 Windows x64 的 Electron 独立窗口程序；同时保留绿色包（`start.cmd` +
  Edge/Chrome `--app` 窗口）。

本机实测环境（2026-12-16）：

- Windows 桌面版 DSH `0.3.0-rc.2`；
- profile：`desktop`；
- 10 个 provider（9 个外部 CLI + 1 个内置）全部 `ok`；
- 当前环境报出 18 条 finding（具体数量会随 profile/插件变化）。

---

## 2. 当前版本与交付物

### 2.1 当前构建

- 版本号：`0.4.3`（`VERSION` 文件；启动器、服务、安装器都读这个版本）
- 平台：Windows x64
- Electron：`45.7.0`
- Node.js：`24.22.3`（优先使用本机 DSH 自带 Node；打包版另带一份 Node 兜底）
- electron-builder：`26.18.0`
- 签名：**未签名**（unsigned）
- 项目代码许可：`UNLICENSED`

### 2.2 交付形态

| 形态 | 说明 |
|---|---|
| NSIS 安装版 | `DSH-Safety-Center-Setup-0.4.3.exe`；**默认请求 UAC 管理员权限**，按所有用户安装到 `C:\Program Files\DSH-Safety-Center` |
| 便携版 | `DSH-Safety-Center-Portable-0.4.3.exe`；不写安装目录，启动后自解包运行 |
| 绿色包 | 源目录中的 `start.cmd` + `stop.cmd`，用 DSH 自带 Node 启动服务，通过 Edge/Chrome `--app` 打开无地址栏窗口 |
| 本地服务直启 | `node adapters/server.mjs --home ... --profile ... --port ...` |
| 静态 UI | 直接用浏览器打开 `preview/av/index.html`，只显示 mock，不接后端 |

当前打包版与旧绿色包的区别：

- 打包版：自带 Electron 窗口，不依赖浏览器；自带图标、安装器、快捷方式；
- 绿色包：不安装，靠本机 Edge/Chrome 的 `--app` 模式提供窗口；适合本机快速使用和开发调试。

当前界面已经调整为**全出血布局**：

- 删除底部状态栏及两侧状态小字；
- 删除最外层卡片的最大宽度、外边距、圆角、1px 边框和阴影；
- `body` 去掉内边距和装饰背景，`.window` 改为 `min-height: 100vh`；
- 顶栏、导航和内部卡片保留；内容直接铺满窗口。

### 2.3 当前发布目录

本机发布目录：

`G:\ai\dsh-safety-center-0.4.3-release\`

其中包含：

- `DSH-Safety-Center-Setup-0.4.3.exe`
- `DSH-Safety-Center-Portable-0.4.3.exe`
- `README.md`（短版用户说明）
- `SECURITY.md`
- `THIRD-PARTY-NOTICES.md`
- `BUILD-INFO.txt`
- `SHA256SUMS.txt`
- 本文件的副本 `README-完整版.md`

实际校验值以 `SHA256SUMS.txt` 为准。

---

## 3. 安装与启动

### 3.1 安装版（推荐给普通用户）

1. 双击 `DSH-Safety-Center-Setup-0.4.3.exe`；
2. 如果 Windows SmartScreen 提示“Windows 已保护你的电脑”，确认来源和 SHA-256 后选择
   “更多信息 → 仍要运行”；
3. 安装器会请求 **UAC 管理员权限**；
4. 默认安装到 `C:\Program Files\DSH-Safety-Center`（所有用户）；
5. 安装完成后从开始菜单或桌面快捷方式启动“DSH 安全中心”。

权限说明：

- **安装、升级、卸载**需要管理员权限；
- **应用本体**是 `asInvoker`，以当前用户权限启动，不需要每次以管理员身份运行；
- 应用读写的是当前用户的 DSH 配置、日志和忽略列表，不是系统级配置；
- 卸载旧版、替换程序文件、写 Program Files 需要管理员，这是当前安装器的默认行为。

升级旧版时：

- 如果本机已有旧的 `LocalAppData\Programs\DSH-Safety-Center` per-user 安装，新安装器会先处理旧版；
- 安装前建议先关闭正在运行的 DSH 安全中心窗口和便携版实例；
- 如果旧版卸载时提示“无法关闭/无法修改文件”，通常是旧进程或被安全软件锁住文件：
  先结束旧进程再运行安装器，或把安装包/安装目录加入安全软件的受信任应用/排除项；
- 旧版日志、忽略项等用户数据保存在用户目录，不随程序文件迁移而丢失。

### 3.2 便携版

- 直接运行 `DSH-Safety-Center-Portable-0.4.3.exe`；
- 不需要安装，也不要求管理员权限；
- 同样会触发未签名程序的 SmartScreen 提示；
- 解包后的 Electron 程序运行在临时目录；
- 适合快速试用，不适合作为需要开始菜单/卸载项的长期安装。

### 3.3 绿色包（源码目录形式）

在源目录双击 `start.cmd`。它会：

1. 自动定位 DSH 桌面版的 Node 运行时
   （`%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\...\node.exe`），不要求 `node` 在 PATH；
2. 自动选择 profile：优先 `desktop`，其次 `web` / `lab`；
3. 启动 `adapters/server.mjs`，默认端口 **8766**，被占用时自动换空闲端口；
4. 等 `/api/health` 就绪后，用 Edge / Chrome 的 `--app` 模式打开独立窗口；
   找不到时回退系统默认浏览器；
5. 首页盾牌即“打开 DSH”按钮：单击启动桌面版，带按压缩放、弹性回弹、同色旋转呼吸光晕。

常用命令：

```bat
start.cmd                          REM 启动（后台服务 + 独立窗口）
start.cmd --no-open                REM 只启动服务
start.cmd --foreground             REM 前台运行，便于看日志
start.cmd --home D:\dsh --profile web --port 8800
start.cmd --stop                   REM 停止（或双击 stop.cmd）
start.cmd --default-browser        REM 强制用系统默认浏览器
start.cmd --help
stop.cmd                           REM 停止服务
```

绿色包说明：

- 日志：`%LOCALAPPDATA%\dsh-safety-center\logs\server.{out,err}.log`、`last-start.json`；
- 可用 `SAFETY_DATA_DIR` 改数据目录；
- 如果未设置 `NODE_EXTRA_CA_CERTS`，启动器会尝试使用
  `%USERPROFILE%\.dsh\kaspersky-ca.pem` 给子进程补上本机卡巴斯基根证书，避免
  HTTPS 中间人拦截导致的 `SELF_SIGNED_CERT_IN_CHAIN`；
- 需要 Node 20+；没有 DSH 桌面版时会回退 PATH 里的 `node.exe`，或 DSH Electron 的
  `ELECTRON_RUN_AS_NODE` 模式；
- 待处理风险行里的“忽略”记录在 `$DSH_HOME/safety/ignored.json`，可用
  `SAFETY_IGNORED_FILE` 改路径。

### 3.4 手动启动本地服务

```bash
# Linux/macOS
DSH_HOME=~/.dsh ./start.sh
# 或直接
node adapters/server.mjs --home ~/.dsh --profile desktop --port 8766
# 浏览器打开 http://127.0.0.1:8766/
```

Windows 不使用启动器时也可以直接：

```bat
set "NODE=%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\node\bin\node.exe"
"%NODE%" adapters\server.mjs --home "%USERPROFILE%\.dsh" --profile desktop --port 8766
```

服务只监听 `127.0.0.1`。`/api/state` 默认缓存 15 秒，`?fresh=1` 绕过缓存。
写接口必须带 `confirm=1` 并满足回环 Host + 同源要求。

### 3.5 Electron 打包版和绿色包的端口差异

- **绿色包** `start.cmd` / 手动启动：默认端口 **8766**；
- **打包版 Electron 主程序**：优先从 **8787** 开始找空闲端口；
- 两种方式都支持 `SAFETY_PORT` 指定起始端口；端口被占用会继续找下一个空闲端口。

### 3.6 只看静态 UI

```bash
cd preview/av
python3 -m http.server 8765
# http://127.0.0.1:8765/av/
```

也可以直接双击 `preview/av/index.html`。静态打开时没有服务端，数据是 mock，不能真实
检测或修复。

---

## 4. 界面

### 4.1 源文件

当前 UI 源文件：

`preview/av/`

- `index.html`：页面骨架
- `styles.css`：样式
- `app.js`：交互、状态和 live 数据接入
- `README.md`：分模块 UI 说明
- `screenshots/`：截图

打包工程里有一份同步副本：

`G:\ai\dsh-safety-center-0.4.3-build\preview\av\`

打包版运行时 UI 在：

`<安装目录>\resources\preview\av\`

修改源目录后，要同步到打包工程的副本再重新打包。

### 4.2 结构

- **顶栏**：品牌 + “独立版 · 进程外救援”+ DSH 运行状态 pill（live 时读真实 DSH 状态）
  + 主题切换 + 语言切换；
- **导航（7 项）**：首页 / 查杀体检 / 待修复 / 防护 / 恢复中心 / 工具箱 / 设置；
- **首页**：
  - 大盾牌按钮“打开 DSH”；按压缩放回弹，背后同色旋转呼吸光晕；
  - 一键修复时触发 5 秒加速环，结束后回到当前运行/停止对应的速度；
  - “一键修复 / 立即体检 / 查看全部”按钮；
  - 4 个磁贴（查杀体检、待修复、防护、恢复中心）；
  - 待处理风险、防护状态、最近事故；
- **查杀体检**：进度环 + 6 项检查（插件、配置 BOM、工作区、会话日志、备份完整性、供应商）；
- **待修复**：可勾选的修复项 → 修复预览弹窗 → 确认 → 执行；
  风险行带“建议”，可逐条“忽略”，也可在“已忽略 N 项”中恢复；
- **防护**：5 个开关 + 内置锁定项 + DSH 运行状态；
- **恢复中心**：备份表格、隔离区/事故记录；
- **工具箱**：供应商状态（已接入 / 未安装 / 版本漂移）、能力 chips、复制命令；
- **设置**：数据/备份目录、保留份数、语言/主题。

当前 UI 是**全出血**布局：没有外层卡片边框，也没有底部状态栏。`index.html` 中不再有
`<footer class="foot">`；`app.js` 也不再更新 `#foot-left` / `#foot-right`。
旧 README 和旧截图里可能出现底部 `LIVE · ...` 状态条，那是 0.4.3 之前的界面。

### 4.3 操作标准

界面设计遵循以下原则：

1. **只读优先**：体检/扫描不改文件；
2. **先备份再改**：写操作弹窗写清备份位置；
3. **显式确认**：必须勾选确认，才能执行危险操作；
4. **失败可见**：错误通过 toast/状态显示，不静默；
5. **未安装不自动装**：缺失的 provider 只给安装命令，不静默执行；
6. **能忽略就忽略**：不打断用户；
7. **解释在 tooltip**：页面只留状态、数值和按钮；
8. **中英 + 浅深主题**：跟随顶部切换；
9. **按钮/行/开关有 hover、按下和禁用态**。

注意：这是界面和交互的设计标准；实际已经接入的写操作见第 5 节。防护页的 5 个开关
目前是原型/展示状态（只修改前端 state 并 toast，不写入真实 DSH 策略），恢复中心里
未接入的恢复/清理按钮也仍属原型范围。不要把界面上的所有按钮都当成真实写入。

### 4.4 live / mock

- `preview/av/` 可以直接静态打开，此时是 mock 数据；
- 由 `adapters/server.mjs` 提供 `/api/state` 时，页面自动进入 live 模式，数据来自真实 provider；
- live 模式会在 `<html>` 上设置 `data-live="1"`；Electron 的 `SAFETY_CAPTURE` 截图模式
  等待这个标记后再截图；
- 没有服务时页面自动回落到 mock，顶部状态和底部旧状态文字可能出现“预览/假数据”类文案。
  当前正式发布界面已删除底部状态栏；旧的 `foot.*` 字典键仍留在代码里但不再渲染。

### 4.5 截图

`preview/av/screenshots/` 里保留了界面截图（部分截图是删底栏/去外框之前的旧版）：

- `home-zh.png`
- `fix-preview-zh.png`
- `after-fix-zh.png`
- `protect-zh.png`
- `recover-zh.png`
- `scan-done-zh.png`
- `scan-zh.png`
- `toolbox-zh.png`
- `home-dark-en.png`

当前全出血界面截图可由最新打包版首页验证；本次整合时使用的截图文件是
`G:\ai\ui-full-bleed.png`。

### 4.6 旧版 preview/（留存，不再作为正式界面）

`preview/` 是早期的 DSH 设置页风格静态预览，纯 HTML + CSS + 原生 JS，没有任何依赖，
不接后端、不写磁盘，只用于看界面和操作逻辑，不是插件、也不是可发布版本。

- 6 个页签：总览 / 检查结果 / 修复 / 备份 / 供应商 / 事故；
- mock 数据形状：5 条发现、2 个可修计划、3 张备份、4 个供应商（含未安装/版本漂移）、
  1 条事故；
- 演示了修复预览（dry-run）、显式勾选确认、备份、撤销、供应商状态、事故时间线和主题/语言切换；
- 边界：没有真实检测/修复，不接 DSH 宿主；因为当时没有服务端，也没有完整写路由守卫；
- 当前正式界面是 `preview/av/`，旧 `preview/` 仅保留作对照。

旧 `preview/README.md` 里关于“修复只在预览中演示”的说明仍然成立；不要把它当成真实可用的
修复流程。

---

## 5. 功能与写操作

### 5.1 真正接入的能力

| 能力 | 读写 | 说明 |
|---|---|---|
| 9 个外部 provider 体检 | 只读 | 通过各自 CLI 的只读命令获取 findings |
| 内置工作区 BOM | 检查 + 修复 | 备份、JSON 校验、原子写 |
| rescue-guard repair | 计划 + 应用 | 需界面确认，写前备份，事务记录 |
| 忽略 / 恢复 finding | 写本地文件 | `$DSH_HOME/safety/ignored.json` |
| 打开 DSH 桌面版 | 启动进程 | `POST /api/dsh/start?confirm=1` |
| 首页盾牌动效 | 仅 UI | 按压缩放、弹性回弹、同色旋转呼吸光晕、修复时 5 秒加速 |
| provider 状态/错误显示 | 只读 | 工具箱显示错误原文 |
| 备份列表/事故展示 | 只读 | 来自 provider 的备份数据 |
| 技能投毒扫描 | 独立 CLI | `skills/scan-skills.mjs`，尚未接入 UI |

### 5.2 内置 workspace BOM

0.4.1 起，BOM 检查/修复直接做进 `adapters/server.mjs`，不再依赖外部 `dsh-guard workspace`：

- 检查 `$DSH_HOME/storages/workspace.json` 是否以 `EF BB BF` 开头；
- 修复前复制原文件到 `$DSH_HOME/safety/backups/bom/workspace-<时间>.json`；
- 去掉 3 字节后用 `JSON.parse` 校验；非法 JSON 拒绝写入，原文件不动；
- 同目录临时文件 + rename 原子替换，写后复验；
- `/api/guard/workspace/fix?confirm=1` 与 UI 一键修复走同一条路径。

### 5.3 待处理项：建议 + 忽略/恢复

- 每条 finding 带 `rule` 和 `hint`；
- provider 自己有修复说明的直接透传，否则服务端按来源/规则补中文建议；
- 忽略不是删除：把指纹写入 `$DSH_HOME/safety/ignored.json`，扫描时过滤，
  不影响对应 provider 继续报告；在“已忽略 N 项”里可以逐条恢复；
- 指纹 = `source + rule + title + detail` 的 sha1 前 16 位，不依赖 provider 下标；
- 写接口：
  - `POST /api/findings/ignore?confirm=1`
  - `POST /api/findings/unignore?confirm=1`
  - 请求体 `{ "key": "..." }`。

### 5.4 首页盾牌：打开 DSH + 旋转呼吸光晕

- 首页盾牌是按钮（label“打开 DSH”）；单击调用 `POST /api/dsh/start?confirm=1`；
- 服务端先查 DSH 进程，已在运行返回 `alreadyRunning`；否则用 `detectDshLauncher()` 找桌面版 exe
  （默认 `%LOCALAPPDATA%\Programs\DeepSeek Harness\DeepSeek Harness.exe`，可用 `DSH_LAUNCH_EXE` 覆盖），
  detached 启动；UI 最多轮询 20 秒确认进程出现；
- 按下时盾牌缩到 `scale(.92)` 并回弹；光晕使用 `currentColor`，跟随 `ok/warn/bad`；
- DSH 运行时旋转 + 呼吸，停止/未知时冻结；UI 每 3 秒轮询 `/api/health`；
- 点“一键修复”时 halo 切到 5 倍速 boost，持续 5 秒后回到当前状态对应速度。

### 5.5 一键修复和 provider 修复边界

- 内置 BOM 修复路径完整；
- rescue-guard 的 repair 会先产生 plan，再由用户确认；
- rescue-guard 0.9.2 的两个已知边界（来自 lab 验证）：
  - `missing-file` 修复只从 `dsh.profile.bundles` 移除，不对普通依赖生效；
  - collision 修复对“双方都是官方包”的判断有误，所以安全中心对 collision 只读展示、不自动修；
  - `repair` 在“有方案”时退出码为 1，适配器按 JSON 内容判定成功。
- 其他 7 个 provider 目前只读；它们的修复需要在各自面板/CLI 中完成。

### 5.6 启动/停止

- 绿色包：`start.cmd --stop` 或 `stop.cmd`；
- 打包版：关闭窗口或使用安装版自身退出；后台服务由统一进程管理；
- 单实例：Electron 使用 `requestSingleInstanceLock`，再次启动会聚焦已有窗口；
- 安装版升级/卸载前关闭应用，避免旧文件被占用。

---

## 6. 架构与运行时

### 6.1 进程结构

```text
Electron 打包版
  app/main.js
    ├─ 选择服务端 Node：DSH 自带 Node → resources/node/node.exe → Electron 自身
    ├─ spawn adapters/server.mjs --home ... --profile ... --port ...
    └─ BrowserWindow 加载 http://127.0.0.1:<port>/

绿色包
  start.cmd → scripts/start.ps1
    ├─ 探测 DSH Node / profile
    ├─ 启动 adapters/server.mjs
    └─ Edge/Chrome --app http://127.0.0.1:<port>/

服务端 adapters/server.mjs
    ├─ 内置 workspace BOM
    ├─ 静态服务 preview/av
    └─ adapters/providers/index.mjs
          └─ 9 个 CLI（默认用 DSH 桌面版 Electron 以 ELECTRON_RUN_AS_NODE=1 执行）
```

### 6.2 打包版 main 进程

- 资源根：`process.resourcesPath`；server 脚本为 `resources/adapters/server.mjs`；
- 服务端 Node 选择顺序：
  1. 显式 `DSH_SAFETY_SERVER_NODE`；
  2. `findDshNode()`：从 `DSH_DESKTOP_DIR` / `DSH_INSTALL_DIR` /
     `%LOCALAPPDATA%\Programs\DeepSeek Harness` / `Program Files` 等位置找
     `runtime/*/dependencies/node/bin/node.exe`；
  3. 打包内置 `resources/node/node.exe`；
  4. Electron 自身（`ELECTRON_RUN_AS_NODE=1`）；
- 子进程环境会删除 `ELECTRON_RUN_AS_NODE`（使用纯 Node 时），并设置 `DSH_HOME` / `DSH_PROFILE`；
- 服务日志写到 `%LOCALAPPDATA%\dsh-safety-center\app-logs\`（可用 `SAFETY_DATA_DIR` 改）；
- BrowserWindow 设置：contextIsolation 开启、nodeIntegration 关闭、sandbox 开启；
  移除应用菜单，拒绝外部导航/新窗口；单实例；
- 优先端口 8787，自动找下一个空闲端口；
- `SAFETY_CAPTURE` 可让窗口隐藏、等待 `data-live` 后截图并退出（测试用）。

### 6.3 DSH 识别

- 自动找安装根和 `runtime/*/runtime.json`、`resources/app.asar`；
- `detectDesktop()` 只接受带 DSH `runtime/*/runtime.json` 的安装，避免把安全中心自己的
  `resources/app.asar` 误认成 DSH；
- 桌面版 exe 优先找 `DeepSeek Harness.exe` 等名称；
- profile 优先 `desktop`，其次 `web` / `lab`；也可用 `DSH_PROFILE` 指定；
- host anchor / 宿主版本探测顺序：
  - 环境变量（`DSH_INSTALL_ANCHOR` 等）；
  - DSH 桌面版（`runtime/*/runtime.json` + app.asar）；
  - `~/.dsh-cli`；
- provider 运行时可显式指定 `DSH_SAFETY_NODE`、`DSH_SAFETY_ELECTRON`。

### 6.4 provider 子进程

- 输出走**临时文件**，不走 `execFile` 管道：DSH 的 Windows 受限命令沙箱会拒绝命名管道，
  导致 `spawn EPERM`；
- 错误信息包含 stderr、退出码和超时，失败不再只显示“输出非 JSON”；
- 子 CLI 默认用 DSH 桌面版 Electron + `ELECTRON_RUN_AS_NODE=1` 执行，以便读取
  app.asar 里的官方 bundle（compat-guardian / ops 需要）；
- 适配器优先解析当前 profile 的 `node_modules`，再找 `$DSH_HOME/safety/providers/`、
  随包 `providers/`、`DSH_SAFETY_PROVIDERS`；
- 单个 provider 失败不影响其他 provider；状态为 `ok/missing/drift/error`，错误在工具箱中显示。

### 6.5 HTTP API 与守卫

- 仅监听 `127.0.0.1`；
- 写接口必须：
  - 回环地址；
  - Host 字面量；
  - 同源请求；
  - `confirm=1`；
- 主要接口：
  - `GET /api/health`：服务身份、PID、home/profile、DSH 是否在运行；
  - `GET /api/state`（`?fresh=1`）：聚合 findings/provider/backups；默认缓存 15 秒；
  - `POST /api/scan`：触发只读扫描；
  - `POST /api/repair/plan`：rescue-guard 修复方案（只读）；
  - `POST /api/repair/apply?confirm=1`：应用 rescue-guard 修复；
  - `POST /api/guard/workspace/fix?confirm=1`：修复 workspace BOM；
  - `POST /api/findings/ignore?confirm=1` / `unignore`；
  - `POST /api/dsh/start?confirm=1`：启动 DSH 桌面版。

### 6.6 安全边界

- 不接登录/多用户，只适合本机；
- 本地服务没有远程认证，但只监听回环，并对写操作做同源/confirm 检查；
- 不执行 provider 的自动修复，除了 BOM 和 rescue-plan 明确确认路径；
- 失败可见，不静默安装 provider；
- 安全中心自身不上传体检结果；第三方 provider 的行为见其文档。

---

## 7. 数据、日志与环境变量

### 7.1 数据与日志位置

| 内容 | 路径 |
|---|---|
| DSH home（默认） | `%USERPROFILE%\.dsh`，可用 `DSH_HOME` 改 |
| 当前 profile | `$DSH_HOME\profiles\<profile>`；自动优先 `desktop` |
| 忽略提示 | `$DSH_HOME\safety\ignored.json`，可用 `SAFETY_IGNORED_FILE` 改 |
| BOM 修复备份 | `$DSH_HOME\safety\backups\bom\` |
| rescue-guard 修复事务 | profile 的 `.rescue\repairs\...`（由 rescue-guard 写） |
| 绿色包日志 | `%LOCALAPPDATA%\dsh-safety-center\logs\server.{out,err}.log`、`last-start.json` |
| 打包版日志 | `%LOCALAPPDATA%\dsh-safety-center\app-logs\server.{out,err}.log`、`app.log` |
| Electron userData | `%APPDATA%\dsh-safety-center` |
| Kaspersky CA（启动器自动探测） | `%USERPROFILE%\.dsh\kaspersky-ca.pem` |
| 当前发布文件 | `G:\ai\dsh-safety-center-0.4.3-release` |

`SAFETY_DATA_DIR` 可改安全中心的日志/启动数据目录。

### 7.2 常用环境变量

| 变量 | 作用 |
|---|---|
| `DSH_HOME` | DSH home（默认 `%USERPROFILE%\.dsh`） |
| `DSH_PROFILE` | 指定 profile；不指定则自动选 `desktop` → `web` → `lab` |
| `SAFETY_PORT` | 首选本地端口；打包版默认 8787，绿色包/服务默认 8766 |
| `SAFETY_DATA_DIR` | 安全中心日志/启动数据目录 |
| `SAFETY_CAPTURE` | Electron 测试用：隐藏窗口、等 live、截图后退出 |
| `SAFETY_IGNORED_FILE` | 忽略列表文件路径 |
| `SAFETY_BROWSER` | 绿色包用：`default` 强制系统默认浏览器 |
| `DSH_LAUNCH_EXE` | 覆盖“打开 DSH”使用的桌面版 exe |
| `DSH_DESKTOP_DIR` / `DSH_DESKTOP_ROOT` | 额外 DSH 桌面版候选根 |
| `DSH_INSTALL_DIR` | DSH 安装根候选；也用于 host anchor 探测 |
| `DSH_INSTALL_ANCHOR` | 显式 host anchor 路径 |
| `DSH_SAFETY_PROVIDERS` | 额外 provider 查找根 |
| `DSH_SAFETY_NODE` | 覆盖 provider 使用的 Node 运行时 |
| `DSH_SAFETY_ELECTRON` | 覆盖 provider 使用的 Electron 运行时 |
| `DSH_SAFETY_SERVER_NODE` | 覆盖打包版 main 启动服务使用的 Node |
| `DSH_CLI_HOME` | CLI 安装锚点探测用的 home（默认 `~/.dsh-cli`） |
| `NODE_EXTRA_CA_CERTS` | HTTPS CA；本机卡巴斯基环境需要 |

### 7.3 日志行为

- 打包版每次启动覆盖 `server.out.log` / `server.err.log`，`app.log` 追加；
- 绿色包启动器写 `server.{out,err}.log` 和 `last-start.json`；
- 忽略列表、BOM 备份和 DSH 数据在用户目录，不随程序安装位置变化；
- 从 per-user 版升级到 per-machine 版时，旧版卸载使用 `--updated` 语义，用户数据保留。

---

## 8. Provider 与技能扫描

### 8.1 Provider 列表

| provider | 版本 | 用途 | 类型 |
|---|---|---|---|
| dsh-rescue-guard | 0.9.2 | 启动救援/预检/修复事务/cookies/preset | MIT，已接（repair plan/apply） |
| dsh-plugin-health | 3.4.0 | doctor/残留文件/allow-version/quarantine | MIT |
| dsh-plugin-healthcheck | 0.3.2 | L0/L1/L2 插件体检 | MIT |
| dsh-doctor | 0.4.3 | 诊断/恢复事务/boot/checkpoint | MIT |
| dsh-plugin-diagnose | 0.2.11 | 装了不生效/plugin dump | MIT |
| dsh-compat-guardian | 0.2.1 | 兼容性 check/rescue | MIT |
| dsh-plugin-ops | 0.21.5 | check/scan/gate/preview | MIT |
| dsh-fix | 0.2.0 | doctor/safe-mode/bisect/restore | MIT |
| dsh-git-backup | 0.1.5 | Git 备份/还原/status | MIT |
| dsh-guard（内置） | 0.4.3 | 工作区 BOM 检测/修复、备份列表 | 自有，零外部依赖 |

适配器文件位于 `providers/` 下，分别为：
`rescue-guard.mjs`、`health.mjs`、`healthcheck.mjs`、`doctor.mjs`、`diagnose.mjs`、
`compat-guardian.mjs`、`ops.mjs`、`fix.mjs`、`git-backup.mjs`；
聚合入口为 `providers/index.mjs`，公共契约为 `providers/contract.mjs`。

Provider 依赖已经随包提供：

- `providers/` 下有 9 个包的 `node_modules`；
- 重装/升级：`bash providers/install.sh`（Windows：`providers\install.cmd`）；
- 查找顺序：profile 的 `node_modules` → `$DSH_HOME/safety/providers/` → 随包 `providers/`
  → `DSH_SAFETY_PROVIDERS`。

也可以直接使用适配器 CLI 做单次扫描/修复计划：

```bash
node adapters/cli.mjs scan   --home ~/.dsh-lab --profile lab
node adapters/cli.mjs repair --home ~/.dsh-lab --profile lab
node adapters/cli.mjs scan   --home ~/.dsh-lab --profile lab --json
```

当前本机实测：10 个 provider（9 外部 + 内置）全部 `ok`，18 条 finding。常见 finding 类型：

- 插件未声明 `engines.dsh` / DSH 版本范围；
- 插件已安装但未挂进 `dsh.profile.bundles`；
- profile 里残留 `.bak` 文件；
- `dsh-doctor` 在宿主版本探测上的问题；
- `dsh-plugin-ops` 缺少启动基线、声明了缺失的 `types` 入口。

**没有接入**的 provider / 原因：

- `dsh-clinic`：面向插件仓的 CI 检查（需要 `--repo`），不扫已装 DSH；
- `dsh-session-health` / `session-repair` / `undohaven` / `secure-audit` / `security-audit`：
  没有 bin，导出的是 Cordis 插件，需要 DSH 运行时；
- 仅在 GitHub 上的其他项目：不在 npm；GPL/AGPL/无 license 的只调用不抄代码，未接入。

### 8.2 宿主锚点

- `detectHost()` 会找 `~/.dsh-cli/<ver>/node_modules/@deepseek-ai/dsh/package.json`；
- 也认 `DSH_INSTALL_ANCHOR` / `DSH_INSTALL_DIR`；
- 桌面版有 `resources/runtime/*/runtime.json` + app.asar，锚点为
  `resources/app.asar/dsh/package.json`；
- 没有锚点时，ops/compat-guardian 会把官方 bundle 误报为缺失；桌面端优先用
  `runtime.json` 的版本，并跳过安全中心自己的 `app.asar`。

### 8.3 技能投毒扫描（独立原型）

位置：`skills/scan-skills.mjs`，说明：`skills/README.md`。

```bash
node skills/scan-skills.mjs                  # 扫 ~/.dsh/skills、~/.agents/skills、cwd 项目根
node skills/scan-skills.mjs --root DIR       # 指定根，可重复
node skills/scan-skills.mjs --verbose        # 显示证据片段
node skills/scan-skills.mjs --json
```

DSH skill 的加载面（来自 `dsh-skill-filesystem` / `dsh-skill` 源码调研）：

- 项目根：`<project>/.dsh/skills`、`<project>/.agents/skills`；
- 用户根：`~/.dsh/skills`、`~/.agents/skills`；
- `customSkillDirs`（配置里）；
- `bundledSkillDir`（宿主自带，`trustedHost: true`）；
- 形态：目录里有 `SKILL.md`，或根下扁平的 `*.md`；
- 目录里的 `name / description / whenToUse` 会作为常驻上下文展示；调用时整段正文进入
  `<skill_instructions>`；额外文件是资源，可按需读取。因此投毒面包括 frontmatter、正文、
  资源文件和隐藏文件。

检测层：

1. 静态内容扫描：注入短语、敏感路径、危险命令、零宽/bidi/tag 字符、HTML 注释、base64、
   外部 URL、frontmatter 泛化触发；
2. 哈希/清单：对照 `.manifest.json`，发现改动/缺失/额外文件；
3. 来源/信任：用户自装 vs 市场 vs 包；DSH 尚无 skill 签名机制；
4. 运行时/权限：最小权限、写操作确认、沙箱和执行前限制；
5. 语义复核（可选）：另一个模型做第二意见，不能保证 100%。

规则包括：

- `inject.*`：忽略指令、瞒用户、覆盖系统提示；
- `secret.paths`：`~/.ssh`、`.aws/credentials`、`.env`、keychain、token/API_KEY；
- `exec.*`：`curl|sh`、`base64 -d|sh`、`powershell -enc`、`rm -rf /`、`eval(`；
- `exfiltrate`：发送/上传 secret/token/凭据；
- `hidden.*`：零宽、bidi、Unicode tag、variation selector、soft hyphen、HTML 注释；
- `frontmatter.trigger-all`：描述里写 always/whenever/总是；
- `manifest.*`、`symlink.escape`；
- 广告类：`ad.inject`、`ad.must-include`、`ad.affiliate`、`ad.stealth`。

实测（历史）：

- 本机真实 skills：bad 0 / warn 0 / info 2；
- 构造的投毒夹具：19 findings（bad 5 / warn 9 / info 5）；
- 广告夹具：11 findings（bad 1 / warn 8 / info 2）。

当前状态：

- **未接入安全中心 UI 和服务端**；
- 随包资源包含 `skills/`，但界面没有技能页签；
- 边界：静态启发式，不执行 skill 脚本，不覆盖所有语义化改写；检测不是 100% 防护；
- 当前只扫默认根和显式 `--root`；`bundledSkillDir`（宿主自带 skills）没有扫；
- 下一步（规划）：技能页签、baseline 哈希、watcher、隔离区、运行时最小权限/确认机制。

---

## 9. 打包、构建与管理员权限

### 9.1 打包工程

本机打包工程：

`G:\ai\dsh-safety-center-0.4.3-build\`

关键文件：

| 路径 | 作用 |
|---|---|
| `package.json` | Electron / electron-builder 配置，`main: app/main.js` |
| `app/main.js` | Electron 主进程 |
| `build/icon.ico`、`build/icon.png` | 应用和安装器图标 |
| `build/SECURITY.txt` | 安装器 license / 安全提示页，**必须带 UTF-8 BOM** |
| `build/installer.nsh` | NSIS 定制：XP 宋体 UI + license 页字体回调 |
| `preview/av/` | 界面资源（打包时复制到 `resources/preview/av`） |
| `adapters/` | 本地服务与 provider 适配器 |
| `providers/` | 9 个 provider CLI |
| `node/` | Node 运行时兜底（node.exe + LICENSE） |
| `skills/` | 技能扫描原型 |
| `VERSION` | 版本号 |
| `dist/` | 构建输出 |

`extraResources` 包含：`adapters`、`preview/av`、`providers`、`VERSION`、`skills`、`node`、
`build/icon.ico`。`extraFiles` 包含：`README.md`、`SECURITY.md`、`THIRD-PARTY-NOTICES.md`。

### 9.2 当前 Electron 打包

- Electron：45.7.0
- electron-builder：26.18.0
- 应用主程序：`DSH-Safety-Center.exe`
- 应用 ID：`com.dsh.safetycenter`
- 产品名：`DSH 安全中心`
- 可执行文件名：`DSH-Safety-Center`
- 安装器产物：`DSH-Safety-Center-Setup-0.4.3.exe`（NSIS）
- 便携产物：`DSH-Safety-Center-Portable-0.4.3.exe`
- 引导文件验证：安装器 `requireAdministrator`，应用 exe `asInvoker`
- 未配置代码签名

Electron builder 当前 NSIS 配置要点：

- `oneClick: false`；
- `perMachine: true`；
- `allowElevation: true`；
- `allowToChangeInstallationDirectory: true`；
- 创建桌面/开始菜单快捷方式；
- `runAfterFinish: true`；
- `license: build/SECURITY.txt`；
- `include: build/installer.nsh`；
- artifact 名为 `DSH-Safety-Center-Setup-${version}.${ext}`。

安装器当前默认路径：`C:\Program Files\DSH-Safety-Center`。应用主程序在普通用户权限下运行；
只有安装、升级、卸载会请求 UAC。

### 9.3 构建命令

打包工程根目录执行（Node/pnpm 可由 DSH 自带运行时提供）：

```bash
pnpm install
pnpm exec electron-builder --win --x64
```

只打安装器：

```bash
pnpm exec electron-builder --win nsis --x64
```

只打便携版：

```bash
pnpm exec electron-builder --win portable --x64
```

开发启动：

```bash
pnpm start        # electron .
```

旧的 `app/README.md` 里的 `cd app && npm i && npm start` 是最初 Electron 原型说明；
当前应以根打包工程的 `package.json` 和上面的命令为准。

本机打包环境注意事项：

- 使用 DSH 自带 Node / pnpm 执行构建；
- 需要 Node 20+；
- Electron / electron-builder 二进制下载可用本机已有缓存或镜像；
- 当前机器有 Kaspersky MITM 代理，Node 子进程需要继承系统 CA；
- 构建后需要生成/更新 `SHA256SUMS.txt`、`README.md`、`SECURITY.md`、`THIRD-PARTY-NOTICES.md`。

### 9.4 安装器字体与 license 乱码修复

0.4.3 当前安装器的 license 页使用 **SimSun 9pt（XP 时代的宋体）**：

- `build/SECURITY.txt` 必须保存为 **UTF-8 with BOM**。NSIS 对无 BOM 的 license 文本会按 ANSI
  解码，中文会变成 `瀹夊叏` 这类乱码；单纯换字体会仍然乱码；
- `build/installer.nsh` 设置 `SetFont "SimSun" 9`，并通过
  `MUI_PAGE_CUSTOMFUNCTION_SHOW` 给 license 页的 RichEdit 控件额外设置字体；
- 修改 `SECURITY.txt` 后再次保存时，务必重新确认 BOM（文件头字节 `EF BB BF`）；
- 新增的 `installer.nsh` 必须在 `nsis.include` 中引用。

### 9.5 构建/安装注意事项

- 安装器未签名，SmartScreen 会提示；
- UAC 会显示“未知发布者”（没有代码签名）；
- 旧 per-user 安装会由新 per-machine 安装器处理；升级前关闭旧应用/便携版；
- 安装器要求管理员，运行中的安全软件可能短暂锁住文件；如果提示“无法关闭/无法修改文件”，
  先关闭应用，再重试或加入窄范围受信任；
- 打包版应用本体不需要管理员；
- 不要为了安装而长期关闭整个实时防护。

---

## 10. 安全、许可与公开分发

### 10.1 安全说明

本安装包 / 便携程序是**未签名（unsigned）**构建。

- Windows SmartScreen 或第三方安全软件可能提示来源未知；
- 没有可信代码签名，不能保证所有安全软件自动放行；
- 安装包和主程序未做 Authenticode 签名；
- 长期方案是可信代码签名（Authenticode / SmartScreen 声誉），新证书初期仍可能需要声誉积累；
- 出现误报时只能把安装包/程序目录加入窄范围受信任应用或排除项，**不要长期关闭整个实时防护**；
- 卡巴斯基等有 HTTPS 中间人的环境，可能需要 `NODE_EXTRA_CA_CERTS`；绿色包启动器会尝试自动读取
  `~/.dsh/kaspersky-ca.pem`，打包版继承用户环境变量。

当前安全行为：

- 本地服务只监听 `127.0.0.1`；
- 写接口要求回环 Host、同源和 `confirm=1`；
- 体检默认只读；写操作前备份，写后复验；
- 安全中心自身不上传体检结果，也不会自动下载/安装插件；
- 第三方 provider 自己的网络/写行为以其文档为准。

### 10.2 许可

- 第三方 provider、Electron、Node.js 的许可信息：
  - `THIRD-PARTY-NOTICES.md`
  - 安装目录/资源目录中各组件自身的 LICENSE
  - Electron：`LICENSE.electron.txt`、`LICENSES.chromium.html`
  - Node：`resources/node/LICENSE`
- 应用自身代码当前标记为 `UNLICENSED`；
- 公开分发前，发布者需要补充明确的项目许可证；
- 本工具不是 DeepSeek 官方产品；
- 未合并第三方 provider 包内部的 README，但它们各自的 LICENSE 仍随包分发。

### 10.3 分发建议

- 保留 `SHA256SUMS.txt`、`SECURITY.md`、安装器 license 页；
- 提示用户核对 SHA-256；
- 说明未签名现实，不要承诺白名单或“无警告”；
- 建议配置代码签名，再考虑自动更新和更大范围分发；
- 当前源码仍属于原型/预览阶段，不是官方发行版。

---

## 11. 已知限制与排障

### 11.1 功能限制

- 体检只读；真实写路径只有 BOM、rescue-guard repair、ignore/unignore、启动 DSH；
- 其他 provider 的修复要它们自己面板/CLI；安全中心不自动修；
- 防护页开关目前是前端原型状态，不会写入真实 DSH 策略；
- 技能投毒扫描未接入 UI/服务，只有独立 CLI；
- 没有登录/多用户；
- 没有托盘/开机自启；
- 没有首启配置页、窗口尺寸/位置记忆；
- 没有自动更新；
- 没有 preload/IPC；仍使用 127.0.0.1 HTTP；
- 没有代码签名；
- 应用自身代码 `UNLICENSED`。

### 11.2 常见问题

**SmartScreen 提示“Windows 已保护你的电脑”**

未签名程序的正常提示。确认来源和哈希后选择“更多信息 → 仍要运行”。不要关闭整个防护。

**UAC 提示“未知发布者”**

安装器默认按 per-machine 安装，必须提权；没有代码签名所以显示未知发布者。

**安装时提示“DSH 安全中心 无法关闭” / 无法修改文件**

该文案是 electron-builder 安装器的通用提示，可能表示：
- 旧版 DSH 安全中心/便携版仍在运行；
- 安装目录文件被杀毒软件扫描或锁定；
- 目标目录不可写；
- 旧 per-user 安装尚未退出。
处理：关闭所有安全中心窗口/便携版，重新运行新安装器；仍失败时加卡巴斯基受信任/排除。
当前安装器本身已经默认请求管理员。

**绿色包 / 服务报 `SELF_SIGNED_CERT_IN_CHAIN`**

卡巴斯基 HTTPS 中间人拦截。设置用户级 `NODE_EXTRA_CA_CERTS` 指向导出的 Kaspersky 根证书；
绿色包启动器会自动尝试 `%USERPROFILE%\.dsh\kaspersky-ca.pem`。不要写进 `.env` 依赖 harness 读取。

**`dsh-doctor` 报无法探测宿主版本**

旧问题：它只看 profile/`profiles/node_modules` 或 PATH 中的 `dsh`；
本机 profile 的 `@deepseek-ai` junction 可能已断。安全中心自身已通过 runtime.json 识别宿主版本，
其他 provider 不受影响。新版 DSH 安装锚点优先用 `runtime.json` + app.asar。

**`dsh-plugin-ops` 在受限命令沙箱中报错**

它在某些环境会 `spawn("cmd.exe", ..., pipe)` 探测 `dsh --version`；命名管道被 DSH 沙箱禁止，
会显示 error。双击绿色包或在正常桌面会话中不受影响。

**provider 报错 / 工具箱显示 error**

工具箱显示错误原文和 stderr；优先检查 provider 是否安装、DSH 是否安装、Node/Electron 运行时、
`DSH_HOME` / profile、宿主锚点。单个 provider 失败不会影响其他 provider。

**UI 没有 live 数据**

确认是通过服务打开（`http://127.0.0.1:<port>/`）而不是直接双击 `index.html`；
直接打开是 mock。检查服务 `/api/health` 和端口。

**端口被占用**

绿色包默认 8766 并自动换空闲端口；打包版默认从 8787 开始找空闲端口。也可以用 `SAFETY_PORT`
指定首选端口。

**应用打不开/被安全软件拦**

未签名 Electron 在部分安全软件环境中可能被拦截或异常退出。需要代码签名，或在该软件中
只对应用目录加受信任应用/排除项；不要把关闭实时防护当作长期方案。

**旧版升级到新版**

旧 per-user 版在 `LocalAppData`，新版按 per-machine 安装到 `Program Files`。先关闭旧应用和便携版；
老版本卸载器会保留用户数据。如果直接替代安装失败，先在“设置 → 应用”中卸载旧版，再跑新 Setup。

### 11.3 Electron 原型的遗留

最初 `app/README.md` 中“待做”清单中，以下已完成：

- 应用图标；
- electron-builder Windows NSIS/便携版；
- 去掉预览页外框（全出血）；
- 单实例；
- 管理员安装器；
- 预览页安全提示/license 字体修复。

仍待完成/规划：

- 代码签名；
- 托盘、开机自启；
- 首次配置页；
- 窗口尺寸/位置记忆；
- preload/IPC 替代本地 HTTP；
- 自动更新。

### 11.4 技术路线对比（来自旧 Electron README）

| 方式 | 体积/依赖 | 适合 |
|---|---|---|
| Electron（当前已打包） | 约 +100MB | 复用 DSH 桌面同栈；托盘/自启/打包成熟 |
| Tauri | 5–15MB | 需要更小体积；需 Rust 工具链；系统 WebView2/WebKitGTK |
| PWA / `msedge --app=http://127.0.0.1:8766` | 0 代码 | 只想要无地址栏窗口，不要托盘/自启；绿色包即这种 |
| Windows WebView2 原生壳 | 小 | Windows-only，需 C#；Node 适配器还要带 Node 或重写 |

---

## 12. 历史验证记录

以下来自旧 README 和分模块验证，供追溯；当前环境/版本可能导致结果不同。

### 12.1 0.4.0：dsh-rescue-guard lab 试点

- 选定 `dsh-rescue-guard@0.9.2`：零依赖、独立 CLI、有面板/预检/修复事务；
- 在 `~/.dsh-lab/profiles/lab` 安装，重启后出现 Rescue Guard 面板；
- 构造两个假插件（命令冲突 `/fault-demo`、构造期读缺失文件），`scan --json` 抓到
  `collisions: 1`、`missingFiles: 1`；
- 修复边界：
  - `missing-file` 只从 `dsh.profile.bundles` 移除，对普通 dependencies 不生效；
  - collision 修复把双方误判为官方包；安全中心对 collision 只读；
  - `repair --json` 有方案时退出码为 1，不是失败；
- 证据：`adapters/evidence/` 下的 `scan-with-fault.txt`、`scan-clean.txt`、
  `lab-rescue-ui.png`、`live-*` 截图、`integrated-state.json` 等；
- 结论：不改第三方代码即可接入；但它的修复边界和误判就是它的行为，安全中心只能只读展示/
  人工判断。

历史 lab 命令（0.4.0 阶段，仅追溯）：

```bash
cp -a dsh-rescue-guard@0.9.2 ~/.dsh-lab/profiles/lab/node_modules/dsh-rescue-guard
# 在 lab 的 cordis.patch.yml 末尾添加 dsh-rescue-guard 的 insert bundle
systemctl --user restart dsh-lab.service

node ~/.dsh-lab/profiles/lab/node_modules/dsh-rescue-guard/bin/dsh-rescue.mjs \
  --home ~/.dsh-lab --profile ~/.dsh-lab/profiles/lab scan --json
node adapters/cli.mjs scan --home ~/.dsh-lab --profile lab
```

### 12.2 0.4.1：多 provider 融合

- 接入 9 个外部 provider CLI + 内置工作区 BOM；
- lab 实测：10 个 provider 全部 ok、25 条 finding（1 bad / 22 warn / 2 info），
  scan 约 0.3 秒；
- 当前本机（0.4.3）实测：10/10 ok、18 条 finding；
- 所有 provider 子进程走临时文件输出，错误带 stderr；
- 安全中心作为独立窗口时，DSH 不需要处于运行状态。

### 12.3 UI 验证

- 旧 Electron 原型在 Linux Xvfb 上用 Electron 45.x 起过窗口，截图
  `app/screenshots/electron-window.png`（1240×800，真实数据）；
- 当前 UI 的 live 模式由 headless Edge 验证；打包后的 UI 文件与 staging 一致，
  服务端已从打包资源验证；
- 当前全出血界面由 headless Edge 在 1600×1100 下验证；截图文件
  `G:\ai\ui-full-bleed.png`；
- 当前发布版验证：打包后的 resources 用 DSH Node 启动，0.4.3、10/10 provider、
  18 findings；安装器 manifest 为 `requireAdministrator`，应用 exe 为 `asInvoker`。

### 12.4 技能扫描

- 真实 skills：bad 0 / warn 0 / info 2；
- 投毒夹具：19 findings（bad 5 / warn 9 / info 5）；
- 广告夹具：11 findings（bad 1 / warn 8 / info 2）；
- 证据：`skills/evidence/scan-local.txt`、`scan-poisoned.txt`、`scan-ad-poisoned.txt`；
- 未接入 UI。

### 12.5 当前本机环境

- Windows 11，DSH 桌面 `0.3.0-rc.2`，profile `desktop`；
- DSH Node/Electron 带签名；本机卡巴斯基做 HTTPS 中间人；
- 该环境下未签名 Electron / 部分新复制 Node 的启动和临时文件写入可能被拦截；
  安装过程需要管理员，之后应用本体可普通权限运行；
- 项目仍未做代码签名，公开分发前应配置。

---

## 13. 版本变更

### 13.1 0.4.1

1. 新增 `scripts/start.ps1` / `stop.ps1`，重写 `start.cmd`：运行时/profile 自动探测、端口避让、
   健康检查、日志、独立窗口、停止命令；
2. 新增 `adapters/lib/runtime.mjs`：DSH 桌面版 Node/Electron/install anchor/profile 探测；
3. 新增 `adapters/lib/cli.mjs`：临时文件式子进程输出 + Electron/Node 运行时选择 + stderr 错误；
4. `adapters/server.mjs`：内置 workspace BOM、`/api/health`、DSH 运行状态、修复后清缓存、端口错误提示；
5. `adapters/providers/*`：锚点/版本修正、错误透传、状态修正；rescue-guard 支持自带 provider；
6. `preview/av/`：live 文案、provider 错误显示、真实 DSH 运行状态；
7. `app/main.js`：默认 profile 在存在 `desktop` 时用 `desktop`；保留可选 Electron 壳。

### 13.2 0.4.2

1. 新增 finding 的 `rule` / `hint`；provider 原样透传，服务端按来源补齐中文建议；
2. 新增 `$DSH_HOME/safety/ignored.json` 与 `POST /api/findings/ignore`、`unignore`；
   忽略按稳定指纹保存，扫描时过滤，恢复后立即回到待处理；
3. UI 风险行加“建议：…”和“忽略”按钮；首页/体检页“已忽略 N 项”弹窗逐条恢复；
4. 修复 provider finding tooltip 回退，不再把 `f.xxx.tip` 键名当提示；
5. 启动器识别同 home/profile 上的旧服务：先停旧进程，再在原端口启动当前版本，避免打开旧界面。

### 13.3 0.4.3

1. `POST /api/dsh/start`：启动 DSH 桌面版（已运行返回 alreadyRunning），新增 `detectDshLauncher()`；
2. 首页盾牌改为按钮：按压 `scale(.92)` + 弹性回弹；label“打开 DSH”；启动中状态与 toast；
3. 盾牌后加同色 halo：旋转 + 呼吸；由真实 DSH 进程状态驱动；每 3 秒轮询 `/api/health`；
4. “一键修复”触发 boost：加速旋转 5 秒后回到运行/暂停对应状态；
5. 启动器和服务器版本号统一从根目录 `VERSION` 读取。

### 13.4 0.4.3 之后的打包/界面变更（版本号仍为 0.4.3）

- 新增根打包工程、electron-builder 配置、应用图标；
- 产出 NSIS 安装器和便携版；
- 安装器改为 **per-machine + 默认 UAC 管理员**；应用本体仍 `asInvoker`；
- 安装器 license 页从默认字体改为 SimSun 9pt；`SECURITY.txt` 保持 UTF-8 BOM，修复中文乱码；
- 打包版主进程优先使用 DSH 自带 Node，打包内 Node 作为兜底；
- `detectDesktop()` 增加 `runtime/*/runtime.json` 判定，避免安全中心自己的 app.asar 被误认成 DSH；
- 界面改为全出血：删除底部状态栏、外层卡片边框/最大宽度/内边距，内容铺满窗口；
- `app.js` 增加 `data-live` 标记；Electron 截图等待逻辑同步；
- 安装/升级后需要管理员；普通启动主程序不需要。

---

## 14. 文件地图与源文档

### 14.1 源目录

本机源目录：

`G:\ai\dsh-safety-center-0.4.3\`

| 路径 | 内容 |
|---|---|
| `VERSION` | 版本号 |
| `start.cmd` / `stop.cmd` | Windows 绿色包启动/停止 |
| `start.sh` | Linux/macOS 启动 |
| `scripts/` | 进程外启动器：运行时探测、profile、端口、健康检查、日志 |
| `adapters/` | 本地服务、provider 适配器和公共库 |
| `preview/av/` | 当前杀软风格 UI（源文件） |
| `preview/` | 旧版 DSH 设置页风格预览（留存） |
| `app/` | 最早的可选 Electron 原型（当前打包工程在 build 目录） |
| `skills/` | 技能投毒扫描原型（独立 CLI） |
| `providers/` | 随包 provider CLI 和依赖 |
| `README.md` | 根 README（历史/子模块汇总） |
| `README-完整版.md` | 本文件 |
| `方案-v0.1.md` / `0.2` / `0.3` | 设计与调研文档 |
| `兼容清单.md` | 生态兼容调研 |

### 14.2 打包工程

`G:\ai\dsh-safety-center-0.4.3-build\`

- 根 `package.json` / `pnpm-workspace.yaml` / `node_modules`；
- `app/main.js`；
- `build/`：图标、`SECURITY.txt`（带 BOM）、`installer.nsh`；
- `preview/av/`：和源目录同步的 UI 副本；
- `adapters/`、`providers/`、`skills/`、`node/`；
- `dist/`：Setup、Portable、win-unpacked。

### 14.3 发布目录

`G:\ai\dsh-safety-center-0.4.3-release\`

包含当前 Setup、Portable、短版 README、SECURITY、THIRD-PARTY-NOTICES、BUILD-INFO、
SHA256SUMS 和本文件副本。

### 14.4 安装后界面位置

- 当前 per-machine 安装器默认路径：`C:\Program Files\DSH-Safety-Center\resources\preview\av\`
- 旧 per-user 安装路径：`%LOCALAPPDATA%\Programs\DSH-Safety-Center\resources\preview\av\`
  （新安装器升级后会被替换）

### 14.5 本文件整合的 README

- `README.md`（根目录）
- `adapters/README.md`
- `app/README.md`
- `preview/README.md`
- `preview/av/README.md`
- `skills/README.md`
- 发布版 `README.md`（与 build 版相同）
- 并参考 `SECURITY.md`、`THIRD-PARTY-NOTICES.md`、`BUILD-INFO.txt` 校正安全/打包信息。

未合并：

- `providers/**/node_modules/**/README.md`（第三方组件，366 个文件）；
- 各 provider 包自身 README/LICENSE；
- DSH 宿主或其他软件文档。

### 14.6 其他参考

- 设计文档：`方案-v0.1.md`、`方案-v0.2.md`、`方案-v0.3.md`
- 兼容性调研：`兼容清单.md`
- 证据目录：`adapters/evidence/`、`skills/evidence/`
- UI 截图：`preview/av/screenshots/`、`app/screenshots/electron-window.png`
- 当前全出血截图：`G:\ai\ui-full-bleed.png`

---

*本文件由 0.4.3 项目的所有自有 README 整合而成；单个 README 仍保留，作为模块说明与历史记录。
任何功能、路径或发布形态变更后，应同时更新本文件与对应的子 README。*
