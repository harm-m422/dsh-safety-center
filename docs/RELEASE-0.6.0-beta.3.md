# DSH 安全中心 0.6.0-beta.3（新版 UI 大图背景修复 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.2（双界面切换 + 新版 UI + 用户插件/市场）。

## 修复

**新版 UI 使用较大的自定义背景图片时，在 Electron / Chromium 里不显示（网页版正常）。**

- 根因：Chromium 的 CSS 自定义属性有约 2M 字符的值上限。`applyBg()` 原先把
  `url("data:image/png;base64,…")` 通过 `style.setProperty('--wall-image', …)` 写到 `<html>` 上；
  实测 2,000,000 字符可写入，2,500,000 字符起被静默丢弃。2.2MB 的 PNG 壁纸 data URL 约 2.97M 字符，
  所以主背景仍显示预设图；但背景选择器里的缩略图（走元素 inline style）与 localStorage 里的数据都在。
  Firefox 网页版没有这个自定义属性限制，所以网页上可以正常更换。
- 修复：`applyBg()` 不再对大图使用 CSS 自定义属性，而是直接设置 `.wall` 的
  inline `background-image: url("data:…")`（Chromium 的 inline style 没有这个上限，实测 3M 字符可生效）。
  切回内置预设时移除 inline 背景；缩略图与 localStorage 持久化逻辑不变。
- 用 1672×941、2.2MB PNG（data URL 2.97M 字符）在打包版 Electron（Chromium）中验证：
  修复前 `getComputedStyle(.wall).backgroundImage` 为空、主背景不变；修复后背景正常显示，
  localStorage 重载后仍保留。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.3-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.3-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.3-amd64.deb
sudo apt install -f   # 如缺依赖
```

安装后重启应用；新版 UI 里已存的自定义背景会直接生效（数据还在原来的 localStorage 里）。

## 说明

- 背景图片仍保存在浏览器 / Electron 的 localStorage 中；2.2MB 的图可以正常持久化。
  更大的图片可能超过 localStorage 配额，此时只在本次打开期间生效（界面会提示），这是既有行为。
- 网页版与安装版的 localStorage 互相独立（端口/浏览器不同），背景不会自动跨端同步。
- 新版 UI 仍是静态设计预览（示例数据、无插件页）；真实扫描/修复/插件请用经典版。
- 未签名；Windows 版未在本次构建；应用自身代码许可仍为 `UNLICENSED`。
