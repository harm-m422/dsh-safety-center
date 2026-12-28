# DSH 安全中心 0.6.0-beta.11（宿主探测修复 · 测试版）

> 预发布 / 本地测试构建。非 DeepSeek 官方项目；未签名。**本轮构建了 Linux 与 Windows 测试包**（Windows 通过 Linux/Wine 交叉打包）。
> 基于 0.6.0-beta.10；本版修复 `dsh-compat-guardian` 在 Windows 非标准安装路径 / 解包 app.asar 下的“无法探测宿主版本”错误。

## 根因

`adapters/lib/runtime.mjs` 的 `detectDesktop()` 只扫描标准安装目录，并要求 `resources/app.asar` 存在。

DSH 0.3.0-rc.5 安装在 `D:\DSH`（不在标准目录）；dsh-purge 又把 `resources\app.asar` 解包成了 `resources\app` 并移走了归档。于是：

- 候选目录里没有 `D:\DSH`；
- 即使找到 `D:\DSH`，因为 `app.asar` 不存在也会被跳过；
- `detectDesktop()` 返回 null → `compat-guardian.scan()` 提前返回“无法探测宿主版本（DSH install anchor 未找到）”，`check` 根本没执行。

## 修复

只改 `adapters/lib/runtime.mjs`：

1. 环境变量 `DSH_DESKTOP_DIR` / `DSH_DESKTOP_ROOT` / `DSH_INSTALL_DIR` / `DSH_LAUNCH_EXE` 的**每一级祖先目录**都加入候选（独立启动的安全中心可能拿不到 DSH 的会话环境）。
2. Windows 下读取卸载注册表（HKCU / HKLM / WOW6432Node 的 Uninstall 项），从 `InstallLocation` / `DisplayIcon` / `UninstallString` / `QuietUninstallString` 反推安装根；找到 `DeepSeek Harness` 的 `DisplayIcon = D:\DSH\DeepSeek Harness.exe,0` → `D:\DSH`。
3. `detectDesktop()` 同时接受 `resources/app.asar`（原形态）和 `resources/app/package.json`（解包形态）；解包形态的 anchor 用 `resources/app/dsh/package.json`。
4. `detectHostInfo()` 的环境变量候选补上 `resources/app/dsh/package.json` 与 `app/dsh/package.json`。

保留原有的 runtime 清单校验（安全中心自身不会被误认成 DSH）和版本读取逻辑。

## 验证

- 新增 `adapters/lib/runtime.test.mjs`：
  - 解包形态 + `DSH_INSTALL_DIR` 指向深层包目录 → `detectDesktop()` 能找到根、anchor 为 `resources/app/dsh/package.json`、版本读取正常；
  - 原 `app.asar` 形态仍能识别；
  - 解析 `reg query` 样例（DisplayIcon / InstallLocation / UninstallString，跳过 MsiExec）得到正确安装根。
- 单元测试总计 **45/45** 通过（新增 3 个 runtime 测试）。
- Windows 实机验证来自 2026-12-28 的现场记录：动态补丁后 `/api/state?fresh=1` 的 host = `0.3.0-rc.5`、`dsh-compat-guardian` = ok；本版把同样的逻辑并入源码，需在 Windows 上装包复测。
- `dsh-doctor` 的 `DSH_VERSION_UNKNOWN` 是另一个独立问题（Doctor 自己的 profile 包解析 / `dsh --version` 探测），本版未处理。
- Windows 包已内置 `node/node.exe`（Node 24.22.3，与之前发布一致）；已核对 win-unpacked 中的 runtime.mjs 与源码哈希一致。

## 安装（Linux / Windows 测试包）

```bash
chmod +x DSH-Safety-Center-0.6.0-beta.11-x86_64.AppImage
./DSH-Safety-Center-0.6.0-beta.11-x86_64.AppImage

# 或
sudo dpkg -i DSH-Safety-Center-0.6.0-beta.11-amd64.deb
sudo apt install -f   # 如缺依赖
```

## 说明

- 防护开关等仍是原型；独立静态预览仍是示例数据。
- 未签名；Windows 包为 Linux/Wine 交叉构建，尚未在 Windows 实机跑过；应用自身代码许可仍为 `UNLICENSED`。
