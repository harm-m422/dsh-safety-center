# DSH 安全中心 0.6.0-beta.4（新版 UI 接本机实时数据 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.3；本版修复“安装了新版 UI、但 DSH 已启动仍显示未启动”的问题。

## 修复 / 新增

**新版 Liquid Glass UI 不再只是静态预览，应用内接本机实时数据：**

- DSH 运行状态来自 `/api/state`，并由 `/api/health` 每 3 秒刷新；DSH 已启动时会显示“DSH 正在运行”，
  侧栏底部/标题显示“实时 · 本机 DSH 数据”，而不是“预览版 · 数据为假”。
- 首页/体检/修复/工具箱/恢复中心的数据改为真实 `/api/state`：findings、providers、backups、scanAt、ignored。
- 接入的写操作（都走本机服务，界面有确认/错误提示）：
  - 立即体检 / 再体检一次（动画结束后拉取 fresh state）
  - 忽略 / 恢复 ignored finding
  - 一键修复（BOM）+ rescue repair plan/apply
  - 打开 DSH（`/api/dsh/start`，轮询 `/api/health`）
  - 自动更新：检查/设置/下载/安装、发布页
  - 自动保存：设置/立即保存
- 新版 UI 仍**没有插件页**；防护页 6 个开关、恢复中心的“立即备份/删除”仍是原型（与经典版一致）。
- 独立静态预览（如 8899，没有 `/api`）仍回退示例数据；安全中心应用内 `/apple/` 是实时数据。

## 验证摘要

- 单元测试 **42/42**；新版 UI 的既有 Firefox 冒烟（mock 模式）**58/58**（偶发扫描进度时序断言 flaky，重跑通过）。
- 实时数据（真实 DSH home，只读）：DSH 已运行 → `dshRunning=true`、页面显示“DSH 正在运行”；
  读到 8 条 findings、10 个 providers、2 份备份；update.current=0.6.0-beta.3、autosave 设置/快照真实。
- 临时测试 home（带 BOM 的 workspace.json）：忽略 → 已忽略弹窗 → 恢复；一键修复去掉 BOM 并刷新 findings；
  自动保存开关经 `/api/autosave/settings` 写回；live 体检动画结束后拉取 fresh state。
- 更新设置开关经 `/api/update/settings` 写回（test home）。
- 打包版 Electron（0.6.0-beta.4）启动后新 UI 为 live，DSH 状态/数据来自本机服务（见发布时验证）。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.4-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.4-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.4-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 已知限制

- 新版 UI 无插件页；防护开关与恢复中心的立即备份/删除是原型。
- 独立静态预览（8899）仍是示例数据；它不会连本机 `/api`，这是预览边界。
- Windows 未在本次构建；未签名；应用自身代码许可仍为 `UNLICENSED`。
