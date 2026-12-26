# DSH 安全中心 0.6.0-beta.7（零状态文案与视觉 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.6；本版只改零发现的首页状态表达。

## 为什么要改

原来零发现时首页是 34px/1.32em 的整句绿色“当前状态良好”，像自我表扬；实际上它想表达的是“没有待处理的事”。

参考的做法：

- **Windows Security**：用 **No action needed** 描述“没有需要执行的操作”；
- **Google Security Checkup**：完成态用 **You're all set**；
- **1Password Watchtower**：只在有问题的分类出现条目，没有问题时保持 calm 空状态（[官方说明](https://support.1password.com/watchtower/)）。
- Apple 的隐私/安全页也采用 **No recommendations / No issues found** 这类事实陈述，而不是给状态打分。

结论：告诉用户“有没有待办”，不要给状态写评语。

## 改了什么

- 文案：`当前状态良好` → **无需操作**；英文 `All clear` → **No action needed**。
- 版式：不再是整句大号绿色；改为 **绿色圆形对勾 + 正常文字色**（约 0.9em、650 字重），标题层级仍清晰但不抢戏；环形图/防护数据保持原样。
- 经典版同步文案（版式保持原样）。
- 主按钮逻辑保持上一版：无发现 → 一键自检；仅需关注 → 一键忽略；有可修复 → 一键修复（n）。

## 验证

- 新版 live 零发现（测试 home）：标题 `无需操作`；结构为 `<span class="hero-ok">` + 绿色对勾；`getComputedStyle` 文字色为正常文本色、30.6px、650；主按钮“一键自检”。
- 经典版：标题也显示“无需操作”。
- 单元测试 42/42；新版 mock 冒烟 58/58。
- 打包版 Electron 0.6.0-beta.7（零发现 home）：标题“无需操作”；结构为 hero-ok + 绿色对勾；文字色 rgb(245,245,247)、30.6px、650；主按钮“一键自检”。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.7-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.7-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.7-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 说明

- 防护页开关、恢复中心的“立即备份/删除”仍是原型；独立静态预览仍是示例数据。
- 未签名；Windows 本轮未构建；应用自身代码许可仍为 `UNLICENSED`。
