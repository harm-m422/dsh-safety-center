/* DSH 安全中心 · Liquid Glass 界面。
 * 由安全中心本地服务提供数据时接 /api/state、/api/health、修复/忽略/更新/自动保存接口；
 * 独立静态预览（没有 API）时使用示例数据。
 */
'use strict'

/* ── 被界面精简掉的原本文案：技术手册里原样展示 ────────── */
const ORIG_KEYS = [
  'plan.risk', 'plan.confirm', 'up.installConfirm', 'rec.deleteBody', 'dsh.stopped',
  'set.keep.v', 'set.version.v', 'set.lang.v', 'set.theme.v', 'scan.empty',
  'scan.res.plugins', 'scan.res.config', 'scan.res.backups', 'scan.res.providers',
  'f.wsbom.title', 'f.profbom.title', 'f.compat.title', 'f.silent.title', 'f.secrets.title',
]
const ORIG = { zh: {}, en: {} }
for (const lang of ['zh', 'en']) for (const k of ORIG_KEYS) ORIG[lang][k] = I18N[lang][k]

/* ── 新增文案（其余沿用 i18n.js，与 av 版同一套字典） ───── */
Object.assign(I18N.zh, {
  'preview.badge': '预览版',
  'live.badge': '实时',
  'live.footer': '实时 · 本机 DSH 数据',
  'manual.preview.live': '已连接本机 DSH：状态、体检结果、备份、更新与自动保存来自本地服务；写操作会在弹窗确认后调用本机接口。',
  'dsh.stopped': 'DSH 未运行',
  'as.title': '自动保存',
  'set.keep.v': '7 份',
  'nav.home': '总览',
  'scan.ready': '准备就绪',
  'scan.failed': '体检失败',
  'scan.failed.sub': '体检没有完成，可以再体检一次。',
  'scan.failedToast': '体检失败，可以再体检一次',
  'scan.res.fail': '失败',
  'scan.res.skipped': '未检查',
  'manual.scan.failed': '体检失败时进度停在当前百分比，进度条变红，失败项打叉，未完成的项标「未检查」；不进入完成态，也不弹「体检完成」。可以点「再体检一次」。预览可用 ?scanFail=1 模拟第 4 项（会话日志）失败，或用 ?scanFail=config 指定某一项；检查 8 秒还没结束，看门狗也会判失败。',
  'scan.empty': '还没有体检结果。',
  'fix.sub.short': '{n} 项可修复',
  'plan.risk': '本项改动无风险',
  'plan.confirm': '我承担beta版可能的风险',
  'plan.done': '已修复 {n} 项',
  'rec.deleteOk': '已移到回收站：{id}',
  'ignored.ignored': '已忽略',
  'up.installConfirm': '更新会重启应用。',
  'up.rollback': '回退',
  'up.rollbackTo': '回退到 v{version}',
  'up.rollbackTitle': '回退版本',
  'up.rollbackConfirm': '将回退到 v{version}；当前版本会被旧版安装包覆盖。',
  'up.rollbackCheck': '我确认回退到旧版本',
  'up.rollbackBusy': '正在回退…',
  'up.rollbackStarted': '已启动 v{version} 回退安装程序',
  'up.rollbackNone': '没有可回退的上一版本',
  'rec.deleteBody': '快照会移到回收站，之后可以恢复。',
  'set.version.v': '{v}',
  'fix.list': '可修复项目',
  'f.wsbom.title': '工作区无法打开',
  'f.profbom.title': '启动配置损坏',
  'f.compat.title': '2 个插件与当前版本不兼容',
  'f.silent.title': '有 1 个插件没有加载',
  'f.secrets.title': '备份里有明文凭据',
  'prot.switches': '防护开关',
  'scan.res.plugins': '插件',
  'scan.res.config': '配置',
  'scan.res.backups': '备份',
  'scan.res.providers': '供应商',
  'tool.list': '已发现的适配器',
  'set.lang.v': '中文 / English',
  'set.theme.v': '浅色 / 深色',
  'ov.status': '安全状态',
  'ov.backup': '备份',
  'ov.backup.n': '{n} 份',
  'ov.providers': '供应商',
  'ov.ring.label': '防护已开启',
  'fix.dock': '已选择 {n} 项',
  'scan.checks': '检查项目',
  'scan.pending': '待检查',
  'set.storage': '存储',
  'set.appearance': '外观',
  'set.about': '关于',
  'ui.version': '界面版本',
  'ui.classic': '经典版',
  'ui.new': 'Liquid Glass',
  'ui.tip': '新版是 Liquid Glass 设计预览（示例数据、无插件页）；切到经典版回到真实数据界面。',
  'ui.tip.live': '新版是 Liquid Glass 界面；当前显示本机 DSH 数据。',
  'theme.light': '浅色',
  'theme.dark': '深色',
  'up.notes.mock': '· 更稳的修复预览：写入前原子备份\n· 自动保存工作模式支持增量快照\n· 修复了 BOM 检测在 Windows 换行下的误报',
  'manual.title': '技术手册',
  'manual.open': '打开',
  'manual.openTip': '打开技术手册',
  'manual.close': '关闭',
  'manual.lead': '界面只说结论；被收起的细节都在这里。',
  'manual.sec.preview': '预览边界',
  'manual.sec.preview.live': '实时模式',
  'manual.sec.repair': '修复流程',
  'manual.sec.findings': '发现项原文',
  'manual.sec.scan': '查杀体检',
  'manual.sec.fix': '修复与供应商',
  'manual.sec.protect': '防护、自动保存、自动更新',
  'manual.sec.recover': '备份与恢复',
  'manual.sec.settings': '工具箱与设置',
  'manual.preview': '这是纯静态预览：所有数据都是假的，不接 DSH 后端，不写磁盘，不联网。每个「执行」只改变当前页面的内存状态并弹出 toast。自动更新和自动保存在原独立版里只在 live 模式出现，这里用假数据常显；没有接 /api/state，也没有真实调用供应商 CLI。复制命令走浏览器剪贴板，用 file:// 打开时可能受浏览器限制。',
  'manual.repair.intro': '选择项目 → 预览 → 勾选确认 → 执行；执行后生成一条事故记录，可以撤销。',
  'manual.repair.planMeta.label': '原来的计划行',
  'manual.repair.planRisk.label': '原来的最小改动说明',
  'manual.repair.confirm.label': '原来的确认文案',
  'manual.repair.confirmNow': '现在界面上写的是「本项改动无风险」和「我承担beta版可能的风险」：前者指只删 BOM 字节、不改其他内容；后者指接受安全中心测试版本身的风险。',
  'manual.repair.wsbom': '工作区 BOM：只删开头 3 个 BOM 字节，其余逐字节不变；原文件先备份到 ~/.dsh/guard/workspace-backup-<时间>.json；修复后需要重启 DSH 才生效。',
  'manual.repair.profbom': 'profile BOM：只删 package.json 开头的 BOM，不重序列化内容；修复前请确认 DSH 已完全退出——否则宿主可能用内存里的旧状态把它写回去。',
  'manual.findings.intro': '页面标题只写后果；下面是原技术名、证据、原因和来源。',
  'manual.source': '来源：',
  'manual.origLead': '原界面上的说明文案：',
  'manual.langNote': '语言/主题原说明写着「跟随系统 / 中文 / English」「跟随系统 / 浅色 / 深色」；实际只实现了中文 / English 与浅色 / 深色，没有实现跟随系统。',
  'bg.title': '背景',
  'bg.choose': '更换',
  'bg.done': '完成',
  'bg.window': '窗边',
  'bg.midnight': '深空',
  'bg.dusk': '暮色',
  'bg.paper': '暖纸',
  'bg.mint': '薄荷',
  'bg.custom': '自定义图片',
  'bg.upload': '选择图片',
  'bg.replace': '更换图片',
  'bg.remove': '移除',
  'bg.sheet.lead': '换一个内置背景，或用你自己的图片。窗口怎么变都会铺满。',
  'bg.sheet.note': '图片只保存在当前浏览器里；太大的图片可能只在本次打开期间生效。',
  'bg.readFail': '这张图片读不出来，换一张试试。',
  'bg.large': '图片较大，只在本次打开期间生效（刷新后重置）。',
  'bg.manual': '背景存在浏览器里（localStorage 的 safety-hig-bg）：内置预设窗边（默认图片）/ 深空 / 暮色 / 暖纸 / 薄荷，深空等预设各带深、浅两套色；也可以上传自己的图片（data URL），只存本机浏览器，不上传。背景层是 fixed + cover，窗口或手机怎么变都铺满。程序接口：window.safetyBackground（get / setPreset / setImage / reset）。',
  'glass.title': '玻璃效果',
  'glass.material': '材质',
  'glass.liquid': '液态玻璃',
  'glass.blur': '高斯模糊',
  'glass.off': '关闭',
  'glass.blurLevel': '模糊',
  'glass.manual': '玻璃材质默认是液态玻璃，模糊默认 2px：透出背景，加饱和/亮度/对比校正、顶部镜面高光、高亮描边和内缘反光；浅色模式不加白色填充，改用清透玻璃，并用细颗粒减轻大半径模糊的色带。切到高斯模糊则只有均匀模糊；关闭后玻璃面板变成不透明纯色。模糊强度 0–60px，作用到面板、侧栏、按钮、弹窗、toast、修复操作条；滑块是填充轨道 + 圆形拇指，键盘/点击变化带过渡，拖动时 1:1 跟手。设置存 localStorage 的 safety-hig-glass。程序接口 window.safetyGlass（get / setMode / setBlur / reset）。?glass=liquid|blur|off&blur=24 可深链。',

  'nav.plugins': '插件',
  'pl.sub': '用户插件与插件市场。插件运行在本机，只读体检；只安装可信来源。',
  'pl.installed': '已安装插件',
  'pl.empty': '还没有用户插件',
  'pl.copyDir': '复制目录',
  'pl.dir': '插件目录',
  'pl.reload': '重新加载',
  'pl.reloaded': '已重新加载',
  'pl.type.js': 'JS',
  'pl.type.cli': 'CLI',
  'pl.enabled': '已启用',
  'pl.disabled': '已禁用',
  'pl.invalid': '无效',
  'pl.uninstall': '卸载',
  'pl.findings': '{n} 条发现',
  'pl.market': '插件市场',
  'pl.market.sub': '安装社区 / 示例插件；远程优先，离线回退随包。',
  'pl.market.refresh': '刷新',
  'pl.market.loading': '加载市场…',
  'pl.market.error': '市场加载失败：{error}',
  'pl.market.source.remote': '远程',
  'pl.market.source.bundled': '随包',
  'pl.market.source.none': '不可用',
  'pl.market.unreachable': '远程不可达，显示随包市场',
  'pl.market.none': '市场里没有插件',
  'pl.market.install': '安装',
  'pl.market.installed': '已安装',
  'pl.market.risk.low': '低风险',
  'pl.market.risk.medium': '中风险',
  'pl.market.risk.high': '高风险',
  'pl.installTitle': '安装插件：{name}？',
  'pl.installBody': '插件会在本机运行代码 / 命令，只安装可信来源。',
  'pl.installConfirm': '我确认安装这个插件',
  'pl.installDone': '已安装：{id}',
  'pl.installBusy': '安装中…',
  'pl.uninstallTitle': '卸载插件：{name}？',
  'pl.uninstallBody': '移到插件回收站，不物理删除。',
  'pl.uninstallDone': '已卸载：{id}',
  'pl.toggleDone': '{state}：{name}',
  'pl.error': '插件操作失败：{error}',
  'pl.liveOnly': '插件功能需要本地服务',
  'pl.from.bundled': '随包',
  'pl.from.market': '远程',
  'pl.from.local': '本地',
  'pl.hint': '也可以手动放到插件目录，再重新加载。',
  'pl.fetchError': '读取插件失败：{error}',
})
Object.assign(I18N.en, {
  'preview.badge': 'Preview',
  'live.badge': 'LIVE',
  'live.footer': 'live · local DSH data',
  'manual.preview.live': 'Connected to local DSH: status, findings, backups, update and autosave come from the local service; write actions call local APIs after confirmation.',
  'dsh.stopped': 'DSH not running',
  'as.title': 'Autosave',
  'set.keep.v': '7 snapshots',
  'nav.home': 'Overview',
  'scan.ready': 'Ready to scan',
  'scan.failed': 'Scan failed',
  'scan.failed.sub': 'The scan did not finish. Try again.',
  'scan.failedToast': 'Scan failed. Try again.',
  'scan.res.fail': 'Failed',
  'scan.res.skipped': 'Not checked',
  'manual.scan.failed': 'On failure the progress stops at the current percentage, the bar turns red, the failed check shows a cross and unfinished checks say "Not checked". It does not enter the finished state and never shows the completion toast. You can run the scan again. In this preview use ?scanFail=1 to fail the 4th check (session logs), or ?scanFail=config for a specific check; if checks do not finish within 8 seconds, a watchdog fails the scan.',
  'scan.empty': 'No scan results yet.',
  'fix.sub.short': '{n} repairable',
  'plan.risk': 'No risk from this change',
  'plan.confirm': 'I accept the risks of this beta',
  'plan.done': 'Fixed {n} item(s)',
  'rec.deleteOk': 'Moved to trash: {id}',
  'ignored.ignored': 'Ignored',
  'up.installConfirm': 'The app will restart after the update.',
  'up.rollback': 'Roll back',
  'up.rollbackTo': 'Roll back to v{version}',
  'up.rollbackTitle': 'Roll back',
  'up.rollbackConfirm': 'This will roll back to v{version}; the previous installer will replace the current version.',
  'up.rollbackCheck': 'I confirm rolling back to the older version',
  'up.rollbackBusy': 'Rolling back…',
  'up.rollbackStarted': 'Started the v{version} rollback installer',
  'up.rollbackNone': 'No previous version is available to roll back to',
  'rec.deleteBody': 'The snapshot moves to the trash and can be recovered later.',
  'set.version.v': '{v}',
  'fix.list': 'Repairable items',
  'f.wsbom.title': 'Workspace cannot open',
  'f.profbom.title': 'Startup config is damaged',
  'f.compat.title': '2 plugins are incompatible with this version',
  'f.silent.title': '1 plugin did not load',
  'f.secrets.title': 'Backup contains plaintext credentials',
  'prot.switches': 'Protection switches',
  'scan.res.plugins': 'Plugins',
  'scan.res.config': 'Config',
  'scan.res.backups': 'Backups',
  'scan.res.providers': 'Providers',
  'tool.list': 'Discovered adapters',
  'set.lang.v': 'Chinese / English',
  'set.theme.v': 'Light / Dark',
  'ov.status': 'Security status',
  'ov.backup': 'Backups',
  'ov.backup.n': '{n}',
  'ov.providers': 'Providers',
  'ov.ring.label': 'protection on',
  'fix.dock': '{n} selected',
  'scan.checks': 'Checks',
  'scan.pending': 'Pending',
  'set.storage': 'Storage',
  'set.appearance': 'Appearance',
  'set.about': 'About',
  'ui.version': 'Interface version',
  'ui.classic': 'Classic',
  'ui.new': 'Liquid Glass',
  'ui.tip': 'The new UI is currently a Liquid Glass design preview (sample data, no Plugins page). Switch to Classic for the live-data interface.',
  'ui.tip.live': 'The new UI is the Liquid Glass interface; it is showing local DSH data.',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'up.notes.mock': '· Safer repair previews: atomic backup before writing\n· Autosave work mode now keeps incremental snapshots\n· Fixed BOM detection false positives with Windows line endings',
  'manual.title': 'Technical manual',
  'manual.open': 'Open',
  'manual.openTip': 'Open technical manual',
  'manual.close': 'Close',
  'manual.lead': 'The interface gives the conclusion; the details behind it are here.',
  'manual.sec.preview': 'Preview boundary',
  'manual.sec.preview.live': 'Live mode',
  'manual.sec.repair': 'Repair flow',
  'manual.sec.findings': 'Findings in full',
  'manual.sec.scan': 'Scan',
  'manual.sec.fix': 'Repair & providers',
  'manual.sec.protect': 'Protection, autosave, updates',
  'manual.sec.recover': 'Backup & recovery',
  'manual.sec.settings': 'Toolbox & settings',
  'manual.preview': 'This is a static preview: all data is fake, there is no DSH backend, no disk writes, and no network. Every "apply" only changes in-memory state for this page and shows a toast. Auto-update and autosave were live-only in the standalone version; here they are shown with fake data. It does not connect to /api/state and does not call any provider CLI. Copying commands uses the browser clipboard, which may be restricted when opened via file://.',
  'manual.repair.intro': 'Pick items → preview → confirm → apply. Applying creates an incident record that can be undone.',
  'manual.repair.planMeta.label': 'The old plan line',
  'manual.repair.planRisk.label': 'The old minimal-change note',
  'manual.repair.confirm.label': 'The old confirmation label',
  'manual.repair.confirmNow': 'The interface now says "No risk from this change" and "I accept the risks of this beta": the former means only BOM bytes are removed and nothing else changes; the latter means accepting the risks of the beta product itself.',
  'manual.repair.wsbom': 'Workspace BOM: removes only the leading 3 bytes; every other byte stays identical; the original is backed up to ~/.dsh/guard/workspace-backup-<time>.json; restart DSH after the fix.',
  'manual.repair.profbom': 'Profile BOM: removes only the BOM from package.json; no re-serialization. Make sure DSH is fully quit first — otherwise the host may rewrite the file from its in-memory state.',
  'manual.findings.intro': 'The page title states the consequence; below are the old technical name, evidence, cause and source.',
  'manual.source': 'Source: ',
  'manual.origLead': 'Original explanatory copy:',
  'manual.langNote': 'The old language/theme notes said "follow system / 中文 / English" and "follow system / light / dark"; only Chinese / English and light / dark are actually implemented. Follow-system is not implemented.',
  'bg.title': 'Background',
  'bg.choose': 'Change',
  'bg.done': 'Done',
  'bg.window': 'Window',
  'bg.midnight': 'Midnight',
  'bg.dusk': 'Dusk',
  'bg.paper': 'Warm paper',
  'bg.mint': 'Mint',
  'bg.custom': 'Custom image',
  'bg.upload': 'Choose image',
  'bg.replace': 'Replace image',
  'bg.remove': 'Remove',
  'bg.sheet.lead': 'Pick a built-in background or use your own image. It fills the window at any size.',
  'bg.sheet.note': 'Images stay in this browser only; very large images may last for this session.',
  'bg.readFail': 'That image could not be read. Try another one.',
  'bg.large': 'Large image: applied for this session only (reset on refresh).',
  'bg.manual': 'The background is stored in this browser (localStorage key safety-hig-bg). Built-in presets: Window (default image) / Midnight / Dusk / Warm paper / Mint; the gradient presets have dark and light variants. You can also upload your own image (data URL); it stays in this browser and is never uploaded. The layer is fixed + cover, so it fills the window or phone at any size. Programmatic API: window.safetyBackground (get / setPreset / setImage / reset).',
  'glass.title': 'Glass',
  'glass.material': 'Material',
  'glass.liquid': 'Liquid Glass',
  'glass.blur': 'Gaussian blur',
  'glass.off': 'Off',
  'glass.blurLevel': 'Blur',
  'glass.manual': 'The default material is Liquid Glass with a 2 px default blur: it lets the background through and adds saturation, brightness/contrast correction, a top specular highlight, a bright rim and inner edge light. In light mode there is no white fill: clear glass is used, with fine grain to reduce banding at large blur radii. Gaussian blur gives flat blur only. Off makes glass panels opaque. Blur 0–60 px applies to panels, sidebar, buttons, modal, toast and the fix action bar. The slider is a filled rail plus a round thumb; keyboard/click changes are animated and dragging tracks 1:1. Stored in localStorage key safety-hig-glass. Programmatic API: window.safetyGlass (get / setMode / setBlur / reset). Deep link: ?glass=liquid|blur|off&blur=24.',
  'nav.plugins': 'Plugins',
  'pl.sub': 'User plugins and marketplace. Plugins run locally and scan read-only; install only trusted sources.',
  'pl.installed': 'Installed plugins',
  'pl.empty': 'No user plugins installed',
  'pl.copyDir': 'Copy path',
  'pl.dir': 'Plugin directory',
  'pl.reload': 'Reload',
  'pl.reloaded': 'Plugins reloaded',
  'pl.type.js': 'JS',
  'pl.type.cli': 'CLI',
  'pl.enabled': 'Enabled',
  'pl.disabled': 'Disabled',
  'pl.invalid': 'Invalid',
  'pl.uninstall': 'Uninstall',
  'pl.findings': '{n} finding(s)',
  'pl.market': 'Plugin marketplace',
  'pl.market.sub': 'Install community / example plugins; remote first, bundled fallback.',
  'pl.market.refresh': 'Refresh',
  'pl.market.loading': 'Loading market…',
  'pl.market.error': 'Market failed: {error}',
  'pl.market.source.remote': 'Remote',
  'pl.market.source.bundled': 'Bundled',
  'pl.market.source.none': 'Unavailable',
  'pl.market.unreachable': 'Remote unreachable; showing bundled market',
  'pl.market.none': 'Marketplace is empty',
  'pl.market.install': 'Install',
  'pl.market.installed': 'Installed',
  'pl.market.risk.low': 'Low risk',
  'pl.market.risk.medium': 'Medium risk',
  'pl.market.risk.high': 'High risk',
  'pl.installTitle': 'Install plugin: {name}?',
  'pl.installBody': 'The plugin runs code / commands locally; install only trusted sources.',
  'pl.installConfirm': 'I confirm installing this plugin',
  'pl.installDone': 'Installed: {id}',
  'pl.installBusy': 'Installing…',
  'pl.uninstallTitle': 'Uninstall plugin: {name}?',
  'pl.uninstallBody': 'Moved to plugin trash, not deleted.',
  'pl.uninstallDone': 'Uninstalled: {id}',
  'pl.toggleDone': '{state}: {name}',
  'pl.error': 'Plugin operation failed: {error}',
  'pl.liveOnly': 'Plugins need the local service',
  'pl.from.bundled': 'bundled',
  'pl.from.market': 'remote',
  'pl.from.local': 'local',
  'pl.hint': 'You can also drop it into the plugin directory and reload.',
  'pl.fetchError': 'Failed to read plugins: {error}',

})

