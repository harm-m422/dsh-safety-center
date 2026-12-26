# DSH 安全中心 0.6.0-beta.10（按钮 tooltip 清零 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮只构建了 Linux 测试包**，Windows 尚未重新打包。
> 基于 0.6.0-beta.9；本版只做按钮 tooltip 清理。

## 变更

- 新版 UI：
  - 12 个 `<button data-tip>` 全部去掉：忽略按钮、自动保存 2 个开关、更新 3 个开关、插件开关/卸载/安装/重新加载/复制目录/刷新市场；
  - 动态 tooltip 去掉：`#dsh-pill`（打开 DSH 按钮）与 `#btn-manual`（技术手册按钮）；
  - 设置 → 界面版本 行（包含分段按钮）上的 `title` 也去掉；
  - 开关现在只有 `aria-label`（无障碍），没有悬停描述。
- 经典版 UI：
  - 3 个静态按钮 tooltip（忽略按钮、防护开关、自动更新开关）去掉；
  - 动态 tooltip 去掉：主题/语言图标按钮、右上/侧栏 DSH 状态 pill。
- 保留的非按钮 tooltip：
  - `?` 章节帮助入口；
  - 风险/插件/市场行上的 metadata（描述、来源、错误、作者等）；
  - 状态 badge（如“包含明文凭据”）。
  - 技术手册仍承载防护开关等详细说明。
- 验证：
  - 新版 `preview/apple/app.js` 与经典 `preview/av/app.js`：`<button ... data-tip>` 计数 0；无 `dataset.tip` 动态赋值；无 button `title`；打包资源内同样计数 0。
  - 新版 mock 冒烟 58/58（防护页 8 个开关 tooltip 数为 0）；
  - 单元测试 42/42。

## 安装（Linux 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.10-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.10-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.10-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 说明

- 防护开关等仍是原型；开关过渡动画（300ms hold）保留。
- 未签名；Windows 本轮未构建；应用自身代码许可仍为 `UNLICENSED`。
