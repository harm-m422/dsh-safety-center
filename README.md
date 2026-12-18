# DSH 安全中心

独立于 DSH 进程的本地安全体检、启动救援与恢复工具：**WebUI + 本地适配器服务 + Electron 独立窗口**。

> 非官方工具，不是 DeepSeek 官方产品。
>
> 当前 **0.5.0-beta.1 测试版** 同时提供 Windows 与 Linux 安装包，新增 **自动更新**、**自动保存工作模式**。
> 仍为未签名构建。Windows 0.4.3 正式版保留在 [v0.4.3 发布页](https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.4.3)，作为稳定回退。

![DSH 安全中心界面](docs/images/home-full-bleed.png)

## 它能做什么

- 聚合 **9 个外部 provider CLI + 1 个内置体检**，扫描本机 DSH 的插件、profile、兼容性、备份等；
- 内置 **workspace BOM** 检测与安全修复：先备份、JSON 校验、原子写；
- 接入 `dsh-rescue-guard` 的 repair plan/apply；
- 给每条 finding 提供中文处理建议；支持逐条忽略/恢复；
- **自动更新**：从 GitHub Releases 检查新版本，校验 SHA-256；Windows 下载 Setup 并交给安装器，Linux AppImage 可在退出时自动替换并重启；
- **自动保存工作模式**：定时把工作区文件 + 工作区/profile 配置存成增量硬链接快照，防止 DSH 更新/清理安装目录丢工作；
- 首页盾牌可启动本机 DSH 桌面版；独立 Electron 窗口，DSH 没启动也能打开；全出血布局；
- 本地服务只监听 `127.0.0.1`，写接口需要回环 Host、同源和 `confirm=1`。

**当前真实接入的操作**：内置 BOM 修复、rescue-guard repair、忽略/恢复、启动本机 DSH、自动更新下载/安装、自动保存快照。
防护页其余开关仍是原型。技能投毒扫描目前是独立 CLI 原型，尚未接入界面。

## 下载

当前 `v0.5.0-beta.1`（Windows + Linux 测试版，预发布）：

**[https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.5.0-beta.1](https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.5.0-beta.1)**

Windows：

| 文件 | 说明 |
|---|---|
| `DSH-Safety-Center-Setup-0.5.0-beta.1.exe` | NSIS 安装版；按所有用户安装到 `C:\Program Files\DSH-Safety-Center`，需要 UAC 管理员权限 |
| `DSH-Safety-Center-Portable-0.5.0-beta.1.exe` | 便携版；不写安装目录，不要求管理员 |

Linux：

| 文件 | 说明 |
|---|---|
| `DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage` | AppImage；`chmod +x` 后直接运行；可自动更新 |
| `DSH-Safety-Center-0.5.0-beta.1-amd64.deb` | Debian/Ubuntu 安装包；`sudo dpkg -i …`（缺依赖时 `sudo apt install -f`） |

发布附件还包含 `SHA256SUMS.txt`、`README.md`、`SECURITY.md`、`THIRD-PARTY-NOTICES.md`、`BUILD-INFO.txt` 和 `RELEASE-NOTES.md`。

Windows 0.4.3 正式版仍可从 [v0.4.3 发布页](https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.4.3) 下载；0.4.3 没有自动更新和自动保存工作模式。

安装前请用发布页的 `SHA256SUMS.txt` 核对哈希。**这是未签名构建**：

- Windows SmartScreen 会提示“Windows 已保护你的电脑”，确认来源后走“更多信息 → 仍要运行”；
- Linux 上直接运行 AppImage / 安装 deb 即可，但缺少代码签名，部分安全软件可能告警；
- 安装、升级、卸载 Windows 版需要管理员权限；应用本体以当前用户权限运行；
- 被拦截时只对安装包/程序目录添加窄范围受信任应用或排除项，**不要长期关闭整个实时防护**。

## Windows 安装

1. 下载 `DSH-Safety-Center-Setup-0.5.0-beta.1.exe`，先用发布页的 `SHA256SUMS.txt` 核对 SHA-256；
2. SmartScreen 提示“Windows 已保护你的电脑”时，确认来源和哈希后走“更多信息 → 仍要运行”；
3. 安装器会请求 UAC 管理员权限，默认按所有用户安装到 `C:\Program Files\DSH-Safety-Center`；
4. 应用本体以当前用户权限（`asInvoker`）运行，安装、升级、卸载才需要管理员权限；
5. 不想安装时可直接运行 `DSH-Safety-Center-Portable-0.5.0-beta.1.exe`。