/* ── 图标 ─────────────────────────────────────────────── */
const ICONS = {
  shield: '<svg viewBox="0 0 24 24"><path d="M12 2.2l7.6 2.9v5.7c0 4.8-3.3 8.6-7.6 10.5-4.3-1.9-7.6-5.7-7.6-10.5V5.1z"/></svg>',
  shieldCheck: '<svg viewBox="0 0 24 24"><path d="M12 2.2l7.6 2.9v5.7c0 4.8-3.3 8.6-7.6 10.5-4.3-1.9-7.6-5.7-7.6-10.5V5.1z"/><path d="M8.4 12.1l2.5 2.5 4.7-5"/></svg>',
  scan: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.6"/><path d="M16 16l4.3 4.3"/><path d="M8 11h2l1.2-2.2 1.6 4.4 1.2-2.2h2"/></svg>',
  fix: '<svg viewBox="0 0 24 24"><path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L3.8 17.2a1.6 1.6 0 0 0 2.3 2.3l5.5-5.5a4 4 0 0 0 5.2-5.2l-2.5 2.5-2.3-.5-.5-2.3z"/></svg>',
  protect: '<svg viewBox="0 0 24 24"><path d="M12 2.2l7.6 2.9v5.7c0 4.8-3.3 8.6-7.6 10.5-4.3-1.9-7.6-5.7-7.6-10.5V5.1z"/><path d="M12 7.5v6"/><circle cx="12" cy="16.5" r=".6" fill="currentColor" stroke="none"/></svg>',
  recover: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5"/><path d="M4 4.5v4h4"/><path d="M12 8v4.5l3 1.8"/></svg>',
  toolbox: '<svg viewBox="0 0 24 24"><rect x="3.2" y="7.4" width="17.6" height="12" rx="2.2"/><path d="M8.5 7.4V5.6A2.1 2.1 0 0 1 10.6 3.5h2.8a2.1 2.1 0 0 1 2.1 2.1v1.8"/><path d="M3.4 12.6h17.2"/><path d="M9.8 12.6v1.7h4.4v-1.7"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M19.1 13.5a7.6 7.6 0 0 0 0-3l2-1.5-1.9-3.3-2.4.9a7.6 7.6 0 0 0-2.6-1.5L13.9 2h-3.8l-.3 2.6a7.6 7.6 0 0 0-2.6 1.5l-2.4-.9L2.9 9l2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 1.9 3.3 2.4-.9a7.6 7.6 0 0 0 2.6 1.5l.3 2.6h3.8l.3-2.6a7.6 7.6 0 0 0 2.6-1.5l2.4.9 1.9-3.3z"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 3.2l9.4 16.3H2.6z"/><path d="M12 9.5v5"/><circle cx="12" cy="17.2" r=".7" fill="currentColor" stroke="none"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".7" fill="currentColor" stroke="none"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 1 2.9 6.6"/><path d="M3 4.5V9h4.5"/></svg>',
  box: '<svg viewBox="0 0 24 24"><path d="M12 2.8l8.4 4.6v9.2L12 21.2l-8.4-4.6V7.4z"/><path d="M3.8 7.4L12 12l8.2-4.6"/><path d="M12 12v9.2"/></svg>',
  plate: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3.4v2.2M12 18.4v2.2M3.4 12h2.2M18.4 12h2.2"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M3.4 7.6a2 2 0 0 1 2-2h4l2 2h7.2a2 2 0 0 1 2 2v7.8a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2z"/></svg>',
  wall: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="9.5" r="1.4"/><path d="M4 17l5-4 4 3 3-2 4 3"/></svg>',
  drop: '<svg viewBox="0 0 24 24"><path d="M12 3.2c3.2 3.8 5.6 6.6 5.6 10a5.6 5.6 0 0 1-11.2 0c0-3.4 2.4-6.2 5.6-10z"/></svg>',
  blur: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/></svg>',
}

/* ── 状态（全部是假数据） ─────────────────────────────── */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v } catch { return d } },
  set(k, v) { try { localStorage.setItem(k, v) } catch { /* 预览页 */ } },
}

const BG_PRESETS = ['window', 'midnight', 'dusk', 'paper', 'mint']
const DEFAULT_BG = { type: 'preset', preset: 'window' }
function readBg() {
  try {
    const raw = store.get('safety-hig-bg', '')
    if (raw) {
      const b = JSON.parse(raw)
      if (b && b.type === 'preset' && BG_PRESETS.includes(b.preset)) return { type: 'preset', preset: b.preset }
      if (b && b.type === 'image' && typeof b.image === 'string' && b.image.startsWith('data:image/')) return { type: 'image', image: b.image }
    }
  } catch { /* 回落到默认背景 */ }
  return { ...DEFAULT_BG }
}

const GLASS_MODES = ['liquid', 'blur', 'off']
const DEFAULT_GLASS = { mode: 'liquid', blur: 2 }
function readGlass() {
  try {
    const raw = store.get('safety-hig-glass', '')
    if (raw) {
      const g = JSON.parse(raw)
      const mode = g && GLASS_MODES.includes(g.mode) ? g.mode : DEFAULT_GLASS.mode
      const blur = g && Number.isFinite(Number(g.blur)) ? Math.max(0, Math.min(60, Number(g.blur))) : DEFAULT_GLASS.blur
      return { mode, blur }
    }
  } catch { /* 回落默认 */ }
  return { ...DEFAULT_GLASS }
}

const state = {
  lang: store.get('safety-hig-lang', 'zh') === 'en' ? 'en' : 'zh',
  theme: store.get('safety-hig-theme', 'light') === 'dark' ? 'dark' : 'light',
  bg: readBg(),
  glass: readGlass(),
  tab: 'home',
  live: false,
  version: null,
  home: null,
  profile: null,
  host: null,
  plugins: null,
  market: null,
  marketLoading: false,
  dshRunning: false,
  dshLaunching: false,
  ignoringAll: false,
  checkedAt: new Date('2026-12-16T02:57:00+08:00'),
  scan: { running: false, done: false, failed: false, progress: 0, checks: [] },
  findings: [
    { id: 'wsbom', sev: 'bad', source: 'builtin', fixable: true, plan: 'wsbom' },
    { id: 'profbom', sev: 'warn', source: 'builtin', fixable: true, plan: 'profbom' },
    { id: 'compat', sev: 'warn', source: 'health', fixable: false },
    { id: 'silent', sev: 'info', source: 'builtin', fixable: false },
    { id: 'secrets', sev: 'warn', source: 'builtin', fixable: false },
  ],
  ignored: [],
  updateChecking: false,
  updateDownloading: false,
  updateRollbackBusy: false,
  update: {
    current: '0.5.0-beta.1',
    settings: { autoCheck: true, allowPrerelease: false, autoDownload: true },
    downloaded: null,
    result: {
      checkedAt: '2026-12-16T02:30:00+08:00',
      hasUpdate: true,
      latest: {
        version: '0.5.1',
        notes: '',
        asset: { name: 'DSH-Safety-Center-0.5.1.AppImage', size: 88.4 * 1048576 },
        htmlUrl: 'https://github.com/harm-m422/dsh-safety-center/releases',
      },
    },
  },
  autosaveBusy: false,
  autosave: {
    settings: { enabled: true, includeWorkspaceFiles: true, intervalMinutes: 10, keep: 3 },
    snapshots: [
      { at: '2026-12-16T02:00:00+08:00' },
      { at: '2026-12-15T22:00:00+08:00' },
    ],
    status: { last: { at: '2026-12-16T02:00:00+08:00' } },
    result: null,
  },
  plans: {
    wsbom: { id: 'plan-7c3e-ws', path: '~/.dsh/storages/workspace.json' },
    profbom: { id: 'plan-b2a1-profile', path: '~/.dsh/profiles/web/package.json' },
  },
  selected: { wsbom: true, profbom: true },
  protection: [
    { id: 'preflight', on: true },
    { id: 'autobackup', on: true },
    { id: 'autobom', on: true },
    { id: 'silent', on: true },
    { id: 'autorepair', on: false },
    { id: 'routeguard', on: true, locked: true },
  ],
  providers: [
    { id: 'dsh-plugin-health', version: '3.4.0', status: 'ok', caps: ['doctor', 'repair', 'allow-version', 'quarantine'], cmd: 'dsh-health doctor --json' },
    { id: 'dsh-rescue-guard', version: '0.9.2', status: 'ok', caps: ['diagnose', 'repair', 'undo', 'cookies', 'preset'], cmd: 'dsh-rescue diagnose --json' },
    { id: 'dsh-doctor', version: '0.4.3', status: 'missing', caps: ['scan', 'recover', 'checkpoint'], cmd: 'dsh-doctor --help' },
    { id: 'dsh-session-health', version: '0.6.0', status: 'drift', caps: ['scan'], cmd: 'node …/bin/session-health.mjs' },
  ],
  backups: [
    { id: '20261216-023500-before-repair', reason: 'before-repair', at: '2026-12-16T02:35:00+08:00', files: 248, mb: 10.4, status: 'ok', creds: true },
    { id: '20261215-220000-auto', reason: 'auto', at: '2026-12-15T22:00:00+08:00', files: 243, mb: 10.1, status: 'ok', creds: true },
    { id: '20261214-220000-auto', reason: 'auto', at: '2026-12-14T22:00:00+08:00', files: 241, mb: 10.0, status: 'warn', creds: false },
  ],
  incidents: [
    { id: 'inc-20261215-1', at: '2026-12-15T21:40:00+08:00', titleKey: 'f.wsbom.title', result: 'ok' },
  ],
}

const $ = (sel, root = document) => root.querySelector(sel)
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

function t(key, vars) {
  const dict = I18N[state.lang] || I18N.zh
  let text = dict[key] ?? I18N.zh[key] ?? key
  if (vars) for (const k of Object.keys(vars)) text = text.split('{' + k + '}').join(String(vars[k]))
  return text
}
function orig(key, vars) {
  const o = ORIG[state.lang] || ORIG.zh
  let text = o[key] != null ? o[key] : t(key)
  if (vars) for (const k of Object.keys(vars)) text = text.split('{' + k + '}').join(String(vars[k]))
  return text
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}
function fmtTime(d) {
  const date = d instanceof Date ? d : new Date(d)
  try {
    return new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en-US', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(date)
  } catch { return date.toISOString().slice(5, 16).replace('T', ' ') }
}
const counts = () => {
  const e = state.findings.filter((f) => f.sev === 'bad').length
  const w = state.findings.filter((f) => f.sev === 'warn').length
  const i = state.findings.filter((f) => f.sev === 'info').length
  const fixable = state.findings.filter((f) => f.fixable).length
  return { e, w, i, total: state.findings.length, fixable }
}
const protOn = () => state.protection.filter((p) => p.on).length
function dshStatusText() {
  if (state.dshLaunching) return t('hero.dshLaunching')
  if (state.dshRunning === true) return t('dsh.running')
  return t('dsh.stopped')
}
const stCls = { ok: 'ok', missing: 'dim', drift: 'warn', error: 'bad' }
const PROT_META = {
  preflight: ['shieldCheck', 'green'],
  autobackup: ['recover', 'blue'],
  autobom: ['fix', 'orange'],
  silent: ['info', 'violet'],
  autorepair: ['fix', 'orange'],
  routeguard: ['protect', 'green'],
}

/* ── 导航 / 视图元数据 ───────────────────────────────── */
const TABS = [
  ['home', 'shield', 'nav.home'],
  ['scan', 'scan', 'nav.scan'],
  ['fix', 'fix', 'nav.fix'],
  ['protect', 'protect', 'nav.protect'],
  ['recover', 'recover', 'nav.recover'],
  ['plugins', 'box', 'nav.plugins'],
  ['toolbox', 'toolbox', 'nav.toolbox'],
  ['settings', 'gear', 'nav.settings'],
]
const VIEW_META = {
  home: { title: 'nav.home', sub: () => t('scan.last', { time: fmtTime(state.checkedAt) }) },
  scan: { title: 'scan.title', sub: () => '' },
  fix: { title: 'fix.title', sub: () => t('fix.sub.short', { n: counts().fixable }) },
  protect: { title: 'prot.title', sub: () => '' },
  recover: { title: 'rec.title', sub: () => '' },
  plugins: { title: 'nav.plugins', sub: () => '' },
  toolbox: { title: 'tool.title', sub: () => '' },
  settings: { title: 'set.title', sub: () => '' },
}

