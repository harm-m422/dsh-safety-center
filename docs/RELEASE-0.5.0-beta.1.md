# DSH 安全中心 0.5.0-beta.1（Linux 测试版）

> 预发布 / 测试版。非 DeepSeek 官方项目；未签名。Windows 正式版 0.4.3 保持不变。

## 新增

- **Linux 安装包**：`AppImage`（x86_64）与 `deb`（amd64）。
- **自动更新**（设置 → 自动更新）：
  - 从 GitHub Releases 检查新版本，默认启动时检查（每天最多一次），可开关“接收测试版”与“自动下载更新”；
  - 下载必须通过 `SHA256SUMS.txt` 的 SHA-256 校验，校验失败拒绝安装；
  - Linux AppImage：确认后先自动保存工作（若开启），应用退出时替换自身并重启；
  - Windows：下载 Setup 并交给安装器（本测试包不含 Windows 资产，Windows 用户别开“接收测试版”）；
  - 无匹配资产 / 非 AppImage / 开发态会明确报错并提示手动下载。
- **自动保存工作模式**（防护 → 自动保存工作模式）：
  - 定时（默认 10 分钟）保存 `workspace.json`、当前 profile 配置和 `workspace.json` 里的工作区文件；
  - 增量硬链接快照；排除 `node_modules/.git/dist/build` 等；默认保留最近 3 份；
  - 磁盘余量低于默认 300MB 时拒绝保存；新复制字节/文件数有上限并标记 partial；
  - 手动“立即保存”在关闭自动保存时也可用；设置写入 `$DSH_HOME/safety/config.json`。
- 修复 Linux 打包时 electron-builder 误把 `app/` 当项目根导致的 `app.asar` 损坏问题：
  `build.directories.app` 固定为 `.`。

## 安装

```bash
chmod +x DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage
./DSH-Safety-Center-0.5.0-beta.1-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.5.0-beta.1-amd64.deb
sudo apt install -f   # 如缺依赖
```

Windows 0.4.3 稳定版：仍从 [v0.4.3 发布页](https://github.com/harm-m422/dsh-safety-center/releases/tag/v0.4.3) 下载。

## 校验

用发布附件 `SHA256SUMS.txt` 核对（`sha256sum -c SHA256SUMS.txt`）。本构建未签名，不提供 Authenticode / GPG 签名。

## 已知限制

- 未签名；自动更新只做 SHA-256 校验，不做包签名校验；
- deb 不能自替换，需手动下载新包；
- 自动保存不包含会话日志，暂无“一键还原”UI（可从快照目录手动取回）；
- 不包含 Windows 新构建；Linux 构建在 Ubuntu（Xvfb）环境验证，未在多种发行版逐一测试；
- 自动更新接口使用 GitHub 匿名 API（每小时 60 次）；请求失败时会显示错误并保留手动下载入口。

## 数据位置（Linux）

- 设置：`$DSH_HOME/safety/config.json`
- 自动保存快照：`$DSH_HOME/safety/autosave/`
- 更新缓存：`$DSH_HOME/safety/updates/`
- 应用日志：`~/.dsh/safety/center/app-logs/`（或 `SAFETY_DATA_DIR` 指定）
- DSH home 默认 `~/.dsh`（`DSH_HOME` 覆盖）
