# 适配器试点：dsh-rescue-guard（MIT）

> 0.4.1 更新：内置 workspace BOM 已改为 `server.mjs` 直接实现（不再要求外部 `dsh-guard workspace`）；
> provider 子进程输出改走临时文件，错误会带上 stderr；Windows 启动见根目录 `start.cmd`。
> 下面保留 0.4.0 时的 lab 验证记录，供追溯。

> 2026-12-16。目标：验证「安全中心只做 UI + 适配器，调用生态 MIT 插件」这条路真的能对 DSH 起作用。

## 选谁、为什么

`dsh-rescue-guard@0.9.2`（MIT，Raysnows / 1250589385）：
- **零依赖**（只用 Node 内置模块），安装 = 拷一个文件夹；
- 有**独立 CLI**（`dsh-rescue`），DSH 起不来也能跑；
- 有**面板**（`settings.section`「启动救援」）、**预检**、**安全模式**、**修复事务**；
- 自带 `cordis.patch.yml`，可以被 DSH 作为 bundle 加载。

## 装进 lab（只动 lab，主实例没碰）

```bash
cp -a dsh-rescue-guard@0.9.2  ~/.dsh-lab/profiles/lab/node_modules/dsh-rescue-guard
# 在 lab 的 cordis.patch.yml 末尾加：
#   - insert:
#       - id: dsh-rescue-guard
#         name: dsh-rescue-guard
systemctl --user restart dsh-lab.service
```

装之前先拍了快照：`dsh-guard backup create --reason before-rescue-guard`（lab 的 `DSH_HOME`）。

## 实测结果（都是真跑出来的）

### 1. 插件真的加载了

- 设置页出现 **Rescue Guard → Startup rescue** 面板（cookie 自动清理 / 保留条数 / 独立救援台 / 更新前体检 / 一键修复）；见 `evidence/lab-rescue-ui.png`
- 它在 lab profile 里建了状态：`profiles/lab/.rescue/{boot.json, route-token.txt, snapshots/}` —— `boot.json` 记录了启动指纹与 lastGood，说明它在**主动观察 DSH 的启动**

### 2. 独立 CLI 能对 lab 的 DSH_HOME 工作

```bash
node ~/.dsh-lab/profiles/lab/node_modules/dsh-rescue-guard/bin/dsh-rescue.mjs \
  --home ~/.dsh-lab --profile ~/.dsh-lab/profiles/lab scan --json
```

返回 JSON（bundles / commands / collisions / missingFiles / routeShadows / warnings）。

### 3. 预检真的抓到故障（我们故意造的）

往 lab profile 的 `dependencies` 里塞两个假插件：
- `dsh-fault-demo-a`：`apply()` 里 `readFileSync('/tmp/…-missing.txt')` + 注册命令 `/fault-demo`
- `dsh-fault-demo-b`：也注册 `/fault-demo`

`scan --json` 的结果（原文在 `evidence/scan-with-fault.txt`）：

```
collisions: 1  missingFiles: 1  routeShadows: 0  warnings: 0
 - warn | 命令名冲突 /fault-demo：dsh-fault-demo-a 与 dsh-fault-demo-b
 - warn | 构造期读缺失文件：dsh-fault-demo-a 读取 /tmp/dsh-fault-demo-definitely-missing.txt (index.js:5)
```

清掉假插件后 `evidence/scan-clean.txt` 回到全 0。

### 4. 它的修复事务、以及我们发现的两个边界

`repair --json` 给出只读方案（`missing-file` → 禁用构造期读缺失文件的插件；`repair --apply --yes` 会先备份 `.rescue/repairs/<id>/files/` + journal）：

- **边界 1**：我们造的假插件放在 `dependencies` 而不是 `dsh.profile.bundles` 里，`missing-file` 的修复只从 `bundles` 移除，所以对这个夹具「应用了但没改到」——**修复只对 bundle 生效**，对普通依赖不生效。
- **边界 2**：命令名冲突的自动修复被它标成「冲突双方都是官方包，留给人工处理」——虽然双方都不是官方包。**这是它的一个误判**（0.9.2），所以我们的适配器对 collision 只报 `fixable: false`，不自动修。
- `repair` 在有步骤时**退出码是 1**（不是失败，是「有方案」）；适配器按 stdout 的 JSON 判成功。

## 适配器（我们的薄层）

`adapters/rescue-guard.mjs`：
- `locate()`：在 `profiles/<name>/node_modules/dsh-rescue-guard` 找包，校验 `verifiedVersion = 0.9.2`（版本不符 → `drift`）
- `run()`：`execFile(node, [bin, --home, --profile, ...args, --json])`，解析 JSON；**JSON 可解析就按成功**（兼容 exit 1）
- `normalize()`：把 `collisions / missingFiles / routeShadows / warnings` 变成我们的 `Finding {id, sev, title, detail, source: 'dsh-rescue-guard', fixable:false}`
- `repairPlan()`：把它的 `steps` 归一化成 `{id, title, detail, risk, needsClosed, provider}`
- 默认只调用 **只读** 命令（`scan` / `diagnose` / `repair` 不带 `--apply`）

`adapters/cli.mjs`：

```bash
node adapters/cli.mjs scan    --home ~/.dsh-lab --profile lab
node adapters/cli.mjs repair  --home ~/.dsh-lab --profile lab
node adapters/cli.mjs scan    --home ~/.dsh-lab --profile lab --json   # 原始 JSON
```

## 结论

- **能兼容上**：一个 MIT 插件可以零成本装进 lab、真的加载、真的读 DSH 的 profile、真的抓到故障；我们的适配器不需要改它一行代码就能调用。
- **但「不改代码」有代价**：它自己的修复边界/误判就是它的行为，安全中心能做的是**只读展示 + 不自动修**（`fixable:false`），把判断留给用户或下次适配器版本。
- 下一步可接：`dsh-plugin-health`（MIT，doctor/repair/allow-version）——它更重，依赖 `yaml`/`semver`，需要 `pnpm`；本机没有 pnpm，没做。