/* ── 静态翻译 / 导航 ─────────────────────────────────── */
function translateStatic() {
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n) })
  const pill = $('#dsh-pill')
  pill.classList.toggle('on', state.dshRunning === true)
  pill.setAttribute('aria-label', t('hero.openDsh'))
  $('#dsh-pill-text').textContent = dshStatusText()
  const manualBtn = $('#btn-manual')
  manualBtn.setAttribute('aria-label', t('manual.openTip'))
  manualBtn.textContent = t(state.live ? 'live.footer' : 'foot.right')
  const brandSub = document.querySelector('.brand-sub')
  if (brandSub) brandSub.textContent = t(state.live ? 'live.badge' : 'preview.badge')
  document.title = t('app') + ' · ' + t(state.live ? 'live.badge' : 'preview.badge')
}

function navBadges() {
  const c = counts()
  const okP = state.providers.filter((p) => p.status === 'ok').length
  return {
    home: '',
    scan: state.scan.done ? `<span class="nb">${c.total}</span>` : '',
    fix: c.fixable ? `<span class="nb ${c.e ? 'bad' : 'warn'}">${c.fixable}</span>` : '',
    protect: '',
    recover: state.backups.length ? `<span class="nb">${state.backups.length}</span>` : '',
    plugins: state.plugins && state.plugins.installed && state.plugins.installed.length ? `<span class="nb">${state.plugins.installed.length}</span>` : '',
    toolbox: `<span class="nb ${okP ? 'ok' : ''}">${okP}/${state.providers.length}</span>`,
    settings: '',
  }
}
function renderNav() {
  const nb = navBadges()
  $('#nav').innerHTML = TABS.map(([id, icon, key]) => {
    const sep = id === 'settings' ? '<div class="nav-sep"></div>' : ''
    return sep + `<button class="nav-item ${state.tab === id ? 'active' : ''}" role="tab" aria-selected="${state.tab === id}" data-tab="${id}">
      <span class="nav-ico">${ICONS[icon]}</span>
      <span class="nav-text">${esc(t(key))}</span>${nb[id] || ''}
    </button>`
  }).join('')
  $('#tabbar').innerHTML = TABS.map(([id, icon, key]) => `
    <button class="tb-item ${state.tab === id ? 'active' : ''}" role="tab" aria-selected="${state.tab === id}" data-tab="${id}">
      ${ICONS[icon]}<span>${esc(t(key))}</span>
    </button>`).join('')
}

/* ── 风险行 ─────────────────────────────────────────── */
function findingTip(f) {
  const ev = f.ev || t('f.' + f.id + '.ev')
  const tipKey = 'f.' + f.id + '.tip'
  const tip = f.tip || (I18N[state.lang] && I18N[state.lang][tipKey]) || (I18N.zh && I18N.zh[tipKey]) || f.hint || ''
  const srcKey = 'src.' + f.source
  const srcLabel = (I18N[state.lang] && I18N[state.lang][srcKey]) || (I18N.zh && I18N.zh[srcKey]) || f.source
  return [ev, srcLabel, tip].filter(Boolean).join('\n')
}
function riskRow(f) {
  const sevCls = f.sev === 'bad' ? 'bad' : f.sev
  const title = f.title || t('f.' + f.id + '.title')
  const tip = findingTip(f)
  const canIgnore = state.live ? !!(f.key && !(f.fixable && f.plan)) : !(f.fixable && f.plan)
  let acts = ''
  if (f.fixable && f.plan) {
    acts = `<button class="btn sm" data-act="preview-plan" data-plan="${esc(f.plan)}">${esc(t('f.btn.preview'))}</button>`
  } else if (f.source !== 'builtin') {
    acts = `<button class="btn sm" data-tab-jump="toolbox">${esc(t('f.btn.provider'))}</button>`
  } else {
    acts = `<span class="hint">${esc(t('f.btn.none'))}</span>`
  }
  if (canIgnore) {
    acts += `<button class="btn sm ghost" data-act="ignore-finding" data-key="${esc(state.live ? (f.key || f.id) : f.id)}">${esc(t('f.btn.ignore'))}</button>`
  }
  const ico = f.sev === 'info' ? ICONS.info : ICONS.alert
  return `
    <div class="risk">
      <span class="risk-ico ${sevCls}">${ico}</span>
      <div class="risk-main" data-tip="${esc(tip)}">
        <div class="risk-t">${esc(title)}</div>
        <div class="risk-m"><span class="badge ${sevCls}">${esc(t('sev.' + f.sev))}</span></div>
      </div>
      <div class="risk-acts">${acts}</div>
    </div>`
}

function emptyHtml(text, icon = 'box') {
  return `<div class="empty">${ICONS[icon]}<span>${esc(text)}</span></div>`
}

/* ── 总览 ───────────────────────────────────────────── */
function arc(r, pct, cls) {
  const c = 2 * Math.PI * r
  const off = c * (1 - Math.max(0, Math.min(1, pct)))
  return `<circle class="arc ${cls}" cx="110" cy="110" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" style="--ring-c:${c.toFixed(1)}px;--ring-off:${off.toFixed(1)}px"/>`
}
function renderHome() {
  const c = counts()
  const other = c.total - c.fixable
  const ok = c.total === 0
  const cls = c.fixable > 0 || c.total > 0 ? 'warn' : 'ok'
  const title = c.fixable > 0
    ? `${esc(t('home.riskPrefix'))} <span class="hero-num">${c.fixable}</span> ${esc(t('home.riskSuffix'))}`
    : c.total > 0
      ? `<span class="hero-num">${c.total}</span> ${esc(t('home.reviewSuffix'))}`
      : `<span class="hero-ok"><span class="hero-ok-ico">${ICONS.check}</span>${esc(t('home.ok'))}</span>`
  const on = protOn()
  const totalProt = state.protection.length
  const okP = state.providers.filter((p) => p.status === 'ok').length
  const pctP = totalProt ? on / totalProt : 0
  const pctB = Math.min(state.backups.length, 3) / 3
  const pctV = state.providers.length ? okP / state.providers.length : 0
  const top = state.findings.slice(0, 3)
  const launchLabel = state.dshLaunching ? t('hero.dshLaunching') : t('hero.openDsh')

  const seal = `
    <div class="seal-side">
      <div class="seal" aria-hidden="true">
        <svg class="seal-svg" viewBox="0 0 220 220">
          <circle class="track" cx="110" cy="110" r="92"/>
          <circle class="track" cx="110" cy="110" r="74"/>
          <circle class="track" cx="110" cy="110" r="56"/>
          ${arc(92, pctP, 'a1')}${arc(74, pctB, 'a2')}${arc(56, pctV, 'a3')}
        </svg>
        <div class="seal-center">
          ${on === totalProt ? ICONS.shieldCheck : ICONS.shield}
          <div class="seal-ratio">${on}/${totalProt}</div>
          <div class="seal-label">${esc(t('ov.ring.label'))}</div>
        </div>
      </div>
      <ul class="seal-legend">
        <li><button class="seal-leg" type="button" data-tab-jump="protect"><i class="a1"></i>${esc(t('tile.protect'))} ${on}/${totalProt}</button></li>
        <li><button class="seal-leg" type="button" data-tab-jump="recover"><i class="a2"></i>${esc(t('ov.backup'))} ${esc(t('ov.backup.n', { n: state.backups.length }))}</button></li>
        <li><button class="seal-leg" type="button" data-tab-jump="toolbox"><i class="a3"></i>${esc(t('ov.providers'))} ${okP}/${state.providers.length}</button></li>
      </ul>
    </div>`

  return `
    <section class="hero glass ${ok ? 'ok' : ''}">
      <div class="hero-copy">
        <span class="hero-eyebrow"><span class="dot ${ok ? 'ok' : 'warn'}"></span>${esc(t('ov.status'))}</span>
        <h2 class="hero-title">${title}</h2>
        ${c.fixable > 0 && other > 0 ? `<p class="hero-sub">${esc(t('home.riskOther', { w: other }))}</p>` : ''}
        <div class="hero-actions">
          ${c.fixable > 0
            ? `<button class="btn primary big" data-act="fix-all">${esc(t('home.fixAll', { n: c.fixable }))}</button>`
            : c.total > 0
              ? `<button class="btn primary big" data-act="ignore-all" ${state.ignoringAll ? 'disabled' : ''}>${state.ignoringAll ? `<span class="spinner"></span> ${esc(t('home.ignoreAllDoing'))}` : esc(t('home.ignoreAll'))}</button>`
              : `<button class="btn primary big" data-act="go-scan">${esc(t('home.selfCheck'))}</button>`}
          ${c.total > 0 ? `<button class="btn big" data-act="go-scan">${esc(t('home.scanNow'))}</button>` : ''}
          <button class="btn ghost big" data-act="launch-dsh" ${state.dshLaunching ? 'disabled' : ''}>${esc(launchLabel)}</button>
          <button class="btn ghost" data-tab-jump="scan">${esc(t('home.viewAll'))}</button>
        </div>
      </div>
      ${seal}
    </section>

    ${updateBannerHtml()}

    <div class="bento">
      <section class="panel glass">
        <div class="section-head">
          <div class="section-title">${esc(t('home.todo'))}</div>
          <div class="section-actions">
            ${state.ignored.length ? `<button class="btn sm ghost" data-act="manage-ignored">${esc(t('ignored.manage', { n: state.ignored.length }))}</button>` : ''}
            <button class="btn sm ghost" data-tab-jump="scan">${esc(t('home.viewAll'))}</button>
          </div>
        </div>
        <div class="list">
          ${top.length === 0 ? emptyHtml(t('home.todo.empty'), 'shieldCheck') : top.map(riskRow).join('')}
        </div>
      </section>

      <div class="stack">
        <section class="panel glass">
          <div class="section-head">
            <div class="section-title">${esc(t('home.protect'))} <span class="badge ${on === totalProt ? 'ok' : 'warn'}">${esc(t('home.protect.d', { on, total: totalProt }))}</span></div>
            <button class="btn sm ghost" data-tab-jump="protect">${esc(t('home.all'))}</button>
          </div>
          <div class="list">
            ${state.protection.map((p) => `
              <div class="prow">
                <span class="dot ${p.on ? 'ok' : ''}"></span>
                <span class="prow-name">${esc(t('prot.' + p.id))}</span>
                ${p.locked ? `<span class="badge dim">${esc(t('prot.locked'))}</span>` : ''}
                <button class="switch ${p.on ? 'on' : ''}" role="switch" aria-checked="${!!p.on}" aria-label="${esc(t('prot.' + p.id))}" data-toggle="${p.id}" ${p.locked ? 'disabled' : ''}><span class="knob"></span></button>
              </div>`).join('')}
          </div>
        </section>

        <section class="panel glass">
          <div class="section-head">
            <div class="section-title">${esc(t('home.recent'))}</div>
            <button class="btn sm ghost" data-tab-jump="recover">${esc(t('home.all'))}</button>
          </div>
          ${state.incidents.length === 0 ? emptyHtml(t('home.recent.empty'), 'recover') : `<div class="list">
            ${state.incidents.slice(0, 3).map((i) => `
              <div class="inc">
                <span class="inc-ico">${ICONS.check}</span>
                <div class="inc-main"><div class="inc-t">${esc(t(i.titleKey))}</div><div class="inc-e">${esc(fmtTime(i.at))}</div></div>
                <span class="badge ok">${esc(t('rec.status.ok'))}</span>
              </div>`).join('')}
          </div>`}
        </section>
      </div>
    </div>`
}

/* ── 查杀体检 ───────────────────────────────────────── */
const SCAN_CHECKS = ['plugins', 'config', 'workspace', 'sessions', 'backups', 'providers']
let scanShown = 0
let scanRaf = 0
let scanWatch = 0
function renderScan() {
  const c = counts()
  const running = state.scan.running
  const done = state.scan.done
  const checks = state.scan.checks.length ? state.scan.checks : SCAN_CHECKS.map((k) => ({ key: k, done: !!state.scan.done, failed: !!state.scan.failed }))
  const fillPct = running ? scanShown : (state.scan.progress || 0)
  const pct = Math.round(fillPct)
  const failed = !running && !done && !!state.scan.failed
  const title = running ? t('scan.running') : done ? t('scan.done') : failed ? t('scan.failed') : t('scan.ready')
  const sub = running ? t('scan.running.sub') : done ? t('scan.done.sub', { n: c.total, e: c.e, w: c.w, i: c.i }) : failed ? t('scan.failed.sub') : t('scan.empty')
  const stateText = running ? t('scan.running') : done ? t('scan.done') : failed ? t('scan.failed') : t('scan.pending')
  const actions = running
    ? `<button class="btn big" disabled><span class="spinner"></span>${esc(t('scan.running'))}</button>`
    : done
      ? `<button class="btn primary big" data-tab-jump="fix">${esc(t('scan.viewFix'))}</button>
         <button class="btn big" data-act="scan-again">${esc(t('scan.again'))}</button>`
      : failed
        ? `<button class="btn primary big" data-act="scan-again">${esc(t('scan.again'))}</button>`
        : `<button class="btn primary big" data-act="scan-again">${esc(t('scan.start'))}</button>`
  const doneCount = checks.filter((x) => x.done).length

  return `
    <section class="scan-hero glass ${failed ? 'failed' : ''}">
      <div class="scan-head">
        <div class="scan-copy">
          <div class="scan-title">${esc(title)}</div>
          <div class="scan-sub">${esc(sub)}</div>
        </div>
        <div class="scan-progress-num">
          <div class="scan-pct"><span id="scan-pct-num">${pct}</span><small>%</small></div>
          <div class="scan-state">${esc(stateText)}</div>
        </div>
      </div>
      <div class="scan-bar ${running ? 'running' : ''} ${failed ? 'failed' : ''}" id="scan-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(t('scan.title'))}">
        <span class="scan-bar-fill" style="width:${fillPct}%"></span>
      </div>
      <div class="scan-foot">
        <div class="scan-actions">${actions}</div>
        <div class="scan-meta">${esc(t('scan.last', { time: fmtTime(state.checkedAt) }))}</div>
      </div>
    </section>

    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('scan.checks'))} <span class="q" data-tip="${esc(t('scan.sub'))}">?</span></div>
        <span class="badge ${failed ? 'bad' : done ? 'ok' : 'dim'}" id="scan-check-count">${doneCount}/${checks.length}</span>
      </div>
      <div class="check-grid">
        ${checks.map((ch) => {
          const cls = ch.done ? 'done' : ch.failed ? 'failed' : (running ? 'pending' : '')
          const icon = ch.done ? ICONS.check : ch.failed ? ICONS.x : ''
          const res = ch.done ? t('scan.res.ok') : ch.failed ? t('scan.res.fail') : running ? '…' : failed ? t('scan.res.skipped') : t('scan.pending')
          return `
          <div class="check-item" data-check="${ch.key}">
            <span class="ci-ico ${cls}">${icon}</span>
            <span class="ci-name">${esc(t('scan.res.' + ch.key))}</span>
            <span class="ci-res">${esc(res)}</span>
          </div>`
        }).join('')}
      </div>
    </section>

    ${done ? `<section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('home.todo'))}</div>
        <div class="section-actions">
          ${state.ignored.length ? `<button class="btn sm ghost" data-act="manage-ignored">${esc(t('ignored.manage', { n: state.ignored.length }))}</button>` : ''}
        </div>
      </div>
      <div class="list">
        ${state.findings.length === 0 ? emptyHtml(t('scan.allClear'), 'shieldCheck') : state.findings.map(riskRow).join('')}
      </div>
    </section>` : ''}`
}

/* ── 待修复 ─────────────────────────────────────────── */
function renderFix() {
  const fixable = state.findings.filter((f) => f.fixable && f.plan)
  const picked = fixable.filter((f) => state.selected[f.id] !== false).length
  const rows = fixable.map((f) => {
    const sev = f.sev === 'bad' ? 'bad' : f.sev
    const title = t('f.' + f.id + '.title')
    return `
      <div class="fix-row">
        <label class="check"><input type="checkbox" data-sel="${esc(f.id)}" ${state.selected[f.id] !== false ? 'checked' : ''} aria-label="${esc(title)}"><span class="checkmark"></span></label>
        <span class="risk-ico ${sev}">${ICONS.alert}</span>
        <div class="risk-main" data-tip="${esc(findingTip(f))}">
          <div class="risk-t">${esc(title)}</div>
        </div>
        <div class="risk-acts">
          <span class="badge ${sev}">${esc(t('sev.' + f.sev))}</span>
          <button class="btn sm" data-act="preview-plan" data-plan="${esc(f.plan)}">${esc(t('f.btn.preview'))}</button>
        </div>
      </div>`
  }).join('')
  return `
    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('fix.list'))} <span class="q" data-tip="${esc(t('fix.sub'))}">?</span></div>
        <button class="btn sm ghost" data-tab-jump="toolbox">${esc(t('fix.open'))}</button>
      </div>
      <div class="list">
        ${fixable.length === 0 ? emptyHtml(t('fix.none'), 'shieldCheck') : rows}
      </div>
    </section>

    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('fix.provider'))} <span class="q" data-tip="${esc(t('fix.provider.tip'))}">?</span></div>
        <button class="btn sm ghost" data-tab-jump="toolbox">${esc(t('fix.open'))}</button>
      </div>
      <div class="list">
        <div class="prow"><span class="badge ok">${ICONS.check} ${esc(t('tool.status.ok'))}</span><span class="mono">${esc(t('fix.health'))}</span></div>
        <div class="prow"><span class="badge ok">${ICONS.check} ${esc(t('tool.status.ok'))}</span><span class="mono">${esc(t('fix.rescue'))}</span></div>
        <div class="prow"><span class="badge dim">${esc(t('tool.status.missing'))}</span><span class="mono muted">${esc(t('fix.doctor'))}</span></div>
      </div>
    </section>

    ${fixable.length ? `<div class="dock">
      <span class="dock-text">${esc(t('fix.dock', { n: picked }))}</span>
      <button class="btn primary" data-act="fix-all" ${picked === 0 ? 'disabled' : ''}>${esc(t('fix.oneClick', { n: picked }))}</button>
    </div>` : ''}`
}

