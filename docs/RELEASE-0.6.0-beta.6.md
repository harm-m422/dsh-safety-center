# DSH 安全中心 0.6.0-beta.6（首页主按钮自适应 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.5；本版只改首页主按钮与对应动作，经典版与新版同步。

## 变更

首页/总览的大号主按钮按当前状态切换：

| 状态 | 主按钮 | 动作 |
|---|---|---|
| 有可修复项（fixable > 0） | **一键修复（n）** | 打开修复确认（与之前一致） |
| 只有需要关注项、没有可修复项 | **一键忽略** | 逐个忽略当前发现（live 走 `/api/findings/ignore?confirm=1`，逐个 key；忽略中显示 spinner） |
| 没有需要关注、也没有可修复项 | **一键自检** | 立即体检/重新扫描 |

- 零发现时不再额外显示“立即体检”副按钮（避免与“一键自检”重复）；有需要关注项时仍保留“立即体检”。
- 忽略全部完成后：`刷新 live state`，发现清空、主按钮自动变成“一键自检”，首页出现“已忽略 N 项”入口可管理/恢复。
- 经典版（preview/av）与新版（preview/apple）都实现；静态预览（8899）无 API 时新版走本地 mock 忽略。
- 新增文案中英：home.ignoreAll / home.ignoreAllDoing / home.selfCheck / home.ignoredAll / home.ignoreFail / home.ignoreNone。

## 验证

- 单元测试 **42/42**；新版 mock 冒烟 **58/58**。
- live（新版，测试 home，10 条非 fixable 发现）：主按钮“一键忽略”；点击后 findings=0、ignored=10、主按钮变“一键自检”、副“立即体检”消失，toast“已忽略 10 项”。
- live（经典版）：同样切换为“一键忽略”→ 点击 → findings=0、ignored=4、主按钮变“一键自检”。
- 打包版 Electron 0.6.0-beta.6（live-home，5 条非 fixable）：主按钮“一键忽略”→点击后 findings=0、ignored=5、主按钮“一键自检”、副“立即体检”消失；`window.__safety.dshRunning=true`。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.6-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.6-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.6-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 说明

- 防护页开关、恢复中心的“立即备份/删除”仍是原型；独立静态预览仍是示例数据。
- 未签名；Windows 本轮未构建；应用自身代码许可仍为 `UNLICENSED`。
