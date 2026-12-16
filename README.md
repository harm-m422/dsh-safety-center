# DSH 安全中心

独立于 DSH 进程的本地安全体检、启动救援与恢复工具：**WebUI + 本地适配器服务 + Electron 独立窗口**。

> 非官方工具，不是 DeepSeek 官方产品。
>
> 当前版本 **0.4.3** 仍是预览/原型阶段：未签名，没有自动更新；只有部分写操作接入真实路径。

![DSH 安全中心界面](docs/images/home-full-bleed.png)

## 它能做什么

- 聚合 **9 个外部 provider CLI + 1 个内置体检**，扫描本机 DSH 的插件、profile、兼容性、备份等；
- 内置 **workspace BOM** 检测与安全修复：先备份、JSON 校验、原子写；
- 接入 `dsh-rescue-guard` 的 repair plan/apply；
- 给每条 finding 提供中文处理建议；支持逐条忽略/恢复；
- 首页盾牌可启动本机 DSH 桌面版，带按压缩放、弹性回弹和旋转呼吸光晕；
- 独立 Electron 窗口，DSH 没启动也能打开；界面当前为全出血布局，无底部状态栏；
- 本地服务只监听 `127.0.0.1`，写接口需要回环 Host、同源和 `confirm=1`。

**当前真实写路径**只有：内置 BOM 修复、rescue-guard repair、忽略/恢复；另外还接入了启动本机 DSH 桌面版的按钮动作。
防护页开关等未接入的控件仍属原型。技能投毒扫描目前是独立 CLI 原型，尚未接入界面。

## 下载

发布页：

