# DSH 安全中心 0.6.1-beta.1（升级 UI · 浅色默认 · 窗边背景 · 版本回退 · 文字可读性）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。Linux 与 Windows 测试包均包含。
> 采用 `/run/media/hongmomo/软件/dsh/redesign/safety-apple/` 中「再一次升级」的 Liquid Glass 页面；更新说明的 Release 正文由用户手写，见 `APP-NOTES.txt`。

## UI / 默认值

- 采用升级后的 Liquid Glass 页面：浅色 clear glass（无白色填充、细颗粒防色带）、滑块填充轨道 + 圆形拇指、主页圆环在开关变化时 700ms 过渡。
- 默认主题：**浅色**（`safety-hig-theme` 默认 light；已有用户保存的设置优先）。
- 默认背景：**窗边猫咪图片**（`preview/apple/assets/default-bg.jpg`），作为内置预设 `window`，默认值为它；背景选择器现在有 5 个预设 + 自定义。
- 默认玻璃：**液态玻璃 + 2px**（按用户要求保留 2px；升级页面原本把默认改成 24px，这里没有采用）。
- 深色模式 **窗边** 背景保留 `rgba(5,7,11,.38)` 黑色遮罩；自适应采样会把遮罩合成进亮度，避免深色模式控件误判成亮底。
- **液态玻璃颜色（HIG）**：分段控件/普通按钮/标签栏/侧栏/图例/eyebrow 文字按底图亮度自适应；滚动时重采样（暗处白字+深色玻璃轨，亮处深色字+浅色材质）；分段选中态为白色胶囊+深色字；不再用固定的 systemGray3 式灰字。主操作按钮、激活 tab 仍保留品牌色。
- 现有用户的已保存背景/主题不会被强制覆盖；可通过设置改回。

## 版本回退（应用）

- 更新页（新版 + 经典版）支持「回退到上一版本」：
  - 当前是预发布版时按钮始终出现；已检查到目标时显示 `回退到 v{version}`。
  - 目标选择：当前版本以下、**同一 major.minor** 内最高、带当前平台安装包和 `SHA256SUMS.txt` 的 Release（`0.6.1-beta.1` → 优先 `0.6.1-beta`；若上一版未上传则退到 `0.6.0-beta.11`）。
  - 确认弹窗需勾选；服务端下载旧安装包、校验 SHA-256、按设置做一次自动保存快照，然后运行旧安装器（Windows）或调度 AppImage 替换（Linux）。
  - `POST /api/update/rollback?confirm=1`；新增 `checkForRollback`。
- **前提**：旧版本 Release 必须在 GitHub 上并且含对应平台资产；如果 `0.6.1-beta` 和 `0.6.0-beta.11` 都尚未上传，回退目标不存在，按钮会提示没有可回退版本。
- 新版与经典版都已加回退 UI。

## 发布说明

`APP-NOTES.txt` 是用户手写的更新内容（用于 GitHub Release 正文，也就是更新页展示的说明）：

```
0.6.1-beta.1
修复了已知问题-修复了compact可能无法运行的问题
优化了UI表达，并修复了部分动画未正常启用的问题
优化了部分场景下文字可读性差的问题
```

## 验证

- 单元测试：**46/46**（新增 `checkForRollback` 目标选择测试；runtime host detection 3 项）。
- 新版 mock 冒烟：**65/65**（升级后的流程 + 默认浅色/主题切换 + 小控件自适应对比度；UI 默认 light、window、2px）。
- 回退目标：单元测试覆盖 `0.6.1-beta.1` → `0.6.1-beta` 的优先级；若上一版未上传，则退到 `0.6.0-beta.11`。
- 未在 Windows 实机跑过回退下载/安装；需要上传 `0.6.0-beta.11` 的 Windows 资产后实测。

## 构建

- Linux：AppImage / deb；Windows：Setup / Portable（Linux/Wine 交叉打包，内置 Node 24.22.3）；未签名。
- Windows 包已包含更新后的 `preview/apple`、默认背景图片、回退代码和宿主探测修复。