/* ── 防护 ───────────────────────────────────────────── */
function renderProtect() {
  const on = protOn()
  return `
    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('prot.switches'))} <span class="q" data-tip="${esc(t('prot.sub'))}">?</span></div>
        <span class="badge ${on === state.protection.length ? 'ok' : 'warn'}">${esc(t('home.protect.d', { on, total: state.protection.length }))}</span>
      </div>
      <div class="list">
        ${state.protection.map((p) => {
          const meta = PROT_META[p.id] || ['shield', 'green']
          return `
          <div class="grow">
            <span class="g-ico ${meta[1]}">${ICONS[meta[0]] || ICONS.shield}</span>
            <div class="g-main">
              <div class="g-t">${esc(t('prot.' + p.id))} ${p.locked ? `<span class="badge dim">${esc(t('prot.locked'))}</span>` : ''}</div>
            </div>
            <button class="switch ${p.on ? 'on' : ''}" role="switch" aria-checked="${!!p.on}" aria-label="${esc(t('prot.' + p.id))}" data-toggle="${p.id}" ${p.locked ? 'disabled' : ''}><span class="knob"></span></button>
          </div>`
        }).join('')}
      </div>
    </section>

    ${autosaveCardHtml()}

    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('prot.dsh'))} <span class="q" data-tip="${esc(t('prot.dsh.tip'))}">?</span></div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="badge ${state.dshRunning === true ? 'ok' : 'dim'}" id="protect-dsh-pill"><span class="dot ${state.dshRunning === true ? 'ok' : ''}"></span><span id="protect-dsh-text">${esc(dshStatusText())}</span></span>
        ${state.live
          ? `<button class="btn sm" data-act="launch-dsh" ${state.dshRunning || state.dshLaunching ? 'disabled' : ''}>${esc(state.dshRunning ? t('dsh.running') : (state.dshLaunching ? t('hero.dshLaunching') : t('hero.openDsh')))}</button>`
          : `<button class="btn sm" data-act="toggle-dsh">${esc(state.dshRunning ? (state.lang === 'zh' ? '模拟停止' : 'Simulate stop') : (state.lang === 'zh' ? '模拟启动' : 'Simulate start'))}</button>`}
      </div>
    </section>`
}

/* ── 自动保存工作模式（预览用假数据常显） ─────────────── */
function autosaveCardHtml() {
  const a = state.autosave
  if (!a) return ''
  const cfg = a.settings || {}
  const snapshots = a.snapshots || []
  const last = (a.status && a.status.last) || snapshots[0] || null
  const busy = state.autosaveBusy
  const res = a.result
  const lastLine = last
    ? t('as.last', { time: fmtTime(last.at) }) + ' · ' + t('as.count', { n: snapshots.length })
    : t('as.none')
  const resultLine = res
    ? (res.ok === false
      ? t('as.error', { error: res.error || res.reason || 'skipped' })
      : t('as.saved', { files: res.files || 0, mb: ((res.bytesCopied || 0) / 1048576).toFixed(1) }) + (res.partial ? ' · ' + t('as.partial') : ''))
    : ''
  return `
    <section class="panel glass" id="autosave-card">
      <div class="section-head">
        <div class="section-title">${esc(t('as.title'))} <span class="q" data-tip="${esc(t('as.tip'))}">?</span></div>
        <span class="badge ${cfg.enabled ? 'ok' : 'dim'}">${esc(cfg.enabled ? t('as.on') : t('as.off'))}</span>
      </div>
      <div class="list">
        <div class="grow">
          <div class="g-main"><div class="g-t">${esc(t('as.enabled'))}</div></div>
          <button class="switch ${cfg.enabled ? 'on' : ''}" role="switch" aria-checked="${!!cfg.enabled}" aria-label="${esc(t('as.enabled'))}" data-act="as-toggle"><span class="knob"></span></button>
        </div>
        <div class="grow">
          <div class="g-main"><div class="g-t">${esc(t('as.include'))}</div></div>
          <button class="switch ${cfg.includeWorkspaceFiles ? 'on' : ''}" role="switch" aria-checked="${!!cfg.includeWorkspaceFiles}" aria-label="${esc(t('as.include'))}" data-act="as-include"><span class="knob"></span></button>
        </div>
        <div class="g-actions">
          <button class="btn sm" data-act="as-interval">${esc(t('as.interval'))}: ${esc(t('as.min', { n: cfg.intervalMinutes || 10 }))}</button>
          <button class="btn sm" data-act="as-keep">${esc(t('as.keep'))}: ${esc(t('as.keep.v', { n: cfg.keep || 3 }))}</button>
          <button class="btn sm primary" data-act="as-run" ${busy ? 'disabled' : ''}>${esc(busy ? t('as.running') : t('as.run'))}</button>
        </div>
        <div class="gnote">${esc(lastLine)}</div>
        ${resultLine ? `<div class="gnote">${esc(resultLine)}</div>` : ''}
      </div>
    </section>`
}

/* ── 自动更新卡（预览用假数据常显） ───────────────────── */
function updateCardHtml() {
  const u = state.update
  if (!u) return ''
  const cfg = u.settings || {}
  const result = u.result || null
  const latest = result && result.latest
  const hasUpdate = !!(result && result.hasUpdate === true && latest)
  const downloaded = u.downloaded
  const rollback = u.rollback && u.rollback.hasRollback === true && u.rollback.latest ? u.rollback.latest : null
  const canRollback = state.live && (!!rollback || /-/.test(String(u.current || '')))
  const busy = state.updateChecking
  const downloading = state.updateDownloading
  const rollingBack = state.updateRollbackBusy
  const sizeMb = latest && latest.asset && latest.asset.size ? (latest.asset.size / 1048576).toFixed(1) : '?'
  const status = !result
    ? t('up.never')
    : result.error
      ? t('up.error', { error: result.error })
      : hasUpdate
        ? t('up.new') + ' v' + latest.version
        : t('up.upToDate')
  const checkedAt = result && result.checkedAt ? ' · ' + t('up.lastCheck', { time: fmtTime(result.checkedAt) }) : ''
  const notes = (latest && latest.notes) || t('up.notes.mock')

  return `
    <section class="panel glass" id="update-card">
      <div class="section-head">
        <div class="section-title">${esc(t('up.title'))} <span class="q" data-tip="${esc(t('up.tip'))}">?</span></div>
        <span class="badge ${hasUpdate ? 'warn' : 'ok'}">v${esc(u.current || '')}</span>
      </div>
      <div class="list">
        <div class="grow">
          <div class="g-main"><div class="g-t">${esc(t('up.autoCheck'))}</div></div>
          <button class="switch ${cfg.autoCheck ? 'on' : ''}" role="switch" aria-checked="${!!cfg.autoCheck}" aria-label="${esc(t('up.autoCheck'))}" data-act="up-toggle-auto"><span class="knob"></span></button>
        </div>
        <div class="grow">
          <div class="g-main"><div class="g-t">${esc(t('up.allowPre'))}</div></div>
          <button class="switch ${cfg.allowPrerelease ? 'on' : ''}" role="switch" aria-checked="${!!cfg.allowPrerelease}" aria-label="${esc(t('up.allowPre'))}" data-act="up-toggle-pre"><span class="knob"></span></button>
        </div>
        <div class="grow">
          <div class="g-main"><div class="g-t">${esc(t('up.autoDownload'))}</div></div>
          <button class="switch ${cfg.autoDownload ? 'on' : ''}" role="switch" aria-checked="${!!cfg.autoDownload}" aria-label="${esc(t('up.autoDownload'))}" data-act="up-toggle-download"><span class="knob"></span></button>
        </div>
        <div class="g-actions">
          <button class="btn sm" data-act="up-check" ${busy ? 'disabled' : ''}>${esc(busy ? t('up.checking') : t('up.check'))}</button>
          ${canRollback ? `<button class="btn sm ghost" data-act="up-rollback" ${rollingBack ? 'disabled' : ''}>${esc(rollingBack ? t('up.rollbackBusy') : (rollback ? t('up.rollbackTo', { version: rollback.version }) : t('up.rollback')))}</button>` : ''}
          ${hasUpdate && !downloaded ? `<button class="btn sm primary" data-act="up-download" ${downloading ? 'disabled' : ''}>${esc(downloading ? t('up.downloading') : t('up.download'))}</button>` : ''}
          ${downloaded ? `<button class="btn sm primary" data-act="up-install">${esc(t('up.install'))}</button>` : ''}
          <button class="btn sm ghost" data-act="up-release">${esc(t('up.release'))}</button>
        </div>
        <div class="gnote">${esc(status)}${esc(checkedAt)}</div>
        ${hasUpdate ? `<div class="gnote">${esc(t('up.asset', { name: (latest.asset && latest.asset.name) || '?', size: sizeMb }))}</div>` : ''}
        ${downloaded ? `<div class="gnote">${esc(t('up.downloaded', { name: downloaded.name }))} · ${esc(t('up.verified'))}</div>` : ''}
        ${hasUpdate ? `<div class="diff"><div class="drow"><span class="muted" style="white-space:pre-wrap">${esc(String(notes).slice(0, 900))}</span></div></div>` : ''}
      </div>
    </section>`
}

function updateBannerHtml() {
  const latest = state.update && state.update.result && state.update.result.hasUpdate && state.update.result.latest
  if (!latest) return ''
  return `<div class="banner">
    <span class="badge info">${esc(t('up.new'))} v${esc(latest.version)}</span>
    <span class="banner-text">${esc(t('up.title'))}</span>
    <button class="btn sm" data-tab-jump="settings">${esc(t('nav.settings'))} →</button>
  </div>`
}

/* ── 恢复中心 ───────────────────────────────────────── */
function renderRecover() {
  const b = state.backups
  return `
    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('rec.backups'))} <span class="q" data-tip="${esc(t('rec.tipBackup'))}">?</span></div>
        <button class="btn sm primary" data-act="backup-now">${esc(t('rec.backupNow'))}</button>
      </div>
      ${b.length === 0 ? emptyHtml(t('rec.th.empty'), 'recover') : `<div class="list">
        ${b.map((x) => `
          <div class="snap">
            <div class="snap-main">
              <div class="snap-top">
                <span class="snap-id">${esc(x.id)}</span>
                <span class="snap-reason">${esc(x.reason)}</span>
                <span class="badge ${x.status === 'ok' ? 'ok' : 'warn'}">${esc(t('rec.status.' + x.status))}</span>
              </div>
              <div class="snap-meta">
                <span>${esc(fmtTime(x.at))}</span>
                <span class="n">${x.files} ${esc(state.lang === 'zh' ? '个文件' : 'files')}</span>
                <span class="n">${x.mb} MB</span>
                ${x.creds ? `<span class="badge warn" data-tip="${esc(t('rec.tipCreds'))}">${esc(t('rec.contains'))}</span>` : `<span class="hint">${esc(t('rec.noCreds'))}</span>`}
              </div>
            </div>
            <div class="snap-acts">
              <button class="btn sm" data-act="verify-backup" data-id="${esc(x.id)}">${esc(t('rec.verify'))}</button>
              <button class="btn sm" data-act="restore-preview" data-id="${esc(x.id)}">${esc(t('rec.restore'))}</button>
              <button class="btn sm danger" data-act="delete-backup" data-id="${esc(x.id)}">${esc(t('rec.delete'))}</button>
            </div>
          </div>`).join('')}
      </div>`}
    </section>

    <div class="duo">
      <section class="panel glass">
        <div class="section-head"><div class="section-title">${esc(t('rec.quarantine'))} <span class="q" data-tip="${esc(t('rec.quarantine.d'))}">?</span></div></div>
        ${emptyHtml(t('rec.quarantine.empty'), 'box')}
      </section>
      <section class="panel glass">
        <div class="section-head"><div class="section-title">${esc(t('rec.incidents'))}</div></div>
        ${state.incidents.length === 0 ? emptyHtml(t('rec.incidents.empty'), 'recover') : `<div class="list">
          ${state.incidents.map((i) => `
            <div class="inc">
              <span class="inc-ico">${ICONS.check}</span>
              <div class="inc-main"><div class="inc-t">${esc(t(i.titleKey))}</div><div class="inc-e">${esc(i.id)} · ${esc(fmtTime(i.at))}</div></div>
              <button class="btn sm" data-act="undo-incident" data-id="${esc(i.id)}">${esc(t('rec.incident.undo'))}</button>
            </div>`).join('')}
        </div>`}
      </section>
    </div>`
}

/* ── 工具箱 ─────────────────────────────────────────── */
/* ── 插件 ───────────────────────────────────────────── */
function pluginFindings (id) { return state.findings.filter((f) => f.source === id).length }
function pluginTypeLabel (type) { return t(type === 'js' ? 'pl.type.js' : 'pl.type.cli') }
function pluginSourceLabel (p) {
  if (p.installedFrom === 'bundled') return t('pl.from.bundled')
  if (p.installedFrom === 'market') return t('pl.from.market')
  return t('pl.from.local')
}
function pluginRiskLabel (risk) {
  return t('pl.market.risk.' + (['low', 'medium', 'high'].includes(risk) ? risk : 'medium'))
}

function renderPlugins () {
  if (!state.live) {
    return `<section class="panel glass">
      <div class="section-head"><div class="section-title">${esc(t('pl.installed'))} <span class="q" data-tip="${esc(t('pl.sub'))}">?</span></div></div>
      ${emptyHtml(t('pl.liveOnly'), 'box')}
    </section>`
  }
  const installed = (state.plugins && state.plugins.installed) || []
  const dir = (state.plugins && state.plugins.dir) || ''
  const market = state.market
  const entries = (market && market.entries) || []
  const installedIds = new Set(installed.map((p) => p.id))
  const installedRows = installed.length === 0
    ? emptyHtml(t('pl.empty'), 'box')
    : installed.map((p) => {
        const tip = [p.description || '', p.author || '', p.valid ? '' : (p.errors || []).join('; ')].filter(Boolean).join('\n')
        const findings = pluginFindings(p.id)
        return `
        <div class="risk">
          <span class="risk-ico ${p.valid ? (p.enabled ? 'ok' : 'info') : 'bad'}">${p.valid ? ICONS.box : ICONS.alert}</span>
          <div class="risk-main" data-tip="${esc(tip || p.id)}">
            <div class="risk-t">${esc(p.name || p.id)} <span class="chip">v${esc(p.version || '?')}</span> <span class="badge dim">${esc(pluginTypeLabel(p.type))}</span>${p.valid ? '' : ` <span class="badge bad">${esc(t('pl.invalid'))}</span>`}</div>
            <div class="risk-m"><span class="badge ${p.enabled ? 'ok' : 'dim'}">${esc(p.enabled ? t('pl.enabled') : t('pl.disabled'))}</span><span class="hint">${esc(pluginSourceLabel(p))}</span>${findings ? `<span class="hint">${esc(t('pl.findings', { n: findings }))}</span>` : ''}</div>
          </div>
          <div class="risk-acts">
            <button class="switch ${p.enabled ? 'on' : ''}" role="switch" aria-checked="${!!p.enabled}" aria-label="${esc(p.enabled ? t('pl.enabled') : t('pl.disabled'))}" data-act="plugin-toggle" data-id="${esc(p.id)}" data-enable="${p.enabled ? '0' : '1'}"><span class="knob"></span></button>
            <button class="btn sm ghost" data-act="plugin-uninstall" data-id="${esc(p.id)}">${esc(t('pl.uninstall'))}</button>
          </div>
        </div>`
      }).join('')
  const source = market && market.source ? t('pl.market.source.' + market.source) : t('pl.market.source.none')
  const marketTip = market && market.error ? t('pl.market.error', { error: market.error }) : t('pl.market.sub')
  const marketRows = state.marketLoading && !market
    ? `<div class="empty"><span class="spinner"></span><span>${esc(t('pl.market.loading'))}</span></div>`
    : entries.length === 0
      ? emptyHtml((market && market.error) ? t('pl.market.error', { error: market.error }) : t('pl.market.none'), 'box')
      : entries.map((e) => {
          const risk = ['low', 'medium', 'high'].includes(e.risk) ? e.risk : 'medium'
          const tip = [e.description || '', (e.tags || []).join(' · '), e.author || ''].filter(Boolean).join('\n')
          return `
          <div class="risk">
            <span class="risk-ico ${risk === 'high' ? 'bad' : risk === 'low' ? 'info' : 'warn'}">${ICONS.box}</span>
            <div class="risk-main" data-tip="${esc(tip || e.id)}">
              <div class="risk-t">${esc(e.name || e.id)} <span class="chip">v${esc(e.version || '?')}</span>${e.type ? ` <span class="badge dim">${esc(pluginTypeLabel(e.type))}</span>` : ''}</div>
              <div class="risk-m"><span class="badge ${risk === 'high' ? 'bad' : risk === 'low' ? 'ok' : 'warn'}">${esc(pluginRiskLabel(risk))}</span>${(e.tags || []).map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}</div>
            </div>
            <div class="risk-acts">${installedIds.has(e.id) ? `<span class="badge ok">${esc(t('pl.market.installed'))}</span>` : `<button class="btn sm primary" data-act="market-install" data-id="${esc(e.id)}">${esc(t('pl.market.install'))}</button>`}</div>
          </div>`
        }).join('')
  return `
    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('pl.installed'))} <span class="q" data-tip="${esc(t('pl.sub'))}">?</span> <span class="badge ${installed.length ? 'ok' : 'dim'}">${installed.length}</span></div>
        <div class="section-actions">
          <button class="btn sm ghost" data-act="plugins-reload">${esc(t('pl.reload'))}</button>
          <button class="btn sm ghost" data-act="copy-path" data-path="${esc(dir)}">${esc(t('pl.copyDir'))}</button>
        </div>
      </div>
      <div class="list plugins-list">${installedRows}</div>
      <div class="gnote">${esc(dir)}</div>
    </section>
    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('pl.market'))} <span class="q" data-tip="${esc(marketTip)}">?</span> <span class="badge ${market && market.source === 'remote' ? 'ok' : 'dim'}">${esc(source)}</span></div>
        <div class="section-actions"><button class="btn sm ghost" data-act="market-refresh">${state.marketLoading ? '<span class="spinner"></span>' : esc(t('pl.market.refresh'))}</button></div>
      </div>
      <div class="list plugins-list">${marketRows}</div>
    </section>`
}