## 证据文件

- `evidence/scan-with-fault.txt` / `evidence/scan-clean.txt`
- `evidence/lab-rescue-ui.png`


## Live 预览（安全中心真的接上它）

```bash
node adapters/server.mjs --home ~/.dsh-lab --profile lab --port 8766
# 浏览器打开 http://127.0.0.1:8766/   （AV 预览页，自动进 live 模式）
```

- `GET /api/state`：rescue-guard 的 `scan --json` + `dsh-guard workspace --json` + lab 的备份列表（只读）；
  预览页顶部底部显示 `LIVE · <home> · <profile> · 真实数据`
- `POST /api/repair/plan` → 它的 repair 方案（只读）
- `POST /api/repair/apply?confirm=1` → 真的执行 `repair --apply --yes`（lab only）
- `POST /api/guard/workspace/fix?confirm=1` → 真的执行 `dsh-guard workspace --fix`（lab only）
- 服务守卫与面板 1.3.2 相同：回环 + Host 字面量 + 写方法同源；写接口必须 `confirm=1`

实测（lab 注入 2 个假插件 + workspace.json 加 BOM）：
- 首页 live：`发现 1 项可修复风险` + 2 条 `dsh-rescue-guard` 告警（命令冲突 / 缺失文件），底部 `LIVE · /home/…/.dsh-lab · lab · 真实数据`
- 一键修复弹窗：列出 BOM + rescue-guard 的 repair 步骤（`禁用构造期读缺失文件的插件 dsh-fault-demo-a`），必须勾选确认
- 确认后：lab 的 `workspace.json` 头 3 字节从 `efbbbf` 变回 `7b0a20`（真的修了），rescue 的 repair 事务写进 `profiles/lab/.rescue/repairs/<id>/`
- 报告落 `adapters/evidence/live-{home,fix-modal,after}.png`

### 有多"无脑"

1. 打开页面 → 自动 `GET /api/state`，不用点（0 点击）
2. 首页只给一个主按钮：`一键修复（1）`
3. 弹窗确认一次（勾选 + 确认）→ 执行 → 结果 + 撤销

但这条链现在只覆盖：**内置的 workspace BOM** + **rescue-guard 的 repair 步骤**。
rescue 的 collision 在 0.9.2 不可自动修（我们标 fixable:false）；它的 `missing-file`
对 dependencies 里的插件不生效（只动 bundles）——所以这个夹具里它会显示「applied 但扫描仍报」。
离商业杀软那种"完全无脑"还差：需要先有人装好插件、需要跑我们的 live 服务/以后做成插件 UI、
没有托盘/定时自动扫描、DSH 运行状态还是演示值。


## 多 provider 融合（2026-12-16）

已接入（全部实测通过）：

| 适配器 | 包@版本 | 入口 | 只读命令 |
|---|---|---|---|
| `providers/rescue-guard.mjs` | dsh-rescue-guard@0.9.2 | 包装旧适配器 | scan / repair plan |
| `providers/health.mjs` | dsh-plugin-health@3.4.0 | `dsh-health` | doctor --json（+ --runtime 宿主版本） |
| `providers/healthcheck.mjs` | dsh-plugin-healthcheck@0.3.2 | `dsh-plugin-healthcheck` | --profile --dsh --json |
| `providers/doctor.mjs` | dsh-doctor@0.4.3 | `dsh-doctor` | scan --profile --json |
| `providers/diagnose.mjs` | dsh-plugin-diagnose@0.2.11 | bin | --profile-dir（文本解析） |
| `providers/compat-guardian.mjs` | dsh-compat-guardian@0.2.1 | bin | check --profile-dir --dsh-version --install-anchor |
| `providers/ops.mjs` | dsh-plugin-ops@0.21.5 | `dsh-ops` | check --home --json（临时 config 带 installAnchor） |
| `providers/fix.mjs` | dsh-fix@0.2.0 | `dsh-fix` | doctor --home --profile --json |
| `providers/git-backup.mjs` | dsh-git-backup@0.1.5 | `dsh-backup` | status --profile --dsh-home --json |

- `providers/contract.mjs`：findPackage（profile → `$DSH_HOME/safety/providers` → 随包 `providers/` → env）、runCli、parseLoose、finding、**detectHost**（~/.dsh-cli/* 找 install anchor 与宿主版本）。
- `providers/index.mjs`：scanAll / planAll（并行 + 45s 超时；单个失败不影响其它）。
- `server.mjs`：`/api/state` 聚合全部 provider findings + 内置工作区 BOM，15 秒缓存（`?fresh=1` 绕过）。
- lab 实测：10 个 provider 全 ok；25 条 finding（1 bad / 22 warn / 2 info）；整个 scan 约 0.3s。
  证据：`evidence/integrated-state.json`。
- 未接入：`dsh-clinic`（只查插件仓，需 --repo）、API-only 的 session-health/session-repair/undohaven/secure-audit/security-audit（导出的是 Cordis 插件，需 ctx/DSH 运行时；已装过，移到 /tmp/dsh-provider-extras 不参与）。

### 宿主锚点（install anchor）

`detectHost()` 自动找 `~/.dsh-cli/<ver>/node_modules/@deepseek-ai/dsh/package.json`，也认 `DSH_INSTALL_ANCHOR` / `DSH_INSTALL_DIR` 环境变量。
没有锚点时 ops/compat-guardian 会把「随宿主安装的官方 bundle」误报为缺失——桌面端请显式给环境变量。
