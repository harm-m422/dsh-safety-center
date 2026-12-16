# DSH 安全中心 0.4.3

独立的 Windows 桌面应用：本地安全体检、启动救援、工作区 BOM 修复和技能投毒扫描。
它运行在自己的 Electron 窗口里，不依赖浏览器；内置 Node 运行时；扫描时需要本机已安装 DSH 桌面版。

> 非官方工具，不是 DeepSeek 官方产品。

## 快速使用

安装后从“开始”菜单或桌面快捷方式启动 **DSH 安全中心**。应用会：

1. 在自己进程外启动本地服务（只监听 `127.0.0.1`，端口占用时自动换端口）；
2. 自动选择本机 DSH 的 `desktop` profile（其次 `web` / `lab`）；
3. 打开应用窗口。

## 安装权限与位置

安装器会请求 UAC 管理员权限，默认按所有用户安装到 `C:\Program Files\DSH-Safety-Center`；
升级和卸载也需要管理员权限。安装完成后，应用本体以当前用户权限运行，扫描和修复的是当前用户的
DSH 配置，不需要每次以管理员身份启动应用。

## 主要功能

- **首页盾牌**：单击「打开 DSH」启动本机 DSH 桌面版；按压缩放回弹，盾牌后有同色旋转呼吸光晕。
  一键修复时加速 5 秒后回到当前运行/停止对应状态。
- **待处理风险**：每条 finding 带「建议」，支持逐条「忽略」/ 恢复。
- **内置工作区 BOM**：先备份、校验 JSON、原子写；非法 JSON 拒绝写入。
- **9 个 provider**：rescue-guard、plugin-health、healthcheck、doctor、diagnose、
  compat-guardian、plugin-ops、fix、git-backup。
- 体检本身只读；写操作必须由界面显式确认。

## 数据与日志

- 启动 / 服务日志：`%LOCALAPPDATA%\dsh-safety-center\app-logs\`
- 忽略的提示：`$DSH_HOME\safety\ignored.json`
- BOM 修复备份：`$DSH_HOME\safety\backups\bom\`
- DSH home 默认 `%USERPROFILE%\.dsh`（可用 `DSH_HOME` 覆盖）

## 安全说明

这是**未签名构建**。Windows SmartScreen 或第三方安全软件在首次运行时可能提示来源未知，这是未签名程序的正常现象。
安装前请核对发布页的 SHA-256，并用你信任的安全软件扫描安装包。**不要为了安装而关闭整个实时防护**；
如被拦截，只对安装包/程序目录添加窄范围的受信任应用或排除项。详见 `SECURITY.md`。

## 许可

第三方 provider、Electron 等组件的许可见 `THIRD-PARTY-NOTICES.md` 与安装目录中的各自 LICENSE 文件。
本应用自身代码目前标记为 `UNLICENSED`；公开发布前请由发布者补充明确的项目许可证。