function renderToolbox() {
  const okCount = state.providers.filter((p) => p.status === 'ok').length
  return `
    <section class="panel glass">
      <div class="section-head">
        <div class="section-title">${esc(t('tool.list'))} <span class="q" data-tip="${esc(t('tool.sub'))}">?</span> <span class="badge ${okCount ? 'ok' : 'dim'}">${okCount} / ${state.providers.length}</span></div>
      </div>
      <div class="prov-grid">
        ${state.providers.map((p) => `
          <div class="prov">
            <div class="prov-head">
              <span class="prov-ico">${ICONS.plate}</span>
              <div class="prov-name">${esc(p.id)} <span class="chip">v${esc(p.version)}</span></div>
              <span class="badge ${stCls[p.status] || 'dim'}" data-tip="${esc(t('tool.note.' + p.status))}">${esc(t('tool.status.' + p.status))}</span>
            </div>
            ${p.error ? `<div class="prov-note" style="color:var(--bad)">${esc(String(p.error).slice(0, 260))}</div>` : ''}
            <div class="prov-caps">${p.caps.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
            <div class="prov-foot">
              <button class="btn sm" data-act="copy-cmd" data-cmd="${esc(p.status === 'missing' ? 'pnpm add ' + p.id : p.cmd)}">${esc(t('tool.copy'))}</button>
            </div>
          </div>`).join('')}
      </div>
    </section>`
}

/* ── 设置 ───────────────────────────────────────────── */
function renderSettings() {
  const segLang = `<div class="seg" role="group" aria-label="${esc(t('set.lang'))}">
    <button class="seg-btn ${state.lang === 'zh' ? 'on' : ''}" data-act="lang" data-v="zh">中文</button>
    <button class="seg-btn ${state.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">English</button>
  </div>`
  const segTheme = `<div class="seg" role="group" aria-label="${esc(t('set.theme'))}">
    <button class="seg-btn ${state.theme === 'light' ? 'on' : ''}" data-act="theme" data-v="light">${esc(t('theme.light'))}</button>
    <button class="seg-btn ${state.theme === 'dark' ? 'on' : ''}" data-act="theme" data-v="dark">${esc(t('theme.dark'))}</button>
  </div>`
  const segGlass = `<div class="seg" role="group" aria-label="${esc(t('glass.material'))}">
    <button class="seg-btn ${state.glass.mode === 'liquid' ? 'on' : ''}" data-act="glass-mode" data-v="liquid">${esc(t('glass.liquid'))}</button>
    <button class="seg-btn ${state.glass.mode === 'blur' ? 'on' : ''}" data-act="glass-mode" data-v="blur">${esc(t('glass.blur'))}</button>
    <button class="seg-btn ${state.glass.mode === 'off' ? 'on' : ''}" data-act="glass-mode" data-v="off">${esc(t('glass.off'))}</button>
  </div>`
  const segUI = `<div class="seg" role="group" aria-label="${esc(t('ui.version'))}">
    <button class="seg-btn" data-act="ui-version" data-v="classic">${esc(t('ui.classic'))}</button>
    <button class="seg-btn on" data-act="ui-version" data-v="apple">${esc(t('ui.new'))}</button>
  </div>`

  return `
    <div class="group-title">${esc(t('set.storage'))}</div>
    <section class="group glass">
      <div class="grow">
        <span class="g-ico blue">${ICONS.folder}</span>
        <div class="g-main"><div class="g-t">${esc(t('set.dataDir'))}</div><div class="g-d"><span class="mono">~/.dsh/safety/</span></div></div>
        <div class="g-side"><button class="btn sm" data-act="copy-path" data-path="~/.dsh/safety/">${esc(t('set.copy'))}</button></div>
      </div>
      <div class="grow">
        <span class="g-ico blue">${ICONS.folder}</span>
        <div class="g-main"><div class="g-t">${esc(t('set.backupDir'))}</div><div class="g-d"><span class="mono">~/.dsh/guard/backups/</span></div></div>
        <div class="g-side"><button class="btn sm" data-act="copy-path" data-path="~/.dsh/guard/backups/">${esc(t('set.copy'))}</button></div>
      </div>
      <div class="grow">
        <span class="g-ico orange">${ICONS.box}</span>
        <div class="g-main"><div class="g-t">${esc(t('set.keep'))}</div><div class="g-d">${esc(t('set.keep.v'))}</div></div>
      </div>
    </section>

    <div class="group-title">${esc(t('set.appearance'))}</div>
    <section class="group glass">
      <div class="grow">
        <span class="g-ico violet">${ICONS.info}</span>
        <div class="g-main"><div class="g-t">${esc(t('set.lang'))}</div></div>
        <div class="g-side">${segLang}</div>
      </div>
      <div class="grow">
        <span class="g-ico violet">${ICONS.gear}</span>
        <div class="g-main"><div class="g-t">${esc(t('set.theme'))}</div></div>
        <div class="g-side">${segTheme}</div>
      </div>
      <div class="grow">
        <span class="g-ico blue">${ICONS.wall}</span>
        <div class="g-main"><div class="g-t">${esc(t('ui.version'))}</div></div>
        <div class="g-side">${segUI}</div>
      </div>
      <div class="grow">
        <span class="g-ico blue">${ICONS.wall}</span>
        <div class="g-main"><div class="g-t">${esc(t('bg.title'))}</div></div>
        <div class="g-side">${bgThumbHtml()}<button class="btn sm" data-act="bg-open">${esc(t('bg.choose'))}</button></div>
      </div>
    </section>

    <div class="group-title">${esc(t('glass.title'))}</div>
    <section class="group glass">
      <div class="grow">
        <span class="g-ico blue">${ICONS.drop}</span>
        <div class="g-main"><div class="g-t">${esc(t('glass.material'))}</div></div>
        <div class="g-side">${segGlass}</div>
      </div>
      <div class="grow">
        <span class="g-ico blue">${ICONS.blur}</span>
        <div class="g-main"><div class="g-t">${esc(t('glass.blurLevel'))}</div></div>
        <div class="g-side"><div class="range-shell ${state.glass.mode === 'off' ? 'disabled' : ''}" style="--fill:${(state.glass.blur / 60).toFixed(3)}"><div class="range-rail" aria-hidden="true"><div class="range-fill"></div></div><div class="range-knob" aria-hidden="true"></div><input class="range" id="glass-blur" type="range" min="0" max="60" step="1" value="${state.glass.blur}" ${state.glass.mode === 'off' ? 'disabled' : ''} aria-label="${esc(t('glass.blurLevel'))}"></div><span class="range-val" id="glass-blur-val">${state.glass.blur} px</span></div>
      </div>
    </section>

    <div class="group-title">${esc(t('set.about'))}</div>
    <section class="group glass">
      <div class="grow">
        <span class="g-ico green">${ICONS.shieldCheck}</span>
        <div class="g-main"><div class="g-t">${esc(t('set.version'))}</div><div class="g-d">${esc(t('set.version.v', { v: (state.update && state.update.current) || '0.5.0-beta.1' }))}</div></div>
      </div>
      <div class="grow">
        <span class="g-ico blue">${ICONS.info}</span>
        <div class="g-main"><div class="g-t">${esc(t('manual.title'))}</div></div>
        <div class="g-side"><button class="btn sm" data-act="open-manual">${esc(t('manual.open'))}</button></div>
      </div>
    </section>

    ${updateCardHtml()}`
}

/* ── 玻璃材质：液态玻璃 / 高斯模糊 / 关闭 + 模糊强度 ──── */
function applyGlass() {
  const root = document.documentElement
  const g = state.glass || DEFAULT_GLASS
  const mode = GLASS_MODES.includes(g.mode) ? g.mode : DEFAULT_GLASS.mode
  const blur = Math.max(0, Math.min(60, Number(g.blur)))
  root.dataset.glass = mode
  root.style.setProperty('--glass-blur', (Number.isFinite(blur) ? blur : DEFAULT_GLASS.blur) + 'px')
}
function persistGlass() {
  try { localStorage.setItem('safety-hig-glass', JSON.stringify(state.glass)); return true } catch { return false }
}
function setGlassMode(mode) {
  if (!GLASS_MODES.includes(mode)) return
  state.glass.mode = mode
  persistGlass(); applyGlass(); render()
}

/* ── 背景：预设 / 自定义图片 / 接口 ───────────────────── */
let appliedWallImage = ''
function applyBg() {
  const root = document.documentElement
  const bg = state.bg || DEFAULT_BG
  const wall = document.querySelector('.wall')
  if (bg.type === 'image' && bg.image) {
    root.dataset.bg = 'custom'
    // Chromium 的 CSS 自定义属性有长度上限（约 2M 字符）：大图用 setProperty 会被静默丢弃，
    // 直接图片设到 .wall 的 inline background-image（不受这个限制）。
    if (wall && appliedWallImage !== bg.image) {
      wall.style.backgroundImage = `url("${bg.image}")`
      appliedWallImage = bg.image
    }
    root.style.removeProperty('--wall-image')
  } else {
    const id = BG_PRESETS.includes(bg.preset) ? bg.preset : DEFAULT_BG.preset
    root.dataset.bg = id
    if (wall) wall.style.removeProperty('background-image')
    appliedWallImage = ''
    root.style.removeProperty('--wall-image')
  }
}
function persistBg() {
  try { localStorage.setItem('safety-hig-bg', JSON.stringify(state.bg)); return true } catch { return false }
}
function setBg(bg) {
  state.bg = bg
  applyBg()
  const saved = persistBg()
  render()
  return saved
}
function bgThumbHtml() {
  const bg = state.bg || DEFAULT_BG
  if (bg.type === 'image' && bg.image) return `<span class="bg-thumb" style="background-image:url('${esc(bg.image)}')"></span>`
  const id = BG_PRESETS.includes(bg.preset) ? bg.preset : DEFAULT_BG.preset
  return `<span class="bg-thumb bg-${id}"></span>`
}
function bgPickerHtml() {
  const bg = state.bg || DEFAULT_BG
  const isImage = bg.type === 'image' && bg.image
  const selPreset = bg.type === 'preset' ? bg.preset : ''
  const presets = BG_PRESETS.map((id) => `
    <button class="bg-card ${selPreset === id ? 'on' : ''}" type="button" data-act="bg-preset" data-bg-preset="${id}" aria-pressed="${selPreset === id}">
      <span class="bg-swatch bg-${id}"></span>
      <span class="bg-name">${esc(t('bg.' + id))}</span>
      ${selPreset === id ? '<span class="bg-check" aria-hidden="true">✓</span>' : ''}
    </button>`).join('')
  const custom = `
    <button class="bg-card ${isImage ? 'on' : ''}" type="button" data-act="bg-upload" aria-pressed="${!!isImage}">
      ${isImage ? `<span class="bg-swatch" style="background-image:url('${esc(bg.image)}')"></span>` : '<span class="bg-swatch custom">+</span>'}
      <span class="bg-name">${esc(t('bg.custom'))}</span>
      ${isImage ? '<span class="bg-check" aria-hidden="true">✓</span>' : ''}
    </button>`
  return `
    <div class="bg-lead">${esc(t('bg.sheet.lead'))}</div>
    <div class="bg-grid">${presets}${custom}</div>
    <div class="bg-actions">
      <button class="btn sm" type="button" data-act="bg-upload">${esc(t(isImage ? 'bg.replace' : 'bg.upload'))}</button>
      ${isImage ? `<button class="btn sm danger" type="button" data-act="bg-clear">${esc(t('bg.remove'))}</button>` : ''}
    </div>
    <input type="file" id="bg-file" accept="image/*" hidden>
    <div class="bg-note">${esc(t('bg.sheet.note'))}</div>`
}
function openBgPicker() {
  openModal(t('bg.title'), bgPickerHtml(), `<button class="btn primary" id="bg-done">${esc(t('bg.done'))}</button>`)
  $('#modal .modal').classList.add('picker')
  modalSilent = true
  $('#bg-done').addEventListener('click', closeModal)
  modalRefresh = () => openBgPicker()
}
function renderBgPicker() {
  const modal = $('#modal .modal')
  if ($('#modal').hidden || !modal.classList.contains('picker')) return
  $('#modal-body').innerHTML = bgPickerHtml()
}
function handleBgFile(input) {
  const file = input.files && input.files[0]
  if (!file) return
  if (!/^image\//.test(file.type)) { toast('warn', t('bg.readFail')); return }
  const reader = new FileReader()
  reader.onload = () => {
    const saved = setBg({ type: 'image', image: String(reader.result || '') })
    renderBgPicker()
    if (!saved) toast('warn', t('bg.large'))
  }
  reader.onerror = () => toast('warn', t('bg.readFail'))
  reader.readAsDataURL(file)
}

/* ── 视图调度 ───────────────────────────────────────── */
let homeAnimatedOnce = false
const VIEWS = { home: renderHome, scan: renderScan, fix: renderFix, protect: renderProtect, recover: renderRecover, plugins: renderPlugins, toolbox: renderToolbox, settings: renderSettings }
let renderHoldUntil = 0
let renderHoldTimer = 0
let renderHoldOpts = null
function holdRender (ms = 300) {
  renderHoldUntil = Math.max(renderHoldUntil, Date.now() + ms)
  if (renderHoldTimer) clearTimeout(renderHoldTimer)
  renderHoldTimer = setTimeout(flushRenderHold, Math.max(0, renderHoldUntil - Date.now()))
}
function flushRenderHold () {
  renderHoldTimer = 0
  renderHoldUntil = 0
  const opts = renderHoldOpts || undefined
  renderHoldOpts = null
  render(opts)
}

/* ── 小型液态玻璃控件：按底图明暗切换外观（HIG Liquid Glass color） ── */
let adaptiveBg = { src: '', img: null, ready: false, failed: false }
let adaptiveSample = { key: '', data: null, cw: 0, ch: 0 }

function adaptiveBackgroundSrc() {
  const bg = state.bg || DEFAULT_BG
  if (bg.type === 'image' && bg.image) return bg.image
  if (bg.type === 'preset' && bg.preset === 'window') return 'assets/default-bg.jpg'
  return ''
}

function adaptiveVeil() {
  try {
    const c = getComputedStyle(document.querySelector('.wall'), '::before').backgroundColor
    const m = String(c).match(/rgba?\(([^)]+)\)/)
    if (!m) return { alpha: 0, lum: 0 }
    const p = m[1].split(',').map((x) => parseFloat(x))
    if (p.length < 3) return { alpha: 0, lum: 0 }
    return {
      alpha: p.length === 4 ? Math.max(0, Math.min(1, p[3])) : 1,
      lum: (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255,
    }
  } catch { return { alpha: 0, lum: 0 } }
}

function updateAdaptiveSegments() {
  const controls = [...document.querySelectorAll('#view .seg, #view .btn:not(.primary):not(.danger), #view .seal-leg, #view .eyebrow, #tabbar .tb-item:not(.active), .rail .nav-item:not(.active), .rail .rail-note, .rail .brand-name, .rail .brand-sub, .rail .dsh-card, .rail .dsh-label, .rail .dsh-text')]
  if (!controls.length) return
  const src = adaptiveBackgroundSrc()
  if (!src) {
    for (const control of controls) control.removeAttribute('data-contrast')
    adaptiveSample.key = ''
    return
  }
  if (adaptiveBg.src !== src) {
    const img = new Image()
    adaptiveBg = { src, img, ready: false, failed: false }
    img.onload = () => { adaptiveBg.ready = true; adaptiveSample.key = ''; scheduleAdaptiveSegments() }
    img.onerror = () => { adaptiveBg.failed = true }
    img.src = src
  }
  if (!adaptiveBg.ready || adaptiveBg.failed) return

  const img = adaptiveBg.img
  const veil = adaptiveVeil()
  const vw = Math.max(1, window.innerWidth)
  const vh = Math.max(1, window.innerHeight)
  const key = src + '|' + vw + 'x' + vh
  let data, cw, ch
  if (adaptiveSample.key !== key || !adaptiveSample.data) {
    cw = 160
    ch = Math.max(20, Math.round(cw * vh / vw))
    const scale = Math.max(vw / img.naturalWidth, vh / img.naturalHeight)
    const srcW = vw / scale
    const srcH = vh / scale
    const sx = (img.naturalWidth - srcW) / 2
    const sy = (img.naturalHeight - srcH) / 2
    const canvas = document.createElement('canvas')
    canvas.width = cw
    canvas.height = ch
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    ctx.drawImage(img, sx, sy, srcW, srcH, 0, 0, cw, ch)
    data = ctx.getImageData(0, 0, cw, ch).data
    adaptiveSample = { key, data, cw, ch }
  } else {
    data = adaptiveSample.data
    cw = adaptiveSample.cw
    ch = adaptiveSample.ch
  }

  for (const control of controls) {
    const r = control.getBoundingClientRect()
    if (!r.width || !r.height) continue
    let total = 0
    let n = 0
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const px = Math.min(cw - 1, Math.max(0, Math.round((r.left + r.width * (i + 0.5) / 5) / vw * cw)))
        const py = Math.min(ch - 1, Math.max(0, Math.round((r.top + r.height * (j + 0.5) / 3) / vh * ch)))
        const k = (py * cw + px) * 4
        total += (0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2]) / 255
        n++
      }
    }
    const lum = (total / n) * (1 - veil.alpha) + veil.lum * veil.alpha
    control.dataset.contrast = lum < 0.52 ? 'dark' : 'light'
  }
}

