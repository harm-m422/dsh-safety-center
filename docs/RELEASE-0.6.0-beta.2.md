# DSH 安全中心 0.6.0-beta.2（经典版 / Liquid Glass 双界面 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.1（用户插件 SDK + 插件市场）；本版新增双界面切换与新版 UI 接入。

## 新增

- **双界面切换（两套 UI 的设置页都有）**
  - 设置 → 界面版本：**经典版**（真实数据界面）/ **新版 · Liquid Glass**（设计预览）。
  - 点击后立即切换界面，并刷新到对方的设置页；选择会被记住。
  - 应用内偏好存 `$DSH_HOME/safety/ui.json`（`classic` / `apple`），根路径按偏好 302 到对应界面；浏览器同时写 `localStorage`（静态预览/无 API 时使用）。
  - 路由：`/` 与 `/av/` 是经典版，`/apple/` 是新版；`/?ui=classic` 可临时强制经典版。
  - 经典版支持 hash 深链（`#settings`、`#scan` 等），切换后落在设置页；新版沿用 hash 导航。
  - 服务端新增 `GET/POST /api/ui/version`（POST 需 `confirm=1`）；`/api/health` 返回 `uiVersion`。
- **新版 UI 接入**
  - 从 DSH 工作区 `/run/media/hongmomo/软件/dsh/redesign/safety-apple` 复制到本仓库 `preview/apple/`；`preview/av/` 与 `preview/apple/` 都随包发布。
  - 新版在当前构建里仍是 **Liquid Glass 设计预览**：示例数据、无插件页、不接 `/api/state`；真实扫描/修复/插件请用经典版。
  - 独立预览 `safety-apple/`（如 8899）中放入旧版 `av/`，因此两套界面在静态预览里也能互相切换。
- 测试：`adapters/lib/ui-version.test.mjs`（3 项）；全部单元测试 42 项通过。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.2-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.2-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.2-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 验证摘要

- 单元测试：updates 13、autosave 18、plugins 6、market 2、ui-version 3 → **42/42**。
- 浏览器端到端（Firefox + geckodriver）：经典版设置 → 新版（`/apple/#settings`）→ 新版设置 → 经典版（`/#settings`）；服务端偏好切换、根路径 302、刷新后保持；`?ui=classic` 覆盖。
- 独立预览（8899）：新版设置 → `/av/#settings`（旧版副本）→ 旧版设置 → `/#settings`（新版）。
- 新版设置页新增「界面版本」分段控件；旧版设置页新增「界面版本」卡片；两套均有中英文文案。
- 兼容性：新版 UI 的示例数据与版本号（0.5.0-beta.1）保持原预览内容，未改其业务逻辑。

## 已知限制

- 新版 UI 为静态预览：不执行真实修复/扫描，无插件页；接 live 不在本版范围。
- 未签名构建；Windows 版未在本次构建；0.5.0-beta.1 的 Windows 包仍可用（不含用户插件/双界面）。
- 双界面切换依赖安全中心本地服务；独立静态服务器上仅通过 `localStorage` + 相对路径切换（新版目录已带旧版 `av/`）。
- 应用自身代码许可仍为 `UNLICENSED`。
