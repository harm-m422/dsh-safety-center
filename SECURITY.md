# 安全说明 / Security

## 未签名构建

本安装包 / 便携程序是**未签名（unsigned）**构建。没有可信代码签名，就无法让 Windows SmartScreen
或所有第三方安全软件自动放行；首次运行出现提示是预期现象。

## 管理员权限

安装、升级和卸载会通过 UAC 请求管理员权限，用于写入或替换所有用户的程序文件；这不代表应用本体
要以管理员身份运行。应用启动后仍使用当前用户权限，日志和忽略列表写入当前用户目录。
UAC 可能显示“未知发布者”，因为安装包没有代码签名。

## 安装前

1. 从可信发布页复制该文件的 SHA-256，与发布页公布的 `SHA256SUMS.txt` 核对。
2. 用你信任的安全软件扫描安装包：
   - 资源管理器中右键安装包 → 使用安全软件扫描；
   - 或使用 Windows 安全中心的自定义扫描。
3. 只有在来源和校验都确认后才运行。

Windows 校验示例：

```powershell
Get-FileHash -Algorithm SHA256 .\DSH-Safety-Center-Setup-0.6.0-beta.10.exe
certutil -hashfile .\DSH-Safety-Center-Setup-0.6.0-beta.10.exe SHA256
```

## 被安全软件拦截时

- **不要关闭整个实时防护**。
- 只对这一个安装包、安装目录或 `DSH-Safety-Center.exe` 添加“受信任应用”或“排除项”。
- 安装完成后恢复防护；不再使用时可移除排除项。
- 如确认是误报，可以把样本提交给安全厂商；厂商是否受理、何时加入白名单无法保证。
- SmartScreen 首次需要点“更多信息 → 仍要运行”；关闭第三方安全软件并不能消除 SmartScreen。

## 这个程序会做什么

- 只启动一个本地服务，监听 `127.0.0.1` 回环端口；
- 读取本机 DSH 的 home/profile 做体检（provider 调用均为只读命令）；
- 只有你在界面中显式确认后，才执行工作区 BOM 修复或 rescue-guard repair；
- 仅当你单击首页盾牌时，才启动本机已安装的 DSH 桌面版；
- 在 `%LOCALAPPDATA%\dsh-safety-center\app-logs\` 和 `$DSH_HOME\safety\` 写入日志 / 忽略列表 / BOM 备份；
- 自动更新只从 GitHub Releases 下载并校验 `SHA256SUMS.txt`；Windows 上会启动 Setup 并请求 UAC，不做静默安装；
- 自动保存工作模式只写 `$DSH_HOME\safety\autosave\` 下的快照，不修改工作区文件，磁盘余量不足时会跳过；
- 安全中心自身不会上传体检结果，也不会自动下载或安装 DSH 插件。自动更新只更新安全中心自身，第三方 provider 自己的行为以其文档为准。

## 分发给公众时

长期方案仍是为安装包和主程序配置可信代码签名（Authenticode / SmartScreen 声誉）。
在签名之前，请保留 `SHA256SUMS.txt`、本说明和安装器中的安全提示页，让用户能自行验证和决定是否信任。

---

## 0.6.0-beta.10 测试版（Windows / Linux）

- Windows Setup 是**未签名**构建，安装/升级/卸载需要 UAC 管理员权限；应用本体以当前用户权限运行。
- Windows 自动更新：从 GitHub Releases 下载 Setup，核对发布附件 `SHA256SUMS.txt` 的 SHA-256 后启动安装器；
  不校验 Authenticode，不做静默安装，UAC 和安装目录仍由用户确认。
- Linux AppImage / deb 同样是**未签名**构建；不提供签名校验。
- AppImage 可直接运行；deb 通过 `sudo dpkg -i` 安装。安装/卸载 deb 需要 root（由你主动执行）。
- 自动更新：只从 GitHub Releases 下载 AppImage 并校验发布附件 `SHA256SUMS.txt` 的 SHA-256；
  不校验签名。没有对应校验和时会拒绝下载。`deb` 不自动替换，需要手动从发布页更新。
- 自动保存工作模式：只写 `$DSH_HOME/safety/autosave/`；不修改工作区文件；磁盘余量低于下限会跳过。
- 数据位置见 README「数据与日志」。

---

## 用户插件与插件市场（0.6.0-beta.10 测试版）

- 用户插件放在 `$DSH_HOME/safety/plugins/<id>/`，只读扫描；JS 插件在安全中心服务进程内执行任意代码，
  CLI 插件运行外部命令（`execFile`，无 shell）。**只安装你信任的插件**；插件等价于本机代码执行权限。
- 安装/卸载/启停均需界面确认（`confirm=1`）；卸载只移到 `$DSH_HOME/safety/plugins-trash/`。
- 远程市场条目必须提供 `sha256` 并匹配，且只允许 `https` 下载（本机测试允许 `http://127.0.0.1`）；
  随包市场条目来自应用资源目录。没有签名校验，也没有自动安装。
- 插件产出只作为体检发现展示（`source` = 插件 id），不会自动执行修复；未知/无效插件不会进入扫描列表。