function scheduleAdaptiveSegments() {
  if (scheduleAdaptiveSegments.ra) cancelAnimationFrame(scheduleAdaptiveSegments.ra)
  scheduleAdaptiveSegments.ra = requestAnimationFrame(() => {
    scheduleAdaptiveSegments.ra = 0
    try { updateAdaptiveSegments() } catch { /* keep theme fallback */ }
  })
}

function render(opts) {
  if (renderHoldUntil > Date.now()) {
    if (opts) renderHoldOpts = opts
    if (renderHoldTimer) clearTimeout(renderHoldTimer)
    renderHoldTimer = setTimeout(flushRenderHold, Math.max(0, renderHoldUntil - Date.now()))
    return
  }
  document.documentElement.dataset.theme = state.theme
  document.documentElement.dataset.lang = state.lang
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en'
  applyBg()
  applyGlass()
  translateStatic()
  renderNav()
  const meta = VIEW_META[state.tab] || VIEW_META.home
  $('#view-title').textContent = t(meta.title)
  const subText = meta.sub()
  const subEl = $('#view-sub')
  subEl.textContent = subText
  subEl.hidden = !subText
  const view = $('#view')
  // 纪录当前可见环从哪来（计算样式可拿到正在进行的动画中间值），供开关导致的变化做过渡
  const oldRing = state.tab === 'home'
    ? [...view.querySelectorAll('.seal .arc')].map((a) => parseFloat(getComputedStyle(a).strokeDashoffset))
    : []
  view.innerHTML = (VIEWS[state.tab] || renderHome)()
  if (opts && opts.enter) {
    view.classList.remove('enter')
    void view.offsetWidth
    view.classList.add('enter')
  } else {
    view.classList.remove('enter')
  }
  const seal = view.querySelector('.seal')
  if (seal) {
    const entering = !!(opts && opts.enter)
    if (entering || !homeAnimatedOnce) {
      homeAnimatedOnce = true
      seal.classList.add('play')
    } else {
      const arcs = [...view.querySelectorAll('.seal .arc')]
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!reduce && oldRing.length === arcs.length) {
        arcs.forEach((arc, i) => {
          const from = oldRing[i]
          const to = parseFloat(arc.getAttribute('stroke-dashoffset'))
          if (Number.isFinite(from) && Number.isFinite(to) && Math.abs(from - to) > .05 && arc.animate) {
            arc.animate(
              [{ strokeDashoffset: from + 'px' }, { strokeDashoffset: to + 'px' }],
              { duration: 700, easing: 'cubic-bezier(.22, .8, .2, 1)' },
            )
          }
        })
      }
    }
  }
  scheduleAdaptiveSegments()
}

/* ── 体检动画 ───────────────────────────────────────── */
function updateScanBar() {
  const pct = Math.round(scanShown)
  const num = document.getElementById('scan-pct-num')
  if (num) num.textContent = String(pct)
  const bar = document.getElementById('scan-bar')
  if (!bar) return
  bar.setAttribute('aria-valuenow', String(pct))
  const fill = bar.querySelector('.scan-bar-fill')
  if (fill) fill.style.width = scanShown.toFixed(1) + '%'
}

/* 进度条用 rAF 走一条平滑的假进度；检查项仍按 300ms 一项打勾 */
function startScan() {
  if (state.scan.running) return
  const entering = state.tab !== 'scan'
  state.tab = 'scan'
  syncHash('scan')
  state.scan = { running: true, done: false, failed: false, progress: 0, checks: SCAN_CHECKS.map((k) => ({ key: k, done: false })) }
  scanShown = 0
  if (scanRaf) cancelAnimationFrame(scanRaf)
  if (scanWatch) clearTimeout(scanWatch)
  render({ enter: entering })

  const total = state.scan.checks.length
  const duration = total * 300 + 100
  const startedAt = performance.now()
  let finished = false
  const failParam = new URLSearchParams(location.search).get('scanFail')
  const failKey = failParam === '1' ? 'sessions' : (SCAN_CHECKS.includes(failParam) ? failParam : '')

  const fail = () => {
    if (finished || !state.scan.running) return
    finished = true
    if (scanRaf) cancelAnimationFrame(scanRaf)
    scanRaf = 0
    if (scanWatch) clearTimeout(scanWatch)
    scanWatch = 0
    state.scan.running = false
    state.scan.done = false
    state.scan.failed = true
    state.scan.progress = Math.round(scanShown)
    render()
    toast('bad', t('scan.failedToast'))
  }

  const finish = () => {
    if (finished || !state.scan.running) return
    if (!state.scan.checks.every((ch) => ch.done)) return
    finished = true
    if (scanRaf) cancelAnimationFrame(scanRaf)
    scanRaf = 0
    if (scanWatch) clearTimeout(scanWatch)
    scanWatch = 0
    scanShown = 100
    state.scan.running = false
    state.scan.done = true
    state.scan.progress = 100
    if (!state.live) state.checkedAt = new Date()
    render()
    toast('ok', t('toast.scanDone'))
    if (state.live) refreshLive({ fresh: true }).catch(() => {})
  }

  scanWatch = setTimeout(() => {
    if (finished) return
    if (state.scan.checks.every((ch) => ch.done)) { finish(); return }
    fail()
  }, 8000)

  const tick = (now) => {
    if (finished || !state.scan.running) return
    const p = Math.max(0, Math.min(1, (now - startedAt) / duration))
    if (p >= 1) {
      if (state.scan.checks.every((ch) => ch.done)) { finish(); return }
      scanShown = 99
    } else {
      const eased = p * p * (3 - 2 * p)
      scanShown = Math.max(scanShown, eased * 100)
    }
    updateScanBar()
    scanRaf = requestAnimationFrame(tick)
  }
  scanRaf = requestAnimationFrame(tick)

  let i = 0
  const step = () => {
    if (finished || !state.scan.running) return
    const ch = state.scan.checks[i]
    if (!ch) return
    if (failKey && ch.key === failKey) {
      ch.failed = true
      fail()
      return
    }
    ch.done = true
    const item = document.querySelector(`#view .check-item[data-check="${ch.key}"]`)
    if (item) {
      const ico = item.querySelector('.ci-ico')
      if (ico) { ico.classList.remove('pending'); ico.classList.add('done'); ico.innerHTML = ICONS.check }
      const res = item.querySelector('.ci-res')
      if (res) res.textContent = t('scan.res.ok')
    }
    i += 1
    state.scan.progress = Math.round((i / total) * 100)
    const count = document.getElementById('scan-check-count')
    if (count) count.textContent = `${i}/${total}`
    if (i < total) setTimeout(step, 300)
  }
  setTimeout(step, 300)
}

/* ── toast / modal ─────────────────────────────────── */
function toast(kind, text, action) {
  const box = $('#toasts')
  const el = document.createElement('div')
  el.className = 'toast ' + kind
  el.innerHTML = `<span class="toast-dot"></span><span class="tx">${esc(text)}</span>` + (action ? `<button class="tbtn">${esc(action.label)}</button>` : '')
  if (action) $('.tbtn', el).addEventListener('click', () => { action.run(); el.remove() })
  box.appendChild(el)
  setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 300) }, action ? 8000 : 4000)
}
let modalSilent = false
let modalRefresh = null
function openModal(title, html, foot) {
  $('#modal .modal').classList.remove('manual', 'picker')
  $('#modal-body').scrollTop = 0
  modalSilent = false
  modalRefresh = null
  $('#modal-title').textContent = title
  $('#modal-body').innerHTML = html
  $('#modal-foot').innerHTML = foot
  $('#modal').hidden = false
}
function closeModal() {
  $('#modal').hidden = true
  $('#modal .modal').classList.remove('manual', 'picker')
  modalRefresh = null
}
function confirmLine(id, text) {
  return `<label class="confirm-line"><input type="checkbox" id="${id}"><span class="confirm-box"></span><span>${esc(text)}</span></label>`
}
function planDiff(file) {
  return `<div class="diff">
    <div class="dhead"><span class="mono">${esc(file)}</span></div>
    <div class="drow del"><span class="tag">−</span><span>EF BB BF</span><span class="muted">${esc(t('plan.bom'))}</span></div>
    <div class="drow"><span class="tag"></span><span class="muted">${esc(t('plan.keep'))}</span></div>
  </div>`
}

/* ── 一键修复（预览） ───────────────────────────────── */
function openFixAll() {
  if (state.live) return liveFixAll()
  const picked = state.findings.filter((f) => f.fixable && f.plan && state.selected[f.id] !== false)
  if (picked.length === 0) { toast('info', t('fix.none')); return }
  const body = `
    <div class="plan-list">
      ${picked.map((f) => `<div class="plan-item">
        <span class="risk-ico ${f.sev === 'bad' ? 'bad' : f.sev}">${ICONS.alert}</span>
        <div style="min-width:0;flex:1 1 auto"><div class="risk-t">${esc(t('f.' + f.id + '.title'))}</div><div class="risk-e">${esc(state.plans[f.plan] ? state.plans[f.plan].path : '')}</div></div>
      </div>`).join('')}
    </div>
    ${planDiff(t('plan.files'))}
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    ${confirmLine('fix-check', t('plan.confirm'))}`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: picked.length }))}</button>`
  openModal(t('plan.title'), body, foot)
  modalRefresh = () => openFixAll()
  const check = $('#fix-check'), ok = $('#fix-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#fix-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  ok.addEventListener('click', () => {
    ok.disabled = true
    ok.innerHTML = `<span class="spinner"></span> ${esc(t('plan.applying'))}`
    setTimeout(() => {
      const before = state.findings.slice()
      const ids = new Set(picked.map((f) => f.id))
      state.findings = state.findings.filter((f) => !ids.has(f.id))
      const inc = { id: 'inc-' + Date.now(), at: new Date().toISOString(), titleKey: 'f.' + picked[0].id + '.title', result: 'ok' }
      state.incidents.unshift(inc)
      closeModal()
      render()
      toast('ok', t('plan.done', { n: picked.length }), {
        label: t('plan.undo'),
        run: () => {
          state.findings = before
          state.incidents = state.incidents.filter((x) => x.id !== inc.id)
          render()
          toast('info', t('plan.undone'))
        },
      })
    }, 750)
  })
}

/* ── 单项修复预览（预览） ───────────────────────────── */
function openPreviewPlan(planKey) {
  if (state.live) { if (planKey === 'live-wsbom') return liveFixBom(); return }
  const p = state.plans[planKey]
  const f = state.findings.find((x) => x.plan === planKey)
  if (!p || !f) return
  const body = `
    ${planDiff(p.path)}
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    ${confirmLine('fix-check', t('plan.confirm'))}`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: 1 }))}</button>`
  openModal(t('plan.title'), body, foot)
  modalRefresh = () => openPreviewPlan(planKey)
  const check = $('#fix-check'), ok = $('#fix-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#fix-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  ok.addEventListener('click', () => {
    ok.disabled = true
    ok.innerHTML = `<span class="spinner"></span> ${esc(t('plan.applying'))}`
    setTimeout(() => {
      state.findings = state.findings.filter((x) => x.id !== f.id)
      const inc = { id: 'inc-' + Date.now(), at: new Date().toISOString(), titleKey: 'f.' + f.id + '.title', result: 'ok' }
      state.incidents.unshift(inc)
      closeModal(); render()
      toast('ok', t('plan.done', { n: 1 }), {
        label: t('plan.undo'),
        run: () => { state.findings.unshift(f); state.incidents = state.incidents.filter((x) => x.id !== inc.id); render(); toast('info', t('plan.undone')) },
      })
    }, 700)
  })
}

/* ── 忽略 / 已忽略 ─────────────────────────────────── */
async function ignoreAllFindings () {
  if (state.ignoringAll) return
  if (!state.live) {
    const before = state.findings.filter((f) => !f.fixable)
    if (before.length === 0) return
    state.findings = state.findings.filter((f) => f.fixable)
    state.ignored.unshift(...before.map((f) => ({ key: f.id, finding: f, at: new Date().toISOString() })))
    render()
    toast('ok', t('home.ignoredAll', { n: before.length }))
    return
  }
  const keys = [...new Set(state.findings.filter((f) => !f.fixable).map((f) => f.key).filter(Boolean))]
  if (keys.length === 0) { toast('info', t('home.ignoreNone')); return }
  state.ignoringAll = true
  render()
  let lastError = ''
  let ignored = 0
  for (const key of keys) {
    const r = await postJson('/api/findings/ignore?confirm=1', { key })
    if (r && r.ok) ignored += 1
    else lastError = (r && r.error) || 'ignore failed'
  }
  state.ignoringAll = false
  await refreshLive({ fresh: true }).catch(() => {})
  if (ignored === keys.length) toast('ok', t('home.ignoredAll', { n: ignored }))
  else if (ignored > 0) toast('warn', t('home.ignoredAll', { n: ignored }) + ' · ' + t('home.ignoreFail', { error: lastError }))
  else toast('bad', t('home.ignoreFail', { error: lastError || 'ignore failed' }))
  render()
}

async function ignoreFinding(id) {
  if (state.live) {
    if (!id) return
    try {
      const res = await fetch('/api/findings/ignore?confirm=1', {
        method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key: id }),
      })
      const r = await res.json().catch(() => ({}))
      if (!res.ok || !r.ok) { toast('bad', (r && r.error) || t('ignored.ignoreFail')); return }
      await refreshLive()
      toast('ok', t('ignored.ignored'))
    } catch { toast('bad', t('ignored.ignoreFail')) }
    return
  }
  const idx = state.findings.findIndex((f) => f.id === id)
  if (idx < 0) return
  const f = state.findings.splice(idx, 1)[0]
  state.ignored.unshift({ key: f.id, finding: f, at: new Date().toISOString() })
  render()
  toast('ok', t('ignored.ignored'))
}
async function restoreIgnored(key) {
  if (state.live) {
    if (!key) return
    try {
      const res = await fetch('/api/findings/unignore?confirm=1', {
        method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key }),
      })
      const r = await res.json().catch(() => ({}))
      if (!res.ok || !r.ok) { toast('bad', (r && r.error) || t('ignored.restoreFail')); return }
      await refreshLive()
      closeModal()
      toast('ok', t('ignored.restored'))
    } catch { toast('bad', t('ignored.restoreFail')) }
    return
  }
  const idx = state.ignored.findIndex((x) => x.key === key)
  if (idx < 0) return
  const [entry] = state.ignored.splice(idx, 1)
  state.findings.unshift(entry.finding)
  closeModal(); render()
  toast('ok', t('ignored.restored'))
}
function openIgnored() {
  const items = state.ignored || []
  const body = items.length === 0
    ? emptyHtml(t('ignored.empty'), 'info')
    : `<div class="list">` + items.map((x) => {
      const f = x.finding || {}
      const srcKey = 'src.' + f.source
      const srcLabel = (I18N[state.lang] && I18N[state.lang][srcKey]) || (I18N.zh && I18N.zh[srcKey]) || f.source || ''
      return `
        <div class="risk">
          <span class="risk-ico info">${ICONS.info}</span>
          <div class="risk-main" data-tip="${esc(findingTip(f))}">
            <div class="risk-t">${esc(f.title || t('f.' + f.id + '.title'))}</div>
            <div class="risk-m"><span class="badge dim">${esc(srcLabel)}</span><span class="hint">${esc(fmtTime(x.at))}</span></div>
          </div>
          <div class="risk-acts"><button class="btn sm" data-act="unignore" data-key="${esc(x.key)}">${esc(t('ignored.restore'))}</button></div>
        </div>`
    }).join('') + '</div>'
  openModal(t('ignored.title'), body, `<button class="btn" id="ignored-close">${esc(t('ignored.close'))}</button>`)
  modalRefresh = openIgnored
  $('#ignored-close').addEventListener('click', closeModal)
}

/* ── 删除备份（移入回收站） ─────────────────────────── */
function openDeleteBackup(id) {
  const b = state.backups.find((x) => x.id === id)
  if (!b) return
  const body = `<p style="margin:4px 0 0">${esc(t('rec.deleteBody'))}</p><div class="diff" style="margin-top:10px"><div class="drow"><span class="mono">${esc(id)}</span></div></div>`
  const foot = `<button class="btn" id="del-cancel">${esc(t('plan.cancel'))}</button><button class="btn danger" id="del-ok">${esc(t('rec.delete'))}</button>`
  openModal(t('rec.deleteTitle'), body, foot)
  modalRefresh = () => openDeleteBackup(id)
  $('#del-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  $('#del-ok').addEventListener('click', () => {
    state.backups = state.backups.filter((x) => x.id !== id)
    closeModal(); render()
    toast('warn', t('rec.deleteOk', { id }), {
      label: t('rec.undo'),
      run: () => { state.backups.unshift(b); state.backups.sort((a, c) => new Date(c.at) - new Date(a.at)); render() },
    })
  })
}