Windows 上自动更新（设置 → 自动更新）会下载并校验 Setup，然后启动安装器；之后由 NSIS 接管升级，UAC/安装目录选择仍需要你确认。

## 运行要求

- Windows x64 或 Linux x64（0.5.0-beta.1 测试版）；
- 真实扫描需要本机已安装 DSH（Windows 桌面版 / 本仓库验证的 Linux CLI/桌面环境）；
- Windows 发布版自带 `node.exe` 兜底；Linux 使用 Electron 自带的 Node 模式（也可设 `DSH_SAFETY_SERVER_NODE`）；
- 自动更新与 Windows 版一样需要能访问 GitHub（或通过 `SAFETY_UPDATE_FEED` 指到镜像/测试 feed，仅测试用）。

## Linux 安装

```bash
# AppImage（推荐测试）
chmod +x DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage
./DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage

# deb
sudo dpkg -i DSH-Safety-Center-0.5.0-beta.1-amd64.deb
# 如缺依赖：
sudo apt install -f
```

AppImage 的自动更新：应用会检查 GitHub Releases 最新版本（含预发布与否由设置决定），下载后校验
`SHA256SUMS.txt` 的 SHA-256；确认安装后，退出时由辅助脚本替换当前 AppImage 并重启。
deb 包不能自替换——有更新时请从发布页手动下载新 deb。

## 自动更新

- 检查来源：`https://api.github.com/repos/harm-m422/dsh-safety-center/releases`（可用环境变量 `SAFETY_UPDATE_FEED` 覆盖，测试用）；
- 默认开启“自动检查更新”（启动时检查，本地记录上次检查时间；每天最多一次）；可在 **设置 → 自动更新** 手动检查；
- “接收测试版”开关：默认关闭；当前版本本身是预发布版时也会考虑预发布；
- “自动下载更新”开关：默认关闭；开启后发现更新会自动下载并校验，仍需手动确认安装；
- 下载必须有 `SHA256SUMS.txt` 且 SHA-256 匹配，否则拒绝安装；没有对应平台安装包的 release 会被跳过；
- Linux AppImage：下载 → 确认安装 → 自动保存工作（若开启）→ 等待应用退出后替换并重启；
- Windows：下载 Setup 后启动安装器（NSIS 会接管升级，可能弹 UAC）；不是静默升级；
- 不能自动安装时（开发态/非 AppImage/无匹配资产）会返回明确错误，并保留发布页地址供手动下载；
- 未签名，更新包同样未签名；自动更新不做签名校验，只做 SHA-256 与 HTTPS。

## 自动保存工作模式

位置：**防护 → 自动保存工作模式**（默认关闭；手动“立即保存”始终可用）。

- 内容：`workspace.json` + 当前 profile 的 `package.json` / `cordis.patch.yml` / `cordis.yml`，
  以及 `workspace.json` 里的工作区目录文件（可关闭“包含工作区文件”，只保存配置）；
- 方式：增量硬链接快照（未改动文件复用上一份快照的硬链接，改动/新增文件才复制）；
- 排除：`node_modules/.git/.hg/.svn/dist/build/out/coverage/target/.venv/venv/__pycache__/.cache/.next/.vite/.turbo/.pnpm-store`；
  跳过符号链接、超大文件（默认 >25MB）；
- 上限：单次新复制字节默认 256MB、单次文件数默认 20000（超出标 partial 并停止）；
- 磁盘保护：目标磁盘剩余空间低于默认 300MB 时**拒绝**本次保存（不会写满磁盘）；
- 保留：默认最近 3 份；超出自动清理旧快照；关闭自动保存时不会后台定时保存；
- 快照目录：`$DSH_HOME/safety/autosave/<时间戳>/`（`meta.json`、`config/`、`workspaces/`）；
- 已知边界：不保存会话日志；不加密；未做“一键还原”UI（可在快照目录手动取回文件）；工作区根为符号链接时会跟随根，内部符号链接跳过。

## 从源码运行