**[https://github.com/harm-m422/dsh-safety-center/releases/latest](https://github.com/harm-m422/dsh-safety-center/releases/latest)**

当前 `v0.4.3` 提供：

| 文件 | 说明 |
|---|---|
| `DSH-Safety-Center-Setup-0.4.3.exe` | NSIS 安装版；默认请求 UAC 管理员权限，按所有用户安装到 `C:\Program Files\DSH-Safety-Center` |
| `DSH-Safety-Center-Portable-0.4.3.exe` | 便携版；不写安装目录，不要求管理员 |
| `SHA256SUMS.txt` | 发布文件校验和 |
| `README.md` / `SECURITY.md` / `THIRD-PARTY-NOTICES.md` / `BUILD-INFO.txt` | 说明与安全提示 |

更完整的说明见仓库内的 [README-完整版.md](README-完整版.md)。

安装前请用发布页的 `SHA256SUMS.txt` 核对哈希。**这是未签名构建**：

- SmartScreen 会提示“Windows 已保护你的电脑”，确认来源后走“更多信息 → 仍要运行”；
- 安装、升级、卸载需要管理员权限（安装器 manifest 为 `requireAdministrator`）；
- 应用本体是 `asInvoker`，正常启动不需要每次以管理员身份运行；
- 未签名的 Electron 程序可能被部分第三方安全软件拦截/隔离；要长期分发，需要代码签名；
- 被拦截时只对安装包/程序目录添加窄范围受信任应用或排除项，**不要长期关闭整个实时防护**。

旧版是从 `%LOCALAPPDATA%\Programs\DSH-Safety-Center` 的 per-user 安装；当前安装器会切换到
per-machine 的 `Program Files`。升级前先关闭旧的 DSH 安全中心窗口和便携版实例。

## 运行要求

- Windows x64；
- 真实扫描需要本机已安装 **DSH 桌面版**（当前验证环境为 DSH `0.3.0-rc.2`、`desktop` profile）；
- 发布版自带 Node.js 运行时兜底；绿色包/源码运行需要 DSH 自带 Node，或系统 Node 20+；
- 本机有卡巴斯基 HTTPS 中间人时，需配置 `NODE_EXTRA_CA_CERTS`；绿色包启动器会尝试自动读取
  `%USERPROFILE%\.dsh\kaspersky-ca.pem`。

## 从源码运行

仓库同时包含：

- 绿色包启动器：`start.cmd` / `stop.cmd` / `scripts/`；
- Electron 打包工程：根目录 `package.json`、`app/main.js`、`build/`；
- UI 源文件：`preview/av/`（当前界面）、`preview/`（旧版静态预览）；
- provider 适配器与随包 provider 清单：`providers/`；
- 技能扫描原型：`skills/`；
- 说明文档：`README-完整版.md`、`SECURITY.md`、`docs/`。

```powershell
# 1. 安装 provider（需要 npm）
providers\install.cmd
# 或 Git Bash / Linux: bash providers/install.sh

# 2. 安装 Electron 打包依赖
pnpm install

# 3. 开发启动
pnpm start

# 4. 打包 Windows x64
pnpm exec electron-builder --win --x64
```

说明：

- 仓库不提交 `node_modules`、`dist`、`node.exe` 和安装包；
- `providers/*/node_modules` 需要先运行上面的安装脚本；发布版安装包已内置这些依赖；
- 仓库不包含 `node/node.exe`。若要像发布版一样内置 Node 兜底，把一个 Windows x64 的
  `node.exe` 放进 `node/`（同时保留 `node/LICENSE`）；否则程序会优先用 DSH 自带 Node，
  再回退到 Electron 的 Node 模式；
- 打包工程使用 Electron `45.7.0` 和 electron-builder `26.18.0`；
- 不要提交 `node_modules`、`dist`、`node.exe`、`.npmrc` 或安装包；
- 更完整的架构、provider 列表、验证记录和打包说明见 [README-完整版.md](README-完整版.md)。

> `README-完整版.md` 是整理时的完整说明，其中部分 `G:\` 路径是作者本机的开发记录；本仓库已把绿色包源码
> 和 Electron 打包工程合并到根目录。发布文件见 GitHub Releases。

## 数据与日志

| 内容 | 路径 |
|---|---|
| DSH home | `%USERPROFILE%\.dsh`（可用 `DSH_HOME` 覆盖） |
| 忽略列表 | `$DSH_HOME\safety\ignored.json` |
| BOM 修复备份 | `$DSH_HOME\safety\backups\bom\` |
| 打包版日志 | `%LOCALAPPDATA%\dsh-safety-center\app-logs\` |
| 绿色包日志 | `%LOCALAPPDATA%\dsh-safety-center\logs\` |
| Electron 用户数据 | `%APPDATA%\dsh-safety-center` |

- 本地服务默认：绿色包/手动启动 8766；Electron 打包版优先 8787，占用时自动换端口；
- 所有写入前会备份或弹窗确认，写后复验；
- 安全中心自身不会上传体检结果，也不会自动安装插件；第三方 provider 的行为见其包文档。

## 已知限制

- 未签名，SmartScreen/杀毒软拦截，无法保证“无警告”；
- 防护页开关为原型/展示状态，不写真实 DSH 策略；
- 恢复中心中未接入的按钮仍是原型；
- 技能投毒扫描尚未接入 UI/服务，只能独立 CLI 运行；
- 仅接入了 BOM 和 rescue-guard repair 的自动修复；其他 provider 只读；
- 没有登录/多用户、托盘/开机自启、第一启动配置页、窗口位置记忆、preload/IPC、自动更新；
- 应用自身代码当前为 `UNLICENSED`。

## 安全说明

- 本地服务只监听 `127.0.0.1`，写接口带回环/同源/`confirm=1` 校验；
- 安装包未签名；详情、安装前核对流程、窄范围信任和日志/数据路径见 [SECURITY.md](SECURITY.md)；
- 如果报告安全问题或误报，请在本仓库开 Issue，请不要在 issue 里贴凭据或完整私有日志。

详细的逐项说明、架构、provider 表、lab 验证记录、打包与安装器修复记录见
[README-完整版.md](README-完整版.md) 和 [docs/](docs/)。

## 许可证

**本应用自身代码为 `UNLICENSED`（保留所有权利），不是开源许可证。** 当前公开仓库用于展示和发布，
未授予修改、再分发等开源许可；如果你需要使用/贡献代码，请先让维护者补充明确许可证。

第三方 provider、Electron、Node.js 等组件遵循各自的许可证，详见
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) 和发布包中的 LICENSE 文件。

---

非 DeepSeek 官方项目。`DeepSeek`、`DSH` 等名称归其各自权利人所有。
