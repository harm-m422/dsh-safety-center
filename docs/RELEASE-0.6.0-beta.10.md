# DSH 安全中心 0.6.0-beta.10（Windows 安装版展示 0.6.0.1-beta · 按钮 tooltip 清零）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。Windows 与 Linux 测试包均已提供。
> 基于 0.6.0-beta.9；本版相对 beta.9 只做按钮 tooltip 清理。Windows 0.6.0-beta.10 是 0.6 系列首个 Windows 测试包，包含自 0.5.0-beta.1 以来的用户插件 SDK/市场、双界面、Liquid Glass、首页主按钮自适应、零状态文案等改动。
> Windows 安装包文件名为 `DSH-Safety-Center-Setup-0.6.0.1-beta.exe`（展示版本 0.6.0.1-beta）；应用内部版本、自动更新与 Linux 包仍为 `0.6.0-beta.10`。Windows 只提供安装版，不再构建 Portable。

## 官网直链（无梯子 / GitHub 慢）

- 介绍与下载页：<https://hongmomo.us.ci/dsh-safety-center-intro.html>
- Windows：<https://hongmomo.us.ci/downloads/DSH-Safety-Center-Setup-0.6.0.1-beta.exe>
- Linux AppImage：<https://hongmomo.us.ci/downloads/DSH-Safety-Center-0.6.0-beta.10-x86_64.AppImage>
- Linux deb：<https://hongmomo.us.ci/downloads/DSH-Safety-Center-0.6.0-beta.10-amd64.deb>
- SHA：<https://hongmomo.us.ci/downloads/SHA256SUMS.txt>

官网直链支持 HTTP Range / 断点续传；下载慢时可以用 IDM、NDM、aria2 等多线程下载器。仍请核对 SHA-256。

## 变更

- 新版 UI：
  - 12 个 `<button data-tip>` 全部去掉：忽略按钮、自动保存 2 个开关、更新 3 个开关、插件开关/卸载/安装/重新加载/复制目录/刷新市场；
  - 动态 tooltip 去掉：`#dsh-pill`（打开 DSH 按钮）与 `#btn-manual`（技术手册按钮）；
  - 设置 → 界面版本 行（包含分段按钮）上的 `title` 也去掉；
  - 开关现在只有 `aria-label`（无障碍），没有悬停描述。
- 经典版 UI：
  - 3 个静态按钮 tooltip（忽略按钮、防护开关、自动更新开关）去掉；
  - 动态 tooltip 去掉：主题/语言图标按钮、右上/侧栏 DSH 状态 pill。
- 保留的非按钮 tooltip：
  - `?` 章节帮助入口；
  - 风险/插件/市场行上的 metadata（描述、来源、错误、作者等）；
  - 状态 badge（如“包含明文凭据”）。
  - 技术手册仍承载防护开关等详细说明。
- 验证：
  - 新版 `preview/apple/app.js` 与经典 `preview/av/app.js`：`<button ... data-tip>` 计数 0；无 `dataset.tip` 动态赋值；无 button `title`；打包资源内同样计数 0。
  - 新版 mock 冒烟 58/58（防护页 8 个开关 tooltip 数为 0）；
  - 单元测试 42/42（Linux 记录）。
- Windows 构建：Setup 展示文件名 `DSH-Safety-Center-Setup-0.6.0.1-beta.exe`，内部版本仍为 `0.6.0-beta.10`；安装目录包含 `PLUGIN-SDK.md`。打包资源启动本地服务回报 `0.6.0-beta.10`，10/10 provider 为 `ok`，默认界面为新版（`uiVersion=apple`）。

## 安装

Windows：

1. 下载 `DSH-Safety-Center-Setup-0.6.0.1-beta.exe`，先用发布页的 `SHA256SUMS.txt` 核对 SHA-256；
2. SmartScreen 提示时确认来源和哈希，再走“更多信息 → 仍要运行”；
3. 安装器会请求 UAC 管理员权限，默认按所有用户安装到 `C:\Program Files\DSH-Safety-Center`；
4. 应用本体以当前用户权限（`asInvoker`）运行；安装目录内提供 `PLUGIN-SDK.md`，说明如何编写用户插件。

```powershell
Get-FileHash -Algorithm SHA256 .\DSH-Safety-Center-Setup-0.6.0.1-beta.exe
```

Linux：

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.10-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.10-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.10-amd64.deb
sudo apt install -f   # 如缺依赖
```

Windows 旧测试版 `v0.5.0-beta.1` 仍保留在 Releases；`v0.4.3` 已下架。

## 说明

- 防护开关等仍是原型；开关过渡动画（300ms hold）保留。
- 未签名；不提供 Authenticode / GPG 签名；Windows 安装器/自动更新需要 UAC 确认。
- 应用自身代码许可仍为 `UNLICENSED`。
