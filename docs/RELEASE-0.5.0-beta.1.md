# DSH 安全中心 0.5.0-beta.1（Windows + Linux 测试版）

> 预发布 / 测试版。非 DeepSeek 官方项目；未签名。提供 Windows 与 Linux 安装包；
> Windows 0.4.3 正式版保留为稳定回退。

## 新增

- **Windows 安装包**：`DSH-Safety-Center-Setup-0.5.0-beta.1.exe`（NSIS，per-machine，需要 UAC）
  和 `DSH-Safety-Center-Portable-0.5.0-beta.1.exe`（便携版）。
- **Linux 安装包**：`AppImage`（x86_64）与 `deb`（amd64）。
- **自动更新**（设置 → 自动更新）：
  - 从 GitHub Releases 检查新版本，默认启动时检查（每天最多一次），可开关“接收测试版”与“自动下载更新”；
  - 下载必须通过 `SHA256SUMS.txt` 的 SHA-256 校验，校验失败拒绝安装；
  - Windows：下载 Setup 并启动安装器（NSIS 接管升级，需要 UAC/用户确认，不是静默升级）；
  - Linux AppImage：确认后先自动保存工作（若开启），应用退出时替换自身并重启；
  - 无匹配资产 / 非 AppImage / 开发态会明确报错并提示手动下载。
- **自动保存工作模式**（防护 → 自动保存工作模式）：
  - 定时（默认 10 分钟）保存 `workspace.json`、当前 profile 配置和 `workspace.json` 里的工作区文件；
  - 增量硬链接快照；排除 `node_modules/.git/dist/build` 等；默认保留最近 3 份；
  - 磁盘余量低于默认 300MB 时拒绝保存；新复制字节/文件数有上限并标记 partial；
  - 手动“立即保存”在关闭自动保存时也可用；设置写入 `$DSH_HOME/safety/config.json`。
- 修复 Linux 打包时 electron-builder 误把 `app/` 当项目根导致的 `app.asar` 损坏问题：
  `build.directories.app` 固定为 `.`。
- Windows 发布包内置 Node.js 运行时兜底；安装器仍为未签名构建。

## 安装

Windows：

1. 下载 `DSH-Safety-Center-Setup-0.5.0-beta.1.exe`，先用发布页的 `SHA256SUMS.txt` 核对 SHA-256；
2. 安装器会请求 UAC 管理员权限，默认按所有用户安装到 `C:\Program Files\DSH-Safety-Center`；
3. 应用本体以当前用户权限（`asInvoker`）运行；便携版不写安装目录。

```powershell
Get-FileHash -Algorithm SHA256 .\DSH-Safety-Center-Setup-0.5.0-beta.1.exe
```

Linux：

```bash
chmod +x DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage
./DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.5.0-beta.1-amd64.deb
sudo apt install -f   # 如缺依赖
```

Windows 0.4.3 正式版：仍从 [v0.4.3 发布页](https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.4.3) 下载。

## 校验

用发布附件 `SHA256SUMS.txt` 核对（Linux `sha256sum -c SHA256SUMS.txt`；Windows 用
`Get-FileHash`/`certutil` 或 `SHA256SUMS.txt` 手动比对）。本构建未签名，不提供
Authenticode / GPG 签名。

## 验证

- Windows 构建在 Windows 11 x64 上打包；从打包后的 resources 启动本地服务验证
  `0.5.0-beta.1`，10/10 provider 为 `ok`。
- 自动化环境没有点击 UAC/安装器页面；实际安装和 Windows 自动更新交互需要用户在桌面上确认。

## 已知限制

- 未签名；自动更新只做 SHA-256 校验，不做包签名校验；
- Windows 自动更新通过 Setup 升级，会弹 UAC，必须由用户确认；不是静默后台升级；
- deb 不能自替换，需手动下载新包；
- 自动保存不包含会话日志，暂无“一键还原”UI（可从快照目录手动取回）；
- Linux 构建在 Ubuntu（Xvfb）环境验证，未在多种发行版逐一测试；
- 自动更新接口使用 GitHub 匿名 API（每小时 60 次）；请求失败时会显示错误并保留手动下载入口。

## 数据位置

Windows：

- 设置：`%USERPROFILE%\.dsh\safety\config.json`
- 自动保存快照：`%USERPROFILE%\.dsh\safety\autosave\`
- 更新缓存：`%USERPROFILE%\.dsh\safety\updates\`
- 应用日志：`%LOCALAPPDATA%\dsh-safety-center\app-logs\`
- Electron 用户数据：`%APPDATA%\dsh-safety-center`

Linux：

- 设置：`$DSH_HOME/safety/config.json`
- 自动保存快照：`$DSH_HOME/safety/autosave/`
- 更新缓存：`$DSH_HOME/safety/updates/`
- 应用日志：`~/.dsh/safety/center/app-logs/`（或 `SAFETY_DATA_DIR` 指定）
- DSH home 默认 `~/.dsh`（`DSH_HOME` 覆盖）
