# Third-party notices

DSH 安全中心（非官方）分发了以下第三方组件。各组件的完整许可文本保存在其包目录内的
`LICENSE` / `LICENSE.md` 文件中（位于安装目录的 `resources\providers\...\node_modules\...`）。

| 组件 | 版本 | 许可 | 用途 |
|---|---|---|---|
| dsh-rescue-guard | 0.9.2 | MIT | 启动救援 / 修复事务 |
| dsh-plugin-health | 3.4.0 | MIT | 插件体检 |
| dsh-plugin-healthcheck | 0.3.2 | MIT | 插件静态体检 |
| dsh-doctor | 0.4.3 | MIT | 诊断 / 恢复 |
| dsh-plugin-diagnose | 0.2.11 | MIT | 插件诊断 |
| dsh-compat-guardian | 0.2.1 | MIT | 兼容性检查 |
| dsh-plugin-ops | 0.21.5 | MIT | 运维检查 |
| dsh-fix | 0.2.0 | MIT | 插件修复工具 |
| dsh-git-backup | 0.1.5 | MIT | Git 备份 |
| Electron | 45.7.0 | MIT | 桌面应用运行时 |
| Node.js | 24.22.3 | MIT | 本地服务运行时 |

各 provider 的传递依赖（semver、yaml、zod 等）同样带有各自的许可文件，随安装目录一起分发。
安全中心应用自身的代码当前标记为 `UNLICENSED`（未声明开源许可证）。