/* ── 安装更新确认 ───────────────────────────────────── */
function openUpdateInstall () {
  const body = `<p style="margin:4px 0 8px">${esc(t('up.installConfirm'))}</p>
    <div class="risk-note">${esc(t('up.manual'))}</div>
    ${confirmLine('up-check', t('up.installCheck'))}`
  const foot = `<button class="btn" id="up-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="up-ok" disabled>${esc(t('up.install'))}</button>`
  openModal(t('up.installTitle'), body, foot)
  modalRefresh = openUpdateInstall
  const check = $('#up-check'), ok = $('#up-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#up-cancel').addEventListener('click', closeModal)
  ok.addEventListener('click', async () => {
    closeModal()
    if (!state.live) { toast('info', t('up.scheduled')); return }
    const r = await postJson('/api/update/install?confirm=1', {})
    if (r && r.ok) { toast('info', t('up.scheduled')); if (r.scheduled === false) toast('info', (r && r.message) || '') }
    else toast('bad', t('up.error', { error: (r && r.error) || 'install failed' }))
  })
}

/* ── 回退上一版本确认 ──────────────────────────────── */
async function openRollbackFlow() {
  if (state.updateRollbackBusy) return
  if (!state.live) { toast('info', t('up.rollbackNone')); return }
  let rollback = state.update.rollback
  if (!rollback || rollback.checkedAt == null || rollback.ok !== true) {
    state.updateRollbackBusy = true; render()
    const r = await fetchUpdate({ check: true })
    state.updateRollbackBusy = false
    if (!r || r.ok !== true) {
      toast('bad', t('up.error', { error: (r && r.error) || 'check failed' }))
      render()
      return
    }
    rollback = r.rollback
  }
  if (rollback && rollback.ok === true && rollback.hasRollback === true && rollback.latest) {
    openRollbackInstall(rollback.latest.version)
  } else {
    toast('warn', t('up.rollbackNone'))
  }
  render()
}

function openRollbackInstall(version) {
  const body = `<p style="margin:4px 0 8px">${esc(t('up.rollbackConfirm', { version }))}</p>
    ${confirmLine('rb-check', t('up.rollbackCheck'))}`
  const foot = `<button class="btn" id="rb-cancel">${esc(t('plan.cancel'))}</button><button class="btn danger" id="rb-ok" disabled>${esc(t('up.rollbackTo', { version }))}</button>`
  openModal(t('up.rollbackTitle'), body, foot)
  modalRefresh = () => openRollbackInstall(version)
  const check = $('#rb-check'), ok = $('#rb-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#rb-cancel').addEventListener('click', closeModal)
  ok.addEventListener('click', async () => {
    closeModal()
    if (!state.live) { toast('info', t('up.rollbackTitle')); return }
    state.updateRollbackBusy = true; render()
    const r = await postJson('/api/update/rollback?confirm=1', {})
    state.updateRollbackBusy = false
    if (r && r.ok) toast('ok', t('up.rollbackStarted', { version: r.version || version }))
    else toast('bad', t('up.error', { error: (r && r.error) || 'rollback failed' }))
    render()
  })
}

/* ── 复制 ───────────────────────────────────────────── */
function copyText(text, okMsg) {
  const fail = () => toast('warn', t('tool.copyFail'))
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast('ok', okMsg), fail)
      return
    }
  } catch { /* 继续 fallback */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    if (ok) toast('ok', okMsg); else fail()
  } catch { fail() }
}
function copyReleasePage() {
  const url = (state.update && state.update.result && state.update.result.latest && state.update.result.latest.htmlUrl) || 'https://github.com/harm-m422/dsh-safety-center/releases'
  copyText(url, t('up.releaseCopied', { url }))
}

/* ── 更新 / 自动保存（预览 mock） ─────────────────────── */
async function postJson (url, body) {
  try {
    const res = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) })
    return await res.json()
  } catch (error) {
    return { ok: false, error: String(error && error.message ? error.message : error) }
  }
}

async function fetchUpdate ({ check = false } = {}) {
  try {
    const res = await fetch(check ? '/api/update/check' : '/api/update', { method: check ? 'POST' : 'GET', credentials: 'same-origin' })
    const data = await res.json()
    if (data && data.ok) { state.update = data; render() }
    return data || { ok: false, error: 'empty response' }
  } catch (error) {
    return { ok: false, error: String(error && error.message ? error.message : error) }
  }
}

async function fetchAutosave () {
  try {
    const res = await fetch('/api/autosave', { credentials: 'same-origin' })
    const data = await res.json()
    if (data && data.ok) { state.autosave = data; render() }
    return data || { ok: false, error: 'empty response' }
  } catch (error) {
    return { ok: false, error: String(error && error.message ? error.message : error) }
  }
}

async function refreshUpdate () { return fetchUpdate() }
async function refreshAutosave () { return fetchAutosave() }

async function setUpdateSetting (patch) {
  if (!state.live) { Object.assign(state.update.settings, patch); render(); return }
  const r = await postJson('/api/update/settings?confirm=1', patch)
  if (r && r.ok) state.update = r
  else toast('bad', t('up.error', { error: (r && r.error) || 'settings failed' }))
  render()
}
async function checkUpdateNow () {
  if (state.updateChecking) return
  if (!state.live) {
    state.updateChecking = true; render()
    setTimeout(() => {
      state.updateChecking = false
      const r = state.update.result
      r.checkedAt = new Date().toISOString()
      r.hasUpdate = true
      render()
      toast('info', t('up.new') + ' v' + r.latest.version)
    }, 700)
    return
  }
  state.updateChecking = true; render()
  const r = await fetchUpdate({ check: true })
  state.updateChecking = false
  if (r && r.ok && r.result) {
    if (r.result.hasUpdate) toast('info', t('up.new') + ' v' + r.result.latest.version)
    else if (r.result.ok !== false) toast('ok', t('up.upToDate'))
    if (r.result.ok === false) toast('bad', t('up.error', { error: r.result.error || 'check failed' }))
    if (r.result.hasUpdate && r.settings && r.settings.autoDownload && !r.downloaded) { downloadUpdate(); return }
  } else {
    toast('bad', t('up.error', { error: (r && r.error) || 'check failed' }))
  }
  render()
}
async function downloadUpdate () {
  if (state.updateDownloading) return
  if (!state.live) {
    state.updateDownloading = true; render()
    setTimeout(() => {
      state.updateDownloading = false
      const latest = state.update.result.latest
      state.update.downloaded = { name: latest.asset.name }
      render()
      toast('ok', t('up.downloaded', { name: latest.asset.name }))
    }, 800)
    return
  }
  state.updateDownloading = true; render()
  const r = await postJson('/api/update/download?confirm=1', {})
  state.updateDownloading = false
  if (r && r.ok) {
    state.update = r
    toast('ok', t('up.downloaded', { name: (r.downloaded && r.downloaded.name) || '?' }))
  } else {
    toast('bad', t('up.error', { error: (r && r.error) || 'download failed' }))
  }
  render()
}
async function saveAutosave (patch, toastKey) {
  if (!state.live) {
    Object.assign(state.autosave.settings, patch); render()
    if (toastKey) toast('info', t(toastKey))
    return
  }
  const r = await postJson('/api/autosave/settings?confirm=1', patch)
  if (r && r.ok) { state.autosave = r; if (toastKey) toast('info', t(toastKey)) }
  else toast('bad', t('as.error', { error: (r && r.error) || 'settings failed' }))
  render()
}
async function runAutosaveNow () {
  if (state.autosaveBusy) return
  if (!state.live) {
    state.autosaveBusy = true; render()
    setTimeout(() => {
      state.autosaveBusy = false
      const files = 128 + Math.floor(Math.random() * 20)
      const at = new Date().toISOString()
      state.autosave.snapshots.unshift({ at })
      state.autosave.status = { last: { at } }
      state.autosave.result = { ok: true, files, bytesCopied: files * 42137 }
      render()
      toast('ok', t('as.saved', { files, mb: ((files * 42137) / 1048576).toFixed(1) }))
    }, 700)
    return
  }
  state.autosaveBusy = true; render()
  const r = await postJson('/api/autosave/run?confirm=1', {})
  state.autosaveBusy = false
  if (r && r.ok && r.result) {
    state.autosave = r
    if (r.result.ok === false) toast('bad', t('as.error', { error: r.result.error || r.result.reason || 'failed' }))
    else toast('ok', t('as.saved', { files: r.result.files || 0, mb: ((r.result.bytesCopied || 0) / 1048576).toFixed(1) }) + (r.result.partial ? ' · ' + t('as.partial') : ''))
  } else {
    toast('bad', t('as.error', { error: (r && r.error) || 'failed' }))
  }
  render()
}
function cycleAutosave (field, values) {
  const cfg = state.autosave.settings
  const idx = values.indexOf(cfg[field])
  const next = values[(idx + 1) % values.length]
  if (state.live) saveAutosave({ [field]: next })
  else { cfg[field] = next; render() }
}

/* ── 启动 DSH（模拟） ───────────────────────────────── */
async function launchDsh() {
  if (state.dshLaunching) return
  if (state.dshRunning === true) { toast('info', t('dsh.alreadyRunning')); return }
  if (!state.live) {
    state.dshLaunching = true
    render()
    setTimeout(() => {
      state.dshLaunching = false
      state.dshRunning = true
      render()
      toast('ok', t('dsh.launched'))
    }, 900)
    return
  }
  state.dshLaunching = true
  render()
  try {
    const res = await fetch('/api/dsh/start?confirm=1', { method: 'POST', credentials: 'same-origin' })
    const r = await res.json().catch(() => ({}))
    if (!res.ok || !r.ok) {
      state.dshLaunching = false
      render()
      toast('bad', (r && r.error) || t('dsh.launchFail'))
      return
    }
    if (r.alreadyRunning) {
      state.dshRunning = true
      state.dshLaunching = false
      render()
      toast('ok', t('dsh.alreadyRunning'))
      return
    }
    toast('info', t('dsh.launching'))
    let up = false
    for (let i = 0; i < 40; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500))
      await refreshRuntime()
      if (state.dshRunning === true) { up = true; break }
    }
    state.dshLaunching = false
    render()
    toast(up ? 'ok' : 'warn', t(up ? 'dsh.launched' : 'dsh.launchPending'))
  } catch {
    state.dshLaunching = false
    render()
    toast('bad', t('dsh.launchFail'))
  }
}

/* ── 事件 ───────────────────────────────────────────── */
function syncHash(id) {
  try {
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id)
  } catch { try { location.hash = id } catch { /* 预览页 */ } }
}
function goTab(id) {
  if (!VIEWS[id] || state.tab === id) return
  state.tab = id
  syncHash(id)
  renderHoldUntil = 0
  if (renderHoldTimer) { clearTimeout(renderHoldTimer); renderHoldTimer = 0 }
  renderHoldOpts = null
  render({ enter: true })
  if (id === 'plugins') ensurePlugins()
}

async function switchUiVersion (v) {
  if (v !== 'classic') return
  try {
    const here = location.pathname + location.search
    const target = localStorage.getItem('safety-ui-url-classic') || '../av/'
    localStorage.setItem('safety-ui-version', 'classic')
    localStorage.setItem('safety-ui-url-apple', here)
    localStorage.setItem('safety-ui-url-classic', target)
    try {
      await fetch('/api/ui/version?confirm=1', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ version: 'classic' }),
      })
    } catch (e) { /* 静态预览没有 API：仍按 localStorage 切换 */ }
    location.href = target.replace(/#.*$/, '') + '#settings'
  } catch (e) {
    location.href = '../av/#settings'
  }
}

/* ── live 模式（接本机 DSH 服务） ───────────────────── */
let livePollTimer = 0
let liveRefreshBusy = false

function liveSev (s) { return (s === 'bad' || s === 'error') ? 'bad' : s === 'info' ? 'info' : 'warn' }

function applyLive (d) {
  state.live = true
  state.version = d.version || null
  state.home = d.home || null
  state.profile = d.profile || null
  state.host = d.host || null
  document.documentElement.dataset.live = '1'
  if (typeof d.dshRunning === 'boolean') state.dshRunning = d.dshRunning
  state.findings = (d.findings || []).map((f) => ({
    id: f.id,
    key: f.key || '',
    rule: f.rule || '',
    sev: liveSev(f.sev),
    source: f.source || 'rescue',
    fixable: f.plan === 'live-wsbom',
    plan: f.plan || undefined,
    title: f.title || undefined,
    ev: f.ev || f.detail || undefined,
    tip: f.tip || undefined,
    hint: f.hint || '',
  }))
  state.ignored = (d.ignored || []).map((x) => ({
    key: x.key || '',
    at: x.at || '',
    finding: {
      id: x.key || '',
      title: x.title || '',
      ev: x.detail || '',
      hint: x.detail || '',
      source: x.source || '',
    },
  }))
  state.providers = (d.providers || []).map((p) => ({
    id: p.id,
    version: p.version || '?',
    status: ['ok', 'missing', 'drift', 'error'].includes(p.status) ? p.status : 'drift',
    caps: p.caps || [],
    cmd: p.cmd || '',
    error: p.error || null,
  }))
  state.backups = (d.backups || []).map((b) => ({
    id: b.id,
    reason: b.reason || '',
    at: b.at || new Date().toISOString(),
    files: b.files || 0,
    mb: b.mb || 0,
    status: b.status || 'ok',
    creds: b.creds === true,
  }))
  state.checkedAt = d.scanAt ? new Date(d.scanAt) : new Date()
  state.incidents = []
  state.scan = { running: false, done: true, failed: false, progress: 100, checks: [] }
  render()
}

async function refreshLive ({ fresh = false } = {}) {
  if (liveRefreshBusy) return false
  liveRefreshBusy = true
  try {
    const res = await fetch('/api/state' + (fresh ? '?fresh=1' : ''), { credentials: 'same-origin' })
    if (!res.ok) return false
    const d = await res.json()
    if (!d || d.ok !== true) return false
    applyLive(d)
    return true
  } catch { return false } finally { liveRefreshBusy = false }
}

async function refreshRuntime () {
  try {
    const res = await fetch('/api/health', { credentials: 'same-origin' })
    if (!res.ok) return
    const d = await res.json()
    if (d && typeof d.dshRunning === 'boolean' && d.dshRunning !== state.dshRunning) {
      state.dshRunning = d.dshRunning
      render()
    }
  } catch { /* 离线/preview */ }
}

async function initLive () {
  const ok = await refreshLive()
  if (!ok) return false
  refreshUpdate()
  refreshAutosave()
  fetchPlugins().then(() => {
    if (!state.live) return
    if (state.tab === 'plugins') ensurePlugins()
    render()
  })
  if (!livePollTimer) livePollTimer = setInterval(() => { refreshRuntime() }, 3000)
  return true
}

/* ── live 修复（BOM + rescue plan） ─────────────────── */
async function liveFixBom () {
  const f = state.findings.find((x) => x.id === 'wsbom')
  if (!f) return
  const body = `
    <div class="plan-meta">${esc(t('plan.meta', { id: 'live-' + Date.now().toString(36) }))}</div>
    <div class="diff">
      <div class="dhead"><span class="mono">${esc(f.ev || f.title || '')}</span></div>
      <div class="drow del"><span class="tag">−</span><span>EF BB BF</span><span class="muted">${esc(t('plan.bom'))}</span></div>
      <div class="drow"><span class="tag"></span><span class="muted">${esc(t('plan.keep'))}</span></div>
    </div>
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    ${confirmLine('fix-check', t('plan.confirm'))}`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: 1 }))}</button>`
  openModal(t('plan.title'), body, foot)
  const check = $('#fix-check'), ok = $('#fix-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#fix-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  ok.addEventListener('click', async () => {
    ok.disabled = true
    ok.innerHTML = `<span class="spinner"></span> ${esc(t('plan.applying'))}`
    let r = { ok: false }
    try { r = await (await fetch('/api/guard/workspace/fix?confirm=1', { method: 'POST', credentials: 'same-origin' })).json() } catch { /* ignore */ }
    closeModal()
    if (r && r.ok) { await refreshLive(); toast('ok', t('plan.done', { n: 1 })) }
    else toast('bad', (r && (r.error || 'fix failed')) || 'fix failed')
  })
}

async function liveFixAll () {
  let plan = { steps: [], notes: [] }
  try {
    const res = await fetch('/api/repair/plan', { method: 'POST', credentials: 'same-origin' })
    if (res.ok) plan = await res.json()
  } catch { /* keep empty */ }
  const steps = plan.steps || []
  const bom = state.findings.filter((f) => f.fixable && f.id === 'wsbom')
  if (steps.length === 0 && bom.length === 0) { toast('info', t('fix.none')); return }
  const body = `
    <div class="plan-meta">${esc(t('plan.meta', { id: 'live-' + Date.now().toString(36) }))}</div>
    <div class="plan-list">
      ${bom.map((f) => `<div class="plan-item"><span class="risk-ico ${f.sev}">${ICONS.alert}</span><div><div class="risk-t">${esc(f.title || t('f.' + f.id + '.title'))}</div><div class="risk-e">${esc(f.ev || '')}</div></div></div>`).join('')}
      ${steps.map((s) => `<div class="plan-item"><div style="min-width:0"><div class="risk-t">${esc(s.title || s.id)}</div><div class="risk-e">${esc(s.detail || '')}</div><div class="hint">${esc(s.risk || '')}${s.needsClosed ? ' · ' + (state.lang === 'zh' ? '需退出 DSH' : 'needs DSH closed') : ''}</div></div></div>`).join('')}
    </div>
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    ${confirmLine('fix-check', t('plan.confirm'))}`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: steps.length + bom.length }))}</button>`
  openModal(t('plan.title'), body, foot)
  modalRefresh = () => liveFixAll()
  const check = $('#fix-check'), ok = $('#fix-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#fix-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  ok.addEventListener('click', async () => {
    ok.disabled = true
    ok.innerHTML = `<span class="spinner"></span> ${esc(t('plan.applying'))}`
    const errors = []
    if (bom.length > 0) {
      try { const r = await (await fetch('/api/guard/workspace/fix?confirm=1', { method: 'POST', credentials: 'same-origin' })).json(); if (!r || r.ok !== true) errors.push((r && r.error) || 'workspace fix failed') } catch { errors.push('workspace fix failed') }
    }
    if (steps.length > 0) {
      try { const r = await (await fetch('/api/repair/apply?confirm=1', { method: 'POST', credentials: 'same-origin' })).json(); if (!r || r.ok !== true) errors.push((r && r.error) || 'repair failed') } catch { errors.push('repair failed') }
    }
    closeModal()
    await refreshLive()
    if (errors.length === 0) toast('ok', t('plan.done', { n: steps.length + bom.length }))
    else toast('bad', errors.join('; ').slice(0, 240))
  })
}