```bash
# 1. 安装 provider 依赖（Linux 用 bash；Windows 用 providers\install.cmd）
bash providers/install.sh

# 2. 安装 Electron 打包依赖
pnpm install        # 或 npm install

# 3. 开发启动
pnpm start          # electron .

# 4. Linux 构建（AppImage + deb）
bash scripts/build-linux.sh
# 或 npm run dist:linux
# 只构建解包目录：bash scripts/build-linux.sh --linux dir --x64

# 5. Windows 构建（在 Windows 上）
npm run dist        # electron-builder --win --x64
```

说明：仓库不提交 `node_modules`、`dist`、`node.exe`、`node/` 下的运行时和安装包；Linux 构建使用 Electron 内置 Node；
Windows 发布构建应放置 `node/node.exe` 作为兜底（当前发布包已内置）；`providers/*/node_modules` 需先安装或由发布包内置。

## 数据与日志

| 内容 | 路径 |
|---|---|
| DSH home | `~/.dsh`（Windows `%USERPROFILE%\.dsh`；可用 `DSH_HOME` 覆盖） |
| 忽略列表 | `$DSH_HOME/safety/ignored.json` |
| BOM 修复备份 | `$DSH_HOME/safety/backups/bom/` |
| 自动保存快照 | `$DSH_HOME/safety/autosave/` |
| 更新缓存/下载 | `$DSH_HOME/safety/updates/`（`check.json`、`downloaded.json`、`<version>/`） |
| 设置 | `$DSH_HOME/safety/config.json` |
| 打包版日志 | Windows：`%LOCALAPPDATA%\dsh-safety-center\app-logs\`；Linux：`~/.dsh/safety/center/app-logs/` |
| Electron 用户数据 | Windows `%APPDATA%\dsh-safety-center`；Linux `~/.config/dsh-safety-center` |

- 本地服务默认：绿色包/手动启动 8766；Electron 打包版优先 8787，占用时自动换端口；
- 所有写入前会备份或弹窗确认，写后复验；
- 安全中心自身不会上传体检结果，也不会自动安装插件；自动更新只从配置的 GitHub release feed 下载；
- 第三方 provider 自己的网络/写行为以其文档为准。

## 已知限制

- 未签名，SmartScreen/杀毒软拦截，无法保证“无警告”；
- 防护页大部分开关为原型/展示状态，不写真实 DSH 策略（自动保存工作模式是真实功能）；
- 恢复中心中未接入的按钮仍是原型；
- 技能投毒扫描尚未接入 UI/服务，只能独立 CLI 运行；
- 仅 BOM、rescue-guard repair、忽略/恢复、自动更新、自动保存工作为真实写路径；其他 provider 只读；
- 没有登录/多用户、托盘/开机自启、首次配置页、窗口位置记忆、preload/IPC；
- 自动更新：只有 Linux AppImage 能自替换；deb 只能手动下载；Windows 通过 Setup 升级并需要用户确认 UAC；开发态/非 AppImage 会退回手动；
- 自动保存：只保存工作区文件与配置，不含会话日志；无还原 UI；
- 应用自身代码当前为 `UNLICENSED`（见下）。

## 安全说明

- 本地服务只监听 `127.0.0.1`，写接口带回环/同源/`confirm=1` 校验；
- 自动更新只接受 HTTPS（可配置 feed 的环境变量；正式路径为 GitHub API），且下载必须通过 SHA-256SUMS 校验；
- 自动保存写操作只落在 `$DSH_HOME/safety/autosave`，不修改工作区文件；有磁盘余量保护；
- 安装包未签名；详情、安装前核对流程、窄范围信任和日志/数据路径见 `SECURITY.md`；
- 如果报告安全问题或误报，请在本仓库开 Issue，请不要在 issue 里贴凭据或完整私有日志。

详细的完整说明、provider 表与历史验证记录见 `README-完整版.md` 与 `docs/`。

## 许可证

**本应用自身代码为 `UNLICENSED`（保留所有权利），不是开源许可证。** 当前公开仓库用于展示和发布，
未授予修改、再分发等开源许可；如果你需要使用/贡献代码，请先让维护者补充明确许可证。

第三方 provider、Electron、Node.js 等组件遵循各自的许可证，详见
`THIRD-PARTY-NOTICES.md` 和发布包中的 LICENSE 文件。

---

非 DeepSeek 官方项目。`DeepSeek`、`DSH` 等名称归其各自权利人所有。
