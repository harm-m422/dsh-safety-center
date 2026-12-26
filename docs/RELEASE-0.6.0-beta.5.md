# DSH 安全中心 0.6.0-beta.5（新版 UI：插件页 / 默认新版 / 2px 液态玻璃 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.4；修复/新增 5 项。

## 本版变更

1. **体检完成后仍显示“待检查”**
   - 根因：live 模式下 `applyLive()` 把 `state.scan.checks` 清空，而 `renderScan()` 在 checks 为空时固定回退为全部 pending。
   - 修复：无 checks 时按 `state.scan.done` 标记全部已完成；完成后检查项显示 6/6 通过，不再待检查。
2. **新版 UI 增加插件页 / 插件市场**
   - 新增「插件」导航（在恢复中心与工具箱之间）：已安装插件（启用/禁用开关、卸载、重新加载、复制目录）、插件市场（远程优先/随包回退、刷新、安装）。
   - 安装/卸载走确认 sheet（玻璃弹窗），带加载态、toast；安装/卸载/启停后刷新 `/api/plugins` 与 live state/findings。
   - 说明文字进 tooltip（`?`、data-tip），行内只留名称、版本、类型、来源、风险/标签、发现数；沿用视图入场动画、列表行 stagger、开关/弹窗动画。
3. **默认 UI 改为新版**
   - `$DSH_HOME/safety/ui.json` 不存在（或无效）时按 `apple`（新版 Liquid Glass）处理；`/`、`/av/` 自动 302 到 `/apple/`。
   - 已有 `ui.json=classic` 的用户保持经典版；`/?ui=classic` 仍可临时强制经典版；设置里仍可一键切换。
4. **新版默认玻璃：液态玻璃 + 2px**
   - `DEFAULT_GLASS` 从 `{mode:'liquid', blur:24}` 改为 `{mode:'liquid', blur:2}`；CSS 变量回退值同步为 2px。
   - 已保存过 `safety-hig-glass` 的用户保留自己的设置（用户现有值为 liquid/2，正好一致）。
5. **设计语言**
   - 新增内容继续采用“动画细节多、说明少”：图标/开关/胶囊按钮、毛玻璃面板、视图入场与列表 stagger 动画、安装/卸载玻璃 sheet；
   - 解释性文案进 `?`/data-tip/技术手册，页面正文只保留标题、状态、数值与动作。

## 验证

- 单元测试 **42/42**；新版 UI 冒烟（mock 模式）**58/58**（导航项更新为 8）。
- live（真实 DSH home）：DSH 已运行 → “DSH 正在运行”；findings/providers/backups 实时。
- live 体检：完成态 6/6 “通过”，不再出现“待检查”。
- live 插件页（临时 home，3 个已装插件 + 2 个市场条目）：打开、启停 `my-cli-test`、卸载并重新安装 `workspace-missing-paths` 全部成功。
- 默认 UI：全新 home（无 `ui.json`）→ `/api/ui/version` 返回 apple，`/` 302 到 `/apple/`。
- 打包版 Electron 0.6.0-beta.5（无 `ui.json` 的全新 home）：启动自动进入 `/apple/`；`live=true`、`dshRunning=true`、pill 显示“DSH 正在运行”；
  玻璃 `{mode:'liquid',blur:2}` 且 `--glass-blur: 2px`；导航 8 项；live 体检 6/6 “通过”；插件页读到 3 个已装插件与 2 个市场条目。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.5-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.5-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.5-amd64.deb
sudo apt install -f   # 如缺依赖
```

安装后重启应用。已有 `ui.json=apple` 与已保存背景/玻璃设置都会保留。

## 已知限制

- 防护页 6 个开关、恢复中心的“立即备份/删除”仍是原型（与经典版一致）。
- 独立静态预览（8899）仍是示例数据；它不连 `/api`。
- Windows 未在本次构建；未签名；应用自身代码许可仍为 `UNLICENSED`。
