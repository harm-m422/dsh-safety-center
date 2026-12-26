# DSH 安全中心 0.6.0-beta.9（防护开关：说明移入手册 + 过渡动画 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.8；本版只改新版 UI 的防护开关。

## 变更

1. **移除防护开关的长 tooltip**
   - 防护页 6 个开关（启动前体检 / 自动备份 / 自动修 BOM / 静默缺席巡检 / 自动修复 / 写接口守卫）
     不再在鼠标悬停时弹出整段说明；首页防护卡里的同名开关也去掉 tooltip。
   - 这些说明原本就在「技术手册」的防护章节里（`prot.<id>.d` + `prot.<id>.tip`），本版只是不再重复显示在开关上。
   - 自动保存/更新等其它开关的短 tooltip 保留；`?` 帮助入口保留。
2. **开关切换过渡动画**
   - 之前 `data-toggle` / `data-act` 开关点击后立即 `render()`，整个视图重建，CSS 过渡来不及播放，开关看起来是瞬切的。
   - 现在点击任意 `.switch` 先做 DOM 乐观切换（class / aria-checked），并由 `holdRender(300)` 保持旧 DOM 约 300ms：
     - 旧 DOM 上播放 `.switch` 的背景 0.24s / knob 0.26s 过渡；
     - 300ms 后统一 `render()` 到真实状态；API 失败时由最终 render 恢复。
   - 快速切页（`goTab`）会立即取消 hold 并渲染目标页，避免延迟切页。
3. **验证**
   - mock 模式：防护页 8 个 switch 中带 tooltip 的只剩自动保存 2 个；点击保护开关 80ms 后仍是同一 DOM 且 class 已切换，430ms 后完成重绘；更新开关同样；
   - 单元测试 42/42；新版 mock 冒烟 58/58（偶发扫描进度时序 flaky，重跑通过）。
   - 打包版 Electron 0.6.0-beta.9（protect 页）：8 个 switch 中 2 个带 tooltip（自动保存）；点击 preflight 开关 80ms 后仍是同一 DOM 且 class 已切到 off，480ms 后完成重绘；toast“已关闭：启动前体检”。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.9-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.9-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.9-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 说明

- 防护开关本身仍是原型（不写真实 DSH 策略）；自动保存工作模式是真实功能。
- 未签名；Windows 本轮未构建；应用自身代码许可仍为 `UNLICENSED`。
