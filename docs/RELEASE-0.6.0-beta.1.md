# DSH 安全中心 0.6.0-beta.1（用户插件 + 插件市场 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。

## 新增

- **用户插件接口（SDK）**
  - 插件目录：`$DSH_HOME/safety/plugins/<id>/`，`plugin.json` +（JS 类）`index.mjs`；不需要改仓库或重新打包。
  - 两种类型：`js`（导出 `scan(ctx)`，服务进程内执行）与 `cli`（`command`/`args`，`execFile` 无 shell，要求 JSON 输出，支持 `findingsPath` / `fields` / `severityMap`）。
  - 插件作为 provider 出现在体检结果与「工具箱」；每条 finding 的 `source` 为插件 id；**只读扫描**，不开放修复/写入。
  - 禁用状态：`$DSH_HOME/safety/plugins-state.json`；卸载移到 `$DSH_HOME/safety/plugins-trash/`（不物理删除）。
  - 文档：`docs/PLUGIN-SDK.md`；示例：`examples/plugins/{cli-example,js-example}`。
- **「插件」页 + 插件市场**
  - 已安装插件：启用/禁用、卸载、重新加载、复制插件目录。
  - 插件市场：远程索引优先（GitHub raw `marketplace/index.json`），不可达时回退到随包 `marketplace/index.json`；`SAFETY_PLUGIN_MARKET_URL` 可覆盖。
  - 安装必须确认；远程条目必须提供 sha256、只允许 https（本机测试允许 `http://127.0.0.1`）；同 id 已安装会拒绝；远程索引条目的 `manifest` 与 `files` 会被校验并写入 `$DSH_HOME/safety/plugins/<id>/`。
  - 随包示例插件：`skills-poison-scan`（技能投毒扫描，调用内置 `skills/scan-skills.mjs`）、`workspace-missing-paths`（工作区目录可达性检查）。
  - 文档：`docs/PLUGIN-MARKET.md`、`marketplace/README.md`。
- 新增测试：`adapters/lib/plugins.test.mjs`（6 项）、`adapters/lib/market.test.mjs`（2 项）。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.1-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.1-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.1-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 市场怎么工作

1. 打开「插件」页 → 加载市场（远程不可达时自动显示「随包市场」）。
2. 点安装 → 确认弹窗（提示插件会运行代码）→ 勾选确认后才安装。
3. 安装完成 → 插件出现在已安装列表、工具箱与体检发现里（需重新体检或自动刷新）。
4. 卸载 → 移入 `$DSH_HOME/safety/plugins-trash/`；重新加载 → 重新发现本地插件目录。

远程索引格式与提交方式见 `docs/PLUGIN-MARKET.md`。**远程索引默认指向仓库 `main` 的 `marketplace/index.json`，本仓库的 `marketplace/` 需要先上传/推送，远程市场才可用**；离线时随包市场可用。

## 已知限制

- 未签名构建；不是官方产品。
- Windows 版未在本次构建；0.5.0-beta.1 的 Windows 包仍可下载（不含本版用户插件功能）。
- 用户插件只读扫描；JS 插件在服务进程内执行任意代码，CLI 插件运行外部命令，只安装可信来源。
- 远程市场只做 sha256 固定与 https；没有签名，也没有自动安装；不自动更新插件。
- 应用自身代码许可仍为 `UNLICENSED`。