/* ── 插件 API ───────────────────────────────────────── */
async function fetchPlugins () {
  try {
    const res = await fetch('/api/plugins', { credentials: 'same-origin' })
    const data = await res.json()
    if (data && data.ok) state.plugins = data
    return data || { ok: false, error: 'empty response' }
  } catch (error) {
    return { ok: false, error: String(error && error.message ? error.message : error) }
  }
}

async function loadMarket ({ refresh = false } = {}) {
  if (state.marketLoading) return
  state.marketLoading = true
  if (state.tab === 'plugins') render()
  try {
    const res = await fetch('/api/plugins/market' + (refresh ? '?refresh=1' : ''), { credentials: 'same-origin' })
    state.market = await res.json()
  } catch (error) {
    state.market = { ok: false, source: 'none', entries: [], error: String(error && error.message ? error.message : error) }
  }
  state.marketLoading = false
  if (state.tab === 'plugins') render()
}

function ensurePlugins () {
  if (!state.live) return
  if (!state.plugins) fetchPlugins().then(() => { if (state.tab === 'plugins') render() })
  if (!state.market && !state.marketLoading) loadMarket()
}

async function afterPluginChange () {
  await fetchPlugins()
  await refreshLive({ fresh: true }).catch(() => {})
  if (state.tab === 'plugins') render()
}

function findMarketEntry (id) {
  return ((state.market && state.market.entries) || []).find((e) => e.id === id)
}

function openPluginInstall (id) {
  const e = findMarketEntry(id)
  if (!e) return
  const risk = ['low', 'medium', 'high'].includes(e.risk) ? e.risk : 'medium'
  const body = `
    <div class="risk" style="background:transparent">
      <span class="risk-ico ${risk === 'high' ? 'bad' : risk === 'low' ? 'info' : 'warn'}">${ICONS.box}</span>
      <div class="risk-main"><div class="risk-t">${esc(e.name || e.id)} <span class="chip">v${esc(e.version || '?')}</span> <span class="badge ${risk === 'high' ? 'bad' : risk === 'low' ? 'ok' : 'warn'}">${esc(pluginRiskLabel(risk))}</span></div><div class="risk-m">${e.type ? `<span class="badge dim">${esc(pluginTypeLabel(e.type))}</span>` : ''}</div></div>
    </div>
    <div class="risk-note">${esc(t('pl.installBody'))}</div>
    ${confirmLine('plugin-check', t('pl.installConfirm'))}`
  const foot = `<button class="btn" id="pl-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="pl-ok" disabled>${esc(t('pl.market.install'))}</button>`
  openModal(t('pl.installTitle', { name: e.name || e.id }), body, foot)
  modalRefresh = () => openPluginInstall(id)
  const check = $('#plugin-check'), ok = $('#pl-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#pl-cancel').addEventListener('click', closeModal)
  ok.addEventListener('click', async () => {
    ok.disabled = true
    ok.innerHTML = `<span class="spinner"></span> ${esc(t('pl.installBusy'))}`
    const r = await postJson('/api/plugins/install?confirm=1', { id })
    closeModal()
    if (r && r.ok) { await afterPluginChange(); toast('ok', t('pl.installDone', { id })) }
    else toast('bad', t('pl.error', { error: (r && r.error) || 'install failed' }))
  })
}

function openPluginUninstall (id) {
  const p = ((state.plugins && state.plugins.installed) || []).find((x) => x.id === id)
  if (!p) return
  const body = `<div class="risk" style="background:transparent"><span class="risk-ico info">${ICONS.box}</span><div class="risk-main"><div class="risk-t">${esc(p.name || id)} <span class="chip">v${esc(p.version || '?')}</span></div></div></div>
    <div class="risk-note">${esc(t('pl.uninstallBody'))}</div>`
  const foot = `<button class="btn" id="plu-cancel">${esc(t('plan.cancel'))}</button><button class="btn danger" id="plu-ok">${esc(t('pl.uninstall'))}</button>`
  openModal(t('pl.uninstallTitle', { name: p.name || id }), body, foot)
  modalRefresh = () => openPluginUninstall(id)
  $('#plu-cancel').addEventListener('click', closeModal)
  $('#plu-ok').addEventListener('click', async () => {
    const r = await postJson('/api/plugins/uninstall?confirm=1', { id })
    closeModal()
    if (r && r.ok) { await afterPluginChange(); toast('ok', t('pl.uninstallDone', { id })) }
    else toast('bad', t('pl.error', { error: (r && r.error) || 'uninstall failed' }))
  })
}

async function pluginToggle (id, enable) {
  const r = await postJson('/api/plugins/toggle?confirm=1', { id, enabled: enable })
  if (!r || !r.ok) { toast('bad', t('pl.error', { error: (r && r.error) || 'toggle failed' })); render(); return }
  await afterPluginChange()
  const p = ((state.plugins && state.plugins.installed) || []).find((x) => x.id === id)
  toast('ok', t('pl.toggleDone', { state: enable ? t('pl.enabled') : t('pl.disabled'), name: (p && (p.name || p.id)) || id }))
}

async function pluginReload () {
  const r = await postJson('/api/plugins/reload?confirm=1', {})
  if (!r || !r.ok) { toast('bad', t('pl.error', { error: (r && r.error) || 'reload failed' })); return }
  await afterPluginChange()
  toast('ok', t('pl.reloaded'))
}

function bind() {
  const setLang = (v) => {
    if (v !== 'zh' && v !== 'en') v = state.lang === 'zh' ? 'en' : 'zh'
    if (state.lang === v) return
    state.lang = v; store.set('safety-hig-lang', v); render()
    if (!$('#modal').hidden && typeof modalRefresh === 'function') modalRefresh()
  }
  const setTheme = (v) => {
    if (v !== 'light' && v !== 'dark') v = state.theme === 'light' ? 'dark' : 'light'
    if (state.theme === v) return
    state.theme = v; store.set('safety-hig-theme', v); render()
  }
  $('#view').addEventListener('click', (e) => {
    const sw = e.target.closest('.switch')
    if (!sw || sw.disabled) return
    holdRender(300)
    const on = !sw.classList.contains('on')
    sw.classList.toggle('on', on)
    sw.setAttribute('aria-checked', String(on))
  })
  $('#dsh-pill').addEventListener('click', launchDsh)
  $('#btn-manual').addEventListener('click', () => openManual())
  $('#modal-x').addEventListener('click', () => { const silent = modalSilent; closeModal(); if (!silent) toast('info', t('toast.cancel')) })
  $('#modal').addEventListener('click', (e) => { if (e.target === $('#modal')) { const silent = modalSilent; closeModal(); if (!silent) toast('info', t('toast.cancel')) } })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) { const silent = modalSilent; closeModal(); if (!silent) toast('info', t('toast.cancel')) } })
  $('#modal-body').addEventListener('click', (e) => {
    const bgPreset = e.target.closest('[data-act="bg-preset"]')
    if (bgPreset) { setBg({ type: 'preset', preset: bgPreset.dataset.bgPreset }); renderBgPicker(); return }
    const bgUpload = e.target.closest('[data-act="bg-upload"]')
    if (bgUpload) { const fi = $('#bg-file'); if (fi) fi.click(); return }
    const bgClear = e.target.closest('[data-act="bg-clear"]')
    if (bgClear) { setBg({ ...DEFAULT_BG }); renderBgPicker(); return }
    const btn = e.target.closest('[data-act="unignore"]')
    if (btn) restoreIgnored(btn.dataset.key)
  })
  $('#modal-body').addEventListener('change', (e) => {
    const fi = e.target.closest('#bg-file')
    if (fi) handleBgFile(fi)
  })

  const onNavClick = (e) => {
    const tab = e.target.closest('[data-tab]')
    if (tab) goTab(tab.dataset.tab)
  }
  $('#nav').addEventListener('click', onNavClick)
  $('#tabbar').addEventListener('click', onNavClick)

  $('#view').addEventListener('click', (e) => {
    const jump = e.target.closest('[data-tab-jump]')
    if (jump) { goTab(jump.dataset.tabJump); return }
    const act = e.target.closest('[data-act]')
    if (!act) return
    const a = act.dataset.act
    if (a === 'go-scan' || a === 'scan-again') return startScan()
    if (a === 'fix-all') return openFixAll()
    if (a === 'ignore-all') return ignoreAllFindings()
    if (a === 'preview-plan') return openPreviewPlan(act.dataset.plan)
    if (a === 'launch-dsh') return launchDsh()
    if (a === 'ignore-finding') return ignoreFinding(act.dataset.key)
    if (a === 'manage-ignored') return openIgnored()
    if (a === 'plugins-reload') return pluginReload()
    if (a === 'plugin-toggle') return pluginToggle(act.dataset.id, act.dataset.enable === '1')
    if (a === 'plugin-uninstall') return openPluginUninstall(act.dataset.id)
    if (a === 'market-install') return openPluginInstall(act.dataset.id)
    if (a === 'market-refresh') return loadMarket({ refresh: true })
    if (a === 'verify-backup') return toast('ok', t('rec.verified', { id: act.dataset.id }))
    if (a === 'restore-preview') return toast('info', t('rec.restorePreview', { id: act.dataset.id }))
    if (a === 'delete-backup') return openDeleteBackup(act.dataset.id)
    if (a === 'backup-now') return toast('ok', t('rec.backupNowToast'))
    if (a === 'undo-incident') {
      const id = act.dataset.id
      state.incidents = state.incidents.filter((i) => i.id !== id)
      render(); toast('info', t('rec.incident.undone')); return
    }
    if (a === 'toggle-dsh') {
      state.dshRunning = !state.dshRunning
      render()
      toast('info', t(state.dshRunning ? 'dsh.running' : 'dsh.stopped'))
      return
    }
    if (a === 'lang') return setLang(act.dataset.v)
    if (a === 'theme') return setTheme(act.dataset.v)
    if (a === 'ui-version') return switchUiVersion(act.dataset.v)
    if (a === 'up-check') return checkUpdateNow()
    if (a === 'up-toggle-auto') return setUpdateSetting({ autoCheck: !state.update.settings.autoCheck })
    if (a === 'up-toggle-pre') return setUpdateSetting({ allowPrerelease: !state.update.settings.allowPrerelease })
    if (a === 'up-toggle-download') return setUpdateSetting({ autoDownload: !state.update.settings.autoDownload })
    if (a === 'up-download') return downloadUpdate()
    if (a === 'up-install') return openUpdateInstall()
    if (a === 'up-rollback') return openRollbackFlow()
    if (a === 'up-release') return copyReleasePage()
    if (a === 'open-manual') return openManual()
    if (a === 'bg-open') return openBgPicker()
    if (a === 'glass-mode') return setGlassMode(act.dataset.v)
    if (a === 'as-toggle') return saveAutosave({ enabled: !state.autosave.settings.enabled }, state.autosave.settings.enabled ? 'as.disabledToast' : 'as.enabledToast')
    if (a === 'as-include') return saveAutosave({ includeWorkspaceFiles: !state.autosave.settings.includeWorkspaceFiles })
    if (a === 'as-interval') return cycleAutosave('intervalMinutes', [5, 10, 30, 60])
    if (a === 'as-keep') return cycleAutosave('keep', [2, 3, 5, 10])
    if (a === 'as-run') return runAutosaveNow()
    if (a === 'copy-cmd') {
      const cmd = act.dataset.cmd
      return copyText(cmd, t('tool.copied', { cmd }))
    }
    if (a === 'copy-path') {
      const path = act.dataset.path
      return copyText(path, t('set.copied', { path }))
    }
  })

  $('#view').addEventListener('input', (e) => {
    if (e.target && e.target.id === 'glass-blur') {
      const n = Math.max(0, Math.min(60, Number(e.target.value) || 0))
      state.glass.blur = n
      applyGlass(); persistGlass()
      const label = $('#glass-blur-val'); if (label) label.textContent = n + ' px'
      const shell = e.target.closest('.range-shell'); if (shell) shell.style.setProperty('--fill', (n / 60).toFixed(3))
    }
  })

  let rangeDrag = null
  $('#view').addEventListener('pointerdown', (e) => {
    const input = e.target && e.target.closest ? e.target.closest('#glass-blur') : null
    if (!input || input.disabled) return
    rangeDrag = { shell: input.closest('.range-shell'), x: e.clientX, y: e.clientY }
  })
  window.addEventListener('pointermove', (e) => {
    if (!rangeDrag || !rangeDrag.shell) return
    if (Math.abs(e.clientX - rangeDrag.x) + Math.abs(e.clientY - rangeDrag.y) > 3) rangeDrag.shell.classList.add('dragging')
  })
  const endRangeDrag = () => { if (rangeDrag && rangeDrag.shell) rangeDrag.shell.classList.remove('dragging'); rangeDrag = null }
  window.addEventListener('pointerup', endRangeDrag)
  window.addEventListener('pointercancel', endRangeDrag)
  window.addEventListener('blur', endRangeDrag)

  $('#view').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-sel]')
    if (!sel) return
    state.selected[sel.dataset.sel] = sel.checked
    render()
  })

  $('#view').addEventListener('click', (e) => {
    const tgl = e.target.closest('[data-toggle]')
    if (!tgl || tgl.disabled) return
    const p = state.protection.find((x) => x.id === tgl.dataset.toggle)
    if (!p) return
    p.on = !p.on
    render()
    toast('info', t(p.on ? 'prot.on' : 'prot.off', { name: t('prot.' + p.id) }))
  })
}

/* ── 初始化：支持 ?theme=&lang= 与 #tab 深链（方便截图与验收） ── */
const params = new URLSearchParams(location.search)
if (params.get('theme') === 'light' || params.get('theme') === 'dark') state.theme = params.get('theme')
if (params.get('lang') === 'en' || params.get('lang') === 'zh') state.lang = params.get('lang')
const qbg = params.get('bg')
if (qbg && BG_PRESETS.includes(qbg)) state.bg = { type: 'preset', preset: qbg }
const qglass = params.get('glass')
if (qglass && GLASS_MODES.includes(qglass)) state.glass.mode = qglass
const qblur = params.get('blur')
if (qblur !== null && qblur !== '' && Number.isFinite(Number(qblur))) state.glass.blur = Math.max(0, Math.min(60, Number(qblur)))
const hashTab = location.hash.slice(1)
if (VIEWS[hashTab]) state.tab = hashTab
window.addEventListener('resize', scheduleAdaptiveSegments)
window.addEventListener('scroll', scheduleAdaptiveSegments, { passive: true })
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1) || 'home'
  if (VIEWS[id] && id !== state.tab) { state.tab = id; render({ enter: true }) }
})
window.__safety = state
window.safetyBackground = {
  presets: BG_PRESETS.slice(),
  get: () => ({ ...state.bg }),
  setPreset(id) { if (!BG_PRESETS.includes(id)) return false; setBg({ type: 'preset', preset: id }); return true },
  setImage(dataUrl) {
    if (typeof dataUrl !== 'string' || !/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(dataUrl)) return false
    const saved = setBg({ type: 'image', image: dataUrl })
    return saved
  },
  reset() { setBg({ ...DEFAULT_BG }); return true },
}
window.safetyGlass = {
  get: () => ({ ...state.glass }),
  setMode(mode) { if (!GLASS_MODES.includes(mode)) return false; state.glass.mode = mode; persistGlass(); applyGlass(); render(); return true },
  setBlur(px) {
    const n = Math.max(0, Math.min(60, Number(px)))
    if (!Number.isFinite(n)) return false
    state.glass.blur = n; persistGlass(); applyGlass()
    const el = $('#glass-blur'); if (el) el.value = n
    const val = $('#glass-blur-val'); if (val) val.textContent = n + ' px'
    const shell = el && el.closest('.range-shell'); if (shell) shell.style.setProperty('--fill', (n / 60).toFixed(3))
    return true
  },
  reset() { state.glass = { ...DEFAULT_GLASS }; persistGlass(); applyGlass(); render(); return true },
}

document.querySelectorAll('.nav, .tabbar').forEach((el) => el.addEventListener('scroll', scheduleAdaptiveSegments, { passive: true }))
render()
bind()
initLive()
