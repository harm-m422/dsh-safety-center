# DSH 安全中心 · 独立窗口原型（Electron）

把安全中心的 WebUI 装进一个自己的 BrowserWindow——“像普通应用一样”，不等 DSH 的窗口，
DSH 挂了也能开（它自己拉 `adapters/server.mjs`，不依赖 DSH 进程）。

> Windows 上优先用根目录的 `start.cmd`（Edge/Chrome `--app` 窗口，无需安装 electron）。
> 这个 `app/` 是可选方案，需要自己 `npm i` 装 electron。

## 跑

```bash
cd dsh-safety-center/app
npm i                      # 装 electron（~100MB；国内可用 ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/）
npm start                  # 默认 DSH_HOME=~/.dsh，profile 优先 desktop，其次 web
# lab:
DSH_HOME=~/.dsh-lab DSH_PROFILE=lab npm start
```

环境变量：`SAFETY_PORT`（默认 8787）、`DSH_HOME`、`DSH_PROFILE`、`SAFETY_CAPTURE`（无头截图后退出）。

## 已验证

- 在当前 Linux 机器上，用 Xvfb 真实起了 Electron 45.x 窗口，加载 8766/8787 的安全中心页面并截图：
  `screenshots/electron-window.png`（1240×800，页面真实数据）。
- 窗口内 `window.__DSH` 之类不需要；页面自动进 live 模式（`LIVE · …`）。
- 我们的适配器已加 `ELECTRON_RUN_AS_NODE=1`（否则 Electron-as-Node 调 `process.execPath` 会再开一个 GUI 实例）。

## 还没做（为了能当“普通应用”该补的）

1. 托盘图标（最小化到托盘 / 关窗不退出）、开机自启
2. 应用图标 + 安装包：electron-builder → Windows NSIS `.exe` / Linux AppImage/deb / macOS dmg
3. 首次启动的配置页（选 DSH_HOME / profile；默认自动探测）
4. 窗口尺寸记忆；单实例已有（`requestSingleInstanceLock`）
5. 去掉预览页里那层“浏览器预览卡”的外框（现在窗口里还套着一个圆角卡片）
6. 自动更新 + 代码签名（否则 SmartScreen/杀软会拦）
7. 改用 preload/IPC 调适配器、不暴露 HTTP 端口（现在仍是 127.0.0.1 回环 + API 守卫）

## 其他可能的路

| 方式 | 体积/依赖 | 适合 |
|---|---|---|
| Electron（已原型） | +100MB 左右 | 最快复用 DSH 桌面同栈；托盘/自启/打包成熟 |
| Tauri | 5–15MB | 要小；需 Rust 工具链；系统 WebView2/WebKitGTK |
| PWA / `msedge --app=http://127.0.0.1:8787` | 0 代码 | 只想要“无地址栏的窗口”，不要托盘/自启 |
| Windows WebView2 原生壳 | 小 | Windows-only，需 C#；Node 适配器还要带 Node 或重写 |
