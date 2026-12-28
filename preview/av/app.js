/* DSH 安全中心 · 独立版预览（杀软风格）。
 * 纯静态、不接后端；只演示界面与操作逻辑（体检动画 / 一键修复 / 防护开关 / 恢复中心 / 工具箱）。
 */
'use strict'

const I18N = {
  zh: {
    'app': 'DSH 安全中心',
    'app.sub': '独立版 · 进程外救援 · 不依赖 DSH 启动',
    'foot.right': '预览版 · 不写盘 · 不联网 · 数据为假',
    'foot.live': '只读体检 · 写操作需确认',
    'dsh.running': 'DSH 正在运行',
    'dsh.stopped': 'DSH 未运行 · 救援仍可用',
    'dsh.unknown': 'DSH 状态未知',
    'dsh.launchNoService': '未连接本地服务，无法启动 DSH',
    'dsh.launching': '正在启动 DSH…',
    'dsh.alreadyRunning': 'DSH 已经在运行',
    'dsh.launched': 'DSH 已启动',
    'dsh.launchPending': '已发出启动请求，但暂未检测到 DSH 进程',
    'dsh.launchFail': '启动 DSH 失败',
    'hero.openDsh': '打开 DSH',
    'hero.dshLaunching': '启动中…',
    'dsh.tip': '这个安全中心是进程外的：即使 DSH 起不来，它也能停用坏插件、回滚、修工作区。',
    'tool.theme': '切换浅色 / 深色',
    'tool.lang': '切换语言（中文 / English）',
    'nav.home': '首页',
    'nav.scan': '查杀体检',
    'nav.fix': '待修复',
    'nav.protect': '防护',
    'nav.recover': '恢复中心',
    'nav.toolbox': '工具箱',
    'nav.settings': '设置',

    'home.riskPrefix': '发现',
    'home.riskSuffix': '项可修复风险',
    'home.riskOther': '另有 {w} 项需关注',
    'home.ok': '无需操作',
    'home.reviewSuffix': '项需要关注',
    'home.sub': '上次体检 {time} · 只读扫描，未改动文件',
    'home.fixAll': '一键修复（{n}）',
    'home.scanNow': '立即体检',
    'home.fixAll.none': '一键修复',
    'home.ignoreAll': '一键忽略',
    'home.ignoreAllDoing': '忽略中…',
    'home.selfCheck': '一键自检',
    'home.ignoredAll': '已忽略 {n} 项',
    'home.ignoreFail': '忽略失败：{error}',
    'home.ignoreNone': '没有可忽略项',
    'home.viewAll': '查看全部 →',
    'home.todo': '待处理风险',
    'home.todo.empty': '没有待处理的风险。',
    'home.protect': '防护状态',
    'home.protect.d': '{on} / {total} 项开启',
    'home.recent': '最近事故',
    'home.recent.empty': '还没有事故记录。',
    'home.all': '全部 →',

    'tile.scan': '查杀体检',
    'tile.scan.sub': '上次 {time}',
    'tile.fix': '待修复',
    'tile.fix.sub': '{n} 项可修',
    'tile.protect': '防护',
    'tile.protect.sub': '{on} / {total} 项开启',
    'tile.recover': '恢复中心',
    'tile.recover.sub': '{n} 张备份',
    'tile.toolbox': '工具箱',
    'tile.toolbox.sub': '{on} / {total} 个供应商',

    'sev.bad': '错误',
    'sev.warn': '警告',
    'sev.info': '提示',
    'src.builtin': '内置',
    'src.health': 'dsh-plugin-health',
    'src.rescue': 'dsh-rescue-guard',

    'f.wsbom.title': '工作区配置带 UTF-8 BOM',
    'f.wsbom.ev': '~/.dsh/storages/workspace.json · 头 3 字节 EF BB BF',
    'f.wsbom.tip': '工作区文件开头多了看不见的 BOM（EF BB BF），宿主 JSON.parse 会失败 → 点不进工作区、新建失败。修复只删这 3 字节，原文件先备份。',
    'f.profbom.title': 'profile 配置文件带 BOM',
    'f.profbom.ev': '~/.dsh/profiles/web/package.json · 头 3 字节 EF BB BF',
    'f.profbom.tip': 'PowerShell 5.1 的 -Encoding UTF8 会写 BOM；宿主 JSON.parse 直接失败 → 启动崩溃循环。先别点「恢复重启」，它走同一条坏路径。',
    'f.compat.title': '2 个插件与宿主 0.2.2-rc.1 声明不符',
    'f.compat.ev': 'dsh-plugin-health · compat matrix',
    'f.compat.tip': '由供应商 dsh-plugin-health 计算的兼容矩阵。先对齐版本（删 runtime pin、用应用自带 pnpm、隔离核心包副本）；不要用 allow-version 掩盖。',
    'f.silent.title': '启动时有 1 条静默缺席警告',
    'f.silent.ev': 'dsh web · warning: 1 entries did not activate',
    'f.silent.tip': '0.1.6+ 非 required 插件失败只打 warning，GUI 看不到。只是提示，无需操作。',
    'f.secrets.title': '备份包含 .credentials.yaml（明文）',
    'f.secrets.ev': '~/.dsh/guard/backups/20261216-… · containsSecrets=true',
    'f.secrets.tip': '备份目录被同步到云盘 / Git 就是明文泄露面。可以关掉「包含登录凭据」，或把备份移到不同步的位置。',
    'f.btn.preview': '修复预览',
    'f.btn.provider': '打开供应商',
    'f.btn.none': '无需操作',
    'f.btn.ignore': '忽略',
    'f.btn.ignore.tip': '不再出现在待处理里；可在“已忽略”里恢复',
    'f.tip.label': '建议：',
    'ignored.title': '已忽略的提示',
    'ignored.desc': '这些提示已从体检结果里隐藏；恢复后会重新出现在待处理风险里。',
    'ignored.empty': '没有已忽略的提示。',
    'ignored.restore': '恢复',
    'ignored.manage': '已忽略 {n} 项',
    'ignored.ignored': '已忽略；可在“已忽略”里恢复',
    'ignored.restored': '已恢复显示',
    'ignored.ignoreFail': '忽略失败',
    'ignored.restoreFail': '恢复失败',
    'ignored.close': '关闭',
    'ignored.unknown': '（无标题）',

    'scan.title': '查杀体检',
    'scan.sub': '只读扫描：插件加载、配置编码、工作区、会话日志、备份完整性、供应商状态。不改动任何文件。',
    'scan.start': '立即体检',
    'scan.running': '正在体检…',
    'scan.running.sub': '只读扫描 · 不会改动任何文件',
    'scan.done': '体检完成',
    'scan.done.sub': '发现 {n} 项 · {e} 错误 · {w} 警告 · {i} 提示',
    'scan.last': '上次体检 {time}',
    'scan.res.plugins': '插件可加载性',
    'scan.res.config': '配置 / 编码（BOM）',
    'scan.res.workspace': '工作区',
    'scan.res.sessions': '会话日志',
    'scan.res.backups': '备份完整性',
    'scan.res.providers': '供应商（适配器）',
    'scan.again': '再体检一次',
    'scan.viewFix': '查看待修复',
    'scan.empty': '还没有体检结果。点「立即体检」开始。',
    'scan.allClear': '没有发现任何问题。',
    'scan.res.ok': '通过',
    'on.short': '已开启',

    'fix.title': '待修复',
    'fix.sub': '勾选要修的项目 → 预览 → 确认 → 执行。原文件会先备份，执行后可撤销。',
    'fix.oneClick': '一键修复（{n}）',
    'fix.none': '没有可自动修复的项目。',
    'fix.provider': '供应商修复（只读展示）',
    'fix.provider.tip': '这些由已接入的供应商提供；预览页只展示，不实际调用。真实现由适配器按契约调用。',
    'fix.health': 'dsh-plugin-health：repair / allow-version / quarantine',
    'fix.rescue': 'dsh-rescue-guard：repair --apply / --undo / cookies / preset',
    'fix.doctor': 'dsh-doctor：scan / recover / checkpoint（未安装）',
    'fix.open': '工具箱 →',

    'plan.title': '修复预览',
    'plan.meta': 'plan {id} · 仅你确认后才会写盘 · 5 分钟内有效',
    'plan.risk': '每项都只做最小改动：工作区/profile 的 BOM 只删开头 3 字节，其余逐字节不变；写入前先备份原文件；写入是原子的（临时文件 + rename）；写后复验。',
    'plan.confirm': '我已确认以上变更（先备份、失败回滚）',
    'plan.cancel': '取消',
    'plan.apply': '确认修复（{n}）',
    'plan.applying': '修复中…',
    'plan.done': '已修复 {n} 项 · 可撤销',
    'plan.wsbom.path': '~/.dsh/storages/workspace.json',
    'plan.profbom.path': '~/.dsh/profiles/web/package.json',
    'plan.bom': '去掉开头 3 字节',
    'plan.keep': '其余字节保持不变',
    'plan.undo': '撤销',
    'plan.undone': '已撤销，发现项已放回',
    'plan.file': '工作区 BOM · workspace.json',
    'plan.file2': 'profile BOM · profiles/web/package.json',
    'plan.files': '将修改的文件',

    'prot.title': '防护',
    'prot.sub': '这些开关决定安全中心在后台做什么。',
    'prot.preflight': '启动前体检',
    'prot.preflight.d': 'DSH 启动前检查插件；坏的先停用并留快照',
    'prot.preflight.tip': '读插件 package.json / 探针 / 启动前静态规则；停用只加可逆标记。',
    'prot.autobackup': '自动备份',
    'prot.autobackup.d': '每天一次硬链接快照；无变化自动跳过',
    'prot.autobackup.tip': '硬链接快照 + 配置包；默认保留 7 份。定时由系统任务/计时器触发。',
    'prot.autobom': '自动修 BOM',
    'prot.autobom.d': '启动前发现 workspace/profile 的 BOM 自动去掉',
    'prot.autobom.tip': '只删开头 3 字节；先备份；去掉后 JSON 仍非法就不写。',
    'prot.silent': '静默缺席巡检',
    'prot.silent.d': '启动后读 `warning: N entries did not activate`',
    'prot.silent.tip': '0.1.6+ 非 required 插件失败只打 warning；这里把它变成可见提示。',
    'prot.autorepair': '自动修复',
    'prot.autorepair.d': '发现可修问题时不问，直接修（不推荐）',
    'prot.autorepair.tip': '默认关闭：修复要经你确认。只有完全可逆、只去 BOM 这类才适合自动化。',
    'prot.routeguard': '写接口守卫',
    'prot.routeguard.d': '只接受回环 + 同源请求（已内置）',
    'prot.routeguard.tip': '面板路由由插件自己注册，宿主的鉴权不一定覆盖。1.3.2 起：回环 + Host 字面量 + Origin 同源 + Sec-Fetch-Site。',
    'prot.locked': '内置',
    'prot.on': '已开启：{name}',
    'prot.off': '已关闭：{name}',
    'prot.dsh': 'DSH 运行状态',
    'prot.dsh.tip': '安全中心在进程外运行：DSH 起不来时仍可停用坏插件、回滚、修工作区。',

    'rec.title': '恢复中心',
    'rec.sub': '备份、隔离区、事故记录。删除操作只移到回收站，不物理删除。',
    'rec.backups': '备份',
    'rec.backupNow': '现在备份',
    'rec.th.id': '快照',
    'rec.th.reason': '原因',
    'rec.th.time': '时间',
    'rec.th.files': '文件',
    'rec.th.size': '大小',
    'rec.th.status': '状态',
    'rec.th.creds': '凭据',
    'rec.th.empty': '没有备份。',
    'rec.status.ok': '正常',
    'rec.status.warn': '需验证',
    'rec.contains': '含凭据',
    'rec.noCreds': '无',
    'rec.verify': '验证',
    'rec.restore': '恢复预览',
    'rec.delete': '回收站',
    'rec.verified': '已验证：{id}（treeSha256 一致）',
    'rec.restorePreview': '恢复预览：{id} · 3 项将更改（预览页不实际执行）',
    'rec.deleteTitle': '把快照移到回收站？',
    'rec.deleteBody': '不是物理删除：快照会被移进 trash/，可以找回。',
    'rec.deleteOk': '已移到回收站：{id}（可撤销）',
    'rec.undo': '撤销',
    'rec.quarantine': '隔离区',
    'rec.quarantine.empty': '隔离区是空的。',
    'rec.quarantine.d': '被隔离的插件移到这里，可还原，不物理删除。',
    'rec.incidents': '事故记录',
    'rec.incidents.empty': '还没有事故记录。',
    'rec.incident.undo': '撤销',
    'rec.incident.undone': '已撤销（预览页演示）',
    'rec.incident.tag': '可回滚',
    'rec.backupNowToast': '已备份（预览页不实际写盘）',
    'rec.tipBackup': '硬链接快照 + 配置包；verify 校验 treeSha256；restore 默认 dry-run，--yes 前先存 pre-restore。',
    'rec.tipCreds': '备份包含 .credentials.yaml 是明文；别把备份目录同步到云盘 / Git。',

    'tool.title': '工具箱',
    'tool.sub': '安全中心不做所有事：广度交给生态插件，通过 npm 布局发现（profile 的 node_modules），按验证过的版本调用它们的 CLI/API。未安装的不自动装。',
    'tool.cap': '能力',
    'tool.copy': '复制命令',
    'tool.copied': '已复制：{cmd}',
    'tool.copyFail': '复制失败，请手动复制',
    'tool.status.ok': '已接入',
    'tool.status.missing': '未安装',
    'tool.status.drift': '版本漂移',
    'tool.status.error': '扫描失败',
    'tool.note.error': '提供器运行出错，详情见工具提示',
    'tool.note.ok': '版本已锁定（已验证）',
    'tool.note.missing': '不自动安装；需要你在 profile 里装它',
    'tool.note.drift': '验证过 0.5.x，当前 0.6.0 未验证——先只读或禁用',
    'tool.install': 'pnpm add {name}',

    'set.title': '设置',
    'set.sub': '存储位置、保留份数、语言与主题。',
    'set.dataDir': '数据目录',
    'set.backupDir': '备份目录',
    'set.keep': '备份保留',
    'set.keep.v': '7 份（超出移进 trash）',
    'set.version': '版本',
    'set.version.v': '{v} · 打开 DSH + 建议 / 忽略',
    'set.lang': '语言',
    'set.theme': '主题',
    'set.lang.v': '跟随系统 / 中文 / English',
    'set.theme.v': '跟随系统 / 浅色 / 深色',
    'set.copy': '复制路径',
    'set.copied': '已复制：{path}',
    'ui.title': '界面版本',
    'ui.sub': '经典版是真实数据界面；新版是 Liquid Glass 设计预览（示例数据、无插件页）。切换后会刷新界面。',
    'ui.classic': '经典版',
    'ui.new': '新版 · Liquid Glass',
    'ui.current': '当前：{v}',

    'up.title': '自动更新',
    'up.sub': '从 GitHub Releases 检查新版本；下载后校验 SHA-256，再替换程序。',
    'up.current': '当前版本',
    'up.autoCheck': '自动检查更新',
    'up.autoCheck.d': '启动时检查（每天最多一次）',
    'up.allowPre': '接收测试版',
    'up.allowPre.d': '包含预发布（pre-release）版本',
    'up.autoDownload': '自动下载更新',
    'up.autoDownload.d': '发现更新后自动下载（仍需确认安装）',
    'up.check': '检查更新',
    'up.checking': '检查中…',
    'up.download': '下载更新',
    'up.downloading': '下载中…',
    'up.install': '安装并重启',
    'up.installing': '安装中…',
    'up.new': '发现新版本',
    'up.upToDate': '已是最新版本',
    'up.never': '尚未检查',
    'up.lastCheck': '上次检查：{time}',
    'up.notes': '更新说明',
    'up.downloaded': '已下载并校验：{name}',
    'up.verified': 'SHA-256 已校验',
    'up.installTitle': '安装更新并重启？',
    'up.installConfirm': '将先自动保存工作（如果已开启自动保存工作模式），然后替换程序并重启。',
    'up.rollback': '回退',
    'up.rollbackTo': '回退到 v{version}',
    'up.rollbackTitle': '回退版本',
    'up.rollbackConfirm': '将回退到 v{version}；当前版本会被旧版安装包覆盖。',
    'up.rollbackCheck': '我确认回退到旧版本',
    'up.rollbackBusy': '正在回退…',
    'up.rollbackStarted': '已启动 v{version} 回退安装程序',
    'up.rollbackNone': '没有可回退的上一版本',
    'up.installCheck': '我已确认安装更新并重启',
    'up.scheduled': '更新已安排，应用即将重启',
    'up.release': '打开发布页',
    'up.releaseCopied': '已复制发布页地址：{url}',
    'up.manual': '当前不是 AppImage 运行，无法自动替换。请从发布页下载新的 AppImage / deb。',
    'up.error': '更新失败：{error}',
    'up.asset': '安装包：{name}（{size} MB）',
    'up.tip': '检查 GitHub Releases 最新版本。Linux AppImage 可以下载并自动替换重启；Windows 会启动 Setup 安装器。',
    'up.uptodate': '已是最新版本',
    'up.busy': '正在处理…',

    'as.title': '自动保存工作模式',
    'as.sub': '按间隔把工作区文件 + 工作区/profile 配置存成增量硬链接快照，防止 DSH 更新或清理安装目录时丢工作。',
    'as.enabled': '自动保存工作模式',
    'as.enabled.d': '后台定时保存；每次保存前检查磁盘余量',
    'as.include': '包含工作区文件',
    'as.include.d': '关闭后只保存 workspace.json 和 profile 配置',
    'as.interval': '保存间隔',
    'as.keep': '保留快照',
    'as.keep.v': '{n} 份',
    'as.min': '{n} 分钟',
    'as.run': '立即保存',
    'as.running': '保存中…',
    'as.last': '上次保存：{time}',
    'as.none': '还没有快照',
    'as.count': '已有 {n} 份快照',
    'as.saved': '已保存 {files} 个文件（{mb} MB）',
    'as.partial': '部分完成（达到单次上限）',
    'as.error': '保存失败：{error}',
    'as.off': '已关闭',
    'as.on': '已开启',
    'as.enabledToast': '自动保存工作模式已开启',
    'as.disabledToast': '自动保存工作模式已关闭',
    'as.manual': '手动保存（关闭时也可用）',
    'as.dir': '快照目录',
    'as.copyDir': '复制路径',
    'as.tip': '排除 node_modules/.git/dist/build 等；跳过符号链接和超大文件；保留最近 N 份，超出自动清理旧快照。',
    'as.never': '从未保存',
    'as.started': '自动保存完成',

    'nav.plugins': '插件',
    'pl.title': '插件',
    'pl.sub': '用户插件与插件市场。插件运行在本机，只读体检；安装前请确认来源可信。',
    'pl.installed': '已安装插件',
    'pl.empty': '还没有安装用户插件。',
    'pl.dir': '插件目录',
    'pl.copyDir': '复制路径',
    'pl.reload': '重新加载',
    'pl.reloaded': '插件已重新加载',
    'pl.type.js': 'JS 插件',
    'pl.type.cli': 'CLI 插件',
    'pl.enabled': '已启用',
    'pl.disabled': '已禁用',
    'pl.invalid': '无效',
    'pl.enable': '启用',
    'pl.disable': '禁用',
    'pl.uninstall': '卸载',
    'pl.findings': '{n} 条发现',
    'pl.market': '插件市场',
    'pl.market.sub': '安装社区 / 示例插件。优先读远程市场，失败时回退到随包市场。',
    'pl.market.refresh': '刷新市场',
    'pl.market.loading': '正在加载市场…',
    'pl.market.error': '市场加载失败：{error}',
    'pl.market.source.remote': '远程市场',
    'pl.market.source.bundled': '随包市场',
    'pl.market.source.none': '不可用',
    'pl.market.unreachable': '远程市场不可达，当前显示随包市场。',
    'pl.market.none': '市场里还没有插件。',
    'pl.market.install': '安装',
    'pl.market.installed': '已安装',
    'pl.market.risk.low': '低风险',
    'pl.market.risk.medium': '中风险',
    'pl.market.risk.high': '高风险',
    'pl.installTitle': '安装插件：{name}？',
    'pl.installBody': '插件会在本机运行代码 / 命令，可读取 DSH 配置并生成体检发现。只安装你信任的来源。',
    'pl.installConfirm': '我已确认安装该插件',
    'pl.installDone': '已安装：{id}',
    'pl.installBusy': '安装中…',
    'pl.uninstallTitle': '卸载插件：{name}？',
    'pl.uninstallBody': '将移动到插件回收目录（safety/plugins-trash），不会物理删除。',
    'pl.uninstallDone': '已卸载：{id}',
    'pl.toggleDone': '{state}：{name}',
    'pl.error': '插件操作失败：{error}',
    'pl.liveOnly': '需要通过本地服务打开（live 模式）才能使用插件功能。',
    'pl.validErrors': '清单错误：{errors}',
    'pl.from.bundled': '来自随包市场',
    'pl.from.market': '来自远程市场',
    'pl.from.local': '本地插件',
    'pl.hint': '也可以手动把插件目录放到「插件目录」里（<id>/plugin.json），然后点“重新加载”。',
    'pl.internal': '内置体检（provider）在「工具箱」里查看。',
    'pl.installedCount': '已安装 {n} 个',
    'pl.marketHint': '插件会在本机运行代码；远程文件会校验 sha256，JS 插件在服务进程内执行。',
    'pl.fetchError': '读取插件失败：{error}',

    'toast.recheck': '体检完成 · 未改动任何文件',
    'toast.scanDone': '体检完成 · 没有改动任何文件',
    'toast.cancel': '已取消，未改动任何文件',
    'toast.hint': '预览页 · 不接后端',
  },
  en: {
    'app': 'DSH Safety Center',
    'app.sub': 'Standalone · rescue works even if DSH is down',
    'foot.right': 'preview · no disk writes · no network · fake data',
    'foot.live': 'read-only checks · writes need confirmation',
    'dsh.running': 'DSH running',
    'dsh.stopped': 'DSH not running · rescue still available',
    'dsh.unknown': 'DSH status unknown',
    'dsh.launchNoService': 'Local service is not connected; cannot start DSH',
    'dsh.launching': 'Starting DSH…',
    'dsh.alreadyRunning': 'DSH is already running',
    'dsh.launched': 'DSH started',
    'dsh.launchPending': 'Launch requested, but no DSH process detected yet',
    'dsh.launchFail': 'Failed to start DSH',
    'hero.openDsh': 'Open DSH',
    'hero.dshLaunching': 'Starting…',
    'dsh.tip': 'This center runs out-of-process: even when DSH cannot boot, it can disable bad plugins, roll back, and repair the workspace.',
    'tool.theme': 'Toggle light / dark',
    'tool.lang': 'Language (中文 / English)',
    'nav.home': 'Home',
    'nav.scan': 'Scan',
    'nav.fix': 'Repairs',
    'nav.protect': 'Protection',
    'nav.recover': 'Recovery',
    'nav.toolbox': 'Toolbox',
    'nav.settings': 'Settings',

    'home.riskPrefix': 'Found',
    'home.riskSuffix': 'fixable risks',
    'home.riskOther': '{w} more to review',
    'home.ok': 'No action needed',
    'home.reviewSuffix': 'items need attention',
    'home.sub': 'last scan {time} · read-only, nothing changed',
    'home.fixAll': 'Fix all ({n})',
    'home.scanNow': 'Scan now',
    'home.fixAll.none': 'Fix all',
    'home.ignoreAll': 'Ignore all',
    'home.ignoreAllDoing': 'Ignoring…',
    'home.selfCheck': 'Self-check',
    'home.ignoredAll': 'Ignored {n} item(s)',
    'home.ignoreFail': 'Ignore failed: {error}',
    'home.ignoreNone': 'Nothing to ignore',
    'home.viewAll': 'View all →',
    'home.todo': 'Risks to review',
    'home.todo.empty': 'Nothing to review.',
    'home.protect': 'Protection',
    'home.protect.d': '{on} / {total} enabled',
    'home.recent': 'Recent incidents',
    'home.recent.empty': 'No incidents yet.',
    'home.all': 'All →',

    'tile.scan': 'Scan',
    'tile.scan.sub': 'last {time}',
    'tile.fix': 'Repairs',
    'tile.fix.sub': '{n} fixable',
    'tile.protect': 'Protection',
    'tile.protect.sub': '{on} / {total} on',
    'tile.recover': 'Recovery',
    'tile.recover.sub': '{n} backups',
    'tile.toolbox': 'Toolbox',
    'tile.toolbox.sub': '{on} / {total} providers',

    'sev.bad': 'Error',
    'sev.warn': 'Warning',
    'sev.info': 'Info',
    'src.builtin': 'built-in',
    'src.health': 'dsh-plugin-health',
    'src.rescue': 'dsh-rescue-guard',

    'f.wsbom.title': 'Workspace config has a UTF-8 BOM',
    'f.wsbom.ev': '~/.dsh/storages/workspace.json · first 3 bytes EF BB BF',
    'f.wsbom.tip': 'An invisible BOM at the start makes the host JSON.parse fail → workspaces cannot be opened. The fix removes only those 3 bytes, after backing the file up.',
    'f.profbom.title': 'Profile config has a BOM',
    'f.profbom.ev': '~/.dsh/profiles/web/package.json · first 3 bytes EF BB BF',
    'f.profbom.tip': 'PowerShell 5.1 -Encoding UTF8 writes a BOM; the host JSON.parse fails → boot crash loop. Do not press recovery-restart first: it hits the same bad file.',
    'f.compat.title': '2 plugins declare incompatibility with host 0.2.2-rc.1',
    'f.compat.ev': 'dsh-plugin-health · compat matrix',
    'f.compat.tip': 'Computed by the dsh-plugin-health provider. Align versions first (drop runtime pin, use the app pnpm, isolate core package copies); do not mask mismatch with allow-version.',
    'f.silent.title': '1 silent-absence warning at startup',
    'f.silent.ev': 'dsh web · warning: 1 entries did not activate',
    'f.silent.tip': 'Since 0.1.6 non-required plugins fail with only a warning the GUI never shows. Informational.',
    'f.secrets.title': 'Backup includes .credentials.yaml (plaintext)',
    'f.secrets.ev': '~/.dsh/guard/backups/20261216-… · containsSecrets=true',
    'f.secrets.tip': 'If the backup folder syncs to cloud/Git, credentials leak. Turn off "include credentials" or move backups out of synced folders.',
    'f.btn.preview': 'Preview fix',
    'f.btn.provider': 'Open provider',
    'f.btn.none': 'No action',
    'f.btn.ignore': 'Ignore',
    'f.btn.ignore.tip': 'Hide from the pending list; restore later under "Ignored"',
    'f.tip.label': 'How to handle: ',
    'ignored.title': 'Ignored notices',
    'ignored.desc': 'These notices are hidden from scan results; restoring them brings them back to the pending list.',
    'ignored.empty': 'No ignored notices.',
    'ignored.restore': 'Restore',
    'ignored.manage': '{n} ignored',
    'ignored.ignored': 'Ignored; restore under "Ignored"',
    'ignored.restored': 'Restored',
    'ignored.ignoreFail': 'Failed to ignore',
    'ignored.restoreFail': 'Failed to restore',
    'ignored.close': 'Close',
    'ignored.unknown': '(untitled)',

    'scan.title': 'Scan',
    'scan.sub': 'Read-only: plugin loadability, config encoding, workspace, session logs, backup integrity, providers. Nothing is changed.',
    'scan.start': 'Scan now',
    'scan.running': 'Scanning…',
    'scan.running.sub': 'read-only · nothing will be changed',
    'scan.done': 'Scan complete',
    'scan.done.sub': '{n} findings · {e} errors · {w} warnings · {i} info',
    'scan.last': 'last scan {time}',
    'scan.res.plugins': 'Plugin loadability',
    'scan.res.config': 'Config / encoding (BOM)',
    'scan.res.workspace': 'Workspace',
    'scan.res.sessions': 'Session logs',
    'scan.res.backups': 'Backup integrity',
    'scan.res.providers': 'Providers (adapters)',
    'scan.again': 'Scan again',
    'scan.viewFix': 'View repairs',
    'scan.empty': 'No scan result yet. Press "Scan now".',
    'scan.allClear': 'No issues found.',
    'scan.res.ok': 'done',
    'on.short': 'On',

    'fix.title': 'Repairs',
    'fix.sub': 'Pick what to fix → preview → confirm → apply. Files are backed up first and the result is undoable.',
    'fix.oneClick': 'Fix selected ({n})',
    'fix.none': 'Nothing can be auto-fixed.',
    'fix.provider': 'Provider repairs (read-only here)',
    'fix.provider.tip': 'Provided by connected providers. The preview only shows them; the real build calls them under contract.',
    'fix.health': 'dsh-plugin-health: repair / allow-version / quarantine',
    'fix.rescue': 'dsh-rescue-guard: repair --apply / --undo / cookies / preset',
    'fix.doctor': 'dsh-doctor: scan / recover / checkpoint (not installed)',
    'fix.open': 'Toolbox →',

    'plan.title': 'Fix preview',
    'plan.meta': 'plan {id} · nothing is written until you confirm · valid 5 minutes',
    'plan.risk': 'Every item is minimal: BOM removal only deletes the leading 3 bytes; all other bytes stay identical; originals are backed up first; writes are atomic (temp file + rename) and verified afterwards.',
    'plan.confirm': 'I confirm these changes (backed up, rolled back on failure)',
    'plan.cancel': 'Cancel',
    'plan.apply': 'Apply fix ({n})',
    'plan.applying': 'Fixing…',
    'plan.done': 'Fixed {n} item(s) · undo available',
    'plan.wsbom.path': '~/.dsh/storages/workspace.json',
    'plan.profbom.path': '~/.dsh/profiles/web/package.json',
    'plan.bom': 'remove leading 3 bytes',
    'plan.keep': 'all other bytes unchanged',
    'plan.undo': 'Undo',
    'plan.undone': 'Undone; findings restored',
    'plan.file': 'Workspace BOM · workspace.json',
    'plan.file2': 'Profile BOM · profiles/web/package.json',
    'plan.files': 'Files to change',

    'prot.title': 'Protection',
    'prot.sub': 'What the center does in the background.',
    'prot.preflight': 'Pre-boot check',
    'prot.preflight.d': 'Check plugins before DSH starts; disable broken ones with a snapshot',
    'prot.preflight.tip': 'Reads plugin package.json / import probes / static rules; disabling only adds a reversible marker.',
    'prot.autobackup': 'Auto backup',
    'prot.autobackup.d': 'One hardlink snapshot a day; skipped when nothing changed',
    'prot.autobackup.tip': 'Hardlink snapshots + config bundle; keeps 7 by default; triggered by system timer.',
    'prot.autobom': 'Auto-fix BOM',
    'prot.autobom.d': 'Strip BOM from workspace/profile files before boot',
    'prot.autobom.tip': 'Remove only the leading 3 bytes; back up first; refuse to write if JSON is still invalid.',
    'prot.silent': 'Silent-absence watch',
    'prot.silent.d': 'Read `warning: N entries did not activate` after boot',
    'prot.silent.tip': 'Since 0.1.6 non-required plugins only log a warning; this turns it into a visible notice.',
    'prot.autorepair': 'Auto-repair',
    'prot.autorepair.d': 'Fix fixable issues without asking (not recommended)',
    'prot.autorepair.tip': 'Off by default: repairs need your confirmation. Only fully reversible things like BOM removal suit automation.',
    'prot.routeguard': 'Write-route guard',
    'prot.routeguard.d': 'Loopback + same-origin only (built in)',
    'prot.routeguard.tip': 'Plugin routes may bypass host auth. Since 1.3.2: loopback + Host literal + Origin same-origin + Sec-Fetch-Site.',
    'prot.locked': 'built-in',
    'prot.on': 'Enabled: {name}',
    'prot.off': 'Disabled: {name}',
    'prot.dsh': 'DSH process',
    'prot.dsh.tip': 'The center runs out-of-process: even if DSH cannot boot, it can disable bad plugins, roll back and repair the workspace.',

    'rec.title': 'Recovery',
    'rec.sub': 'Backups, quarantine, incidents. Delete only moves to trash, never deletes physically.',
    'rec.backups': 'Backups',
    'rec.backupNow': 'Back up now',
    'rec.th.id': 'Snapshot',
    'rec.th.reason': 'Reason',
    'rec.th.time': 'Time',
    'rec.th.files': 'Files',
    'rec.th.size': 'Size',
    'rec.th.status': 'Status',
    'rec.th.creds': 'Creds',
    'rec.th.empty': 'No backups.',
    'rec.status.ok': 'OK',
    'rec.status.warn': 'Verify',
    'rec.contains': 'creds',
    'rec.noCreds': 'none',
    'rec.verify': 'Verify',
    'rec.restore': 'Restore preview',
    'rec.delete': 'Trash',
    'rec.verified': 'Verified: {id} (treeSha256 matches)',
    'rec.restorePreview': 'Restore preview: {id} · 3 items would change (preview only)',
    'rec.deleteTitle': 'Move snapshot to trash?',
    'rec.deleteBody': 'Not a physical delete: the snapshot moves to trash/ and can be recovered.',
    'rec.deleteOk': 'Moved to trash: {id} (undo available)',
    'rec.undo': 'Undo',
    'rec.quarantine': 'Quarantine',
    'rec.quarantine.empty': 'Quarantine is empty.',
    'rec.quarantine.d': 'Quarantined plugins are moved here, restorable, never deleted.',
    'rec.incidents': 'Incidents',
    'rec.incidents.empty': 'No incidents yet.',
    'rec.incident.undo': 'Undo',
    'rec.incident.undone': 'Undone (preview only)',
    'rec.incident.tag': 'rollback',
    'rec.backupNowToast': 'Backup taken (preview does not write)',
    'rec.tipBackup': 'Hardlink snapshots + config bundle; verify checks treeSha256; restore defaults to dry-run and saves pre-restore before --yes.',
    'rec.tipCreds': 'A backup with .credentials.yaml is plaintext; do not sync the backup folder to cloud/Git.',

    'tool.title': 'Toolbox',
    'tool.sub': 'The center does not do everything: breadth comes from ecosystem plugins discovered via npm layout (profile node_modules), called at verified versions. Nothing is auto-installed.',
    'tool.cap': 'Capabilities',
    'tool.copy': 'Copy command',
    'tool.copied': 'Copied: {cmd}',
    'tool.copyFail': 'Copy failed, copy it manually',
    'tool.status.ok': 'connected',
    'tool.status.missing': 'not installed',
    'tool.status.drift': 'version drift',
    'tool.status.error': 'scan failed',
    'tool.note.error': 'provider failed to run; see tooltip',
    'tool.note.ok': 'pinned version (verified)',
    'tool.note.missing': 'not auto-installed; add it to the profile yourself',
    'tool.note.drift': 'verified 0.5.x, current 0.6.0 unverified — read-only or disabled first',
    'tool.install': 'pnpm add {name}',

    'set.title': 'Settings',
    'set.sub': 'Storage paths, retention, language and theme.',
    'set.dataDir': 'Data directory',
    'set.backupDir': 'Backup directory',
    'set.keep': 'Backup retention',
    'set.keep.v': '7 snapshots (older ones move to trash)',
    'set.version': 'Version',
    'set.version.v': '{v} · open DSH + hints / ignore',
    'set.lang': 'Language',
    'set.theme': 'Theme',
    'set.lang.v': 'follow system / 中文 / English',
    'set.theme.v': 'follow system / light / dark',
    'set.copy': 'Copy path',
    'set.copied': 'Copied: {path}',
    'ui.title': 'Interface version',
    'ui.sub': 'Classic is the live-data interface; the new UI is a Liquid Glass design preview (sample data, no Plugins page). Switching reloads the interface.',
    'ui.classic': 'Classic',
    'ui.new': 'New · Liquid Glass',
    'ui.current': 'Current: {v}',

    'up.title': 'Auto update',
    'up.sub': 'Check GitHub Releases for a newer build; verify SHA-256 before replacing the app.',
    'up.current': 'Current version',
    'up.autoCheck': 'Auto-check for updates',
    'up.autoCheck.d': 'Check at startup (at most once a day)',
    'up.allowPre': 'Include prereleases',
    'up.allowPre.d': 'Also accept pre-release versions',
    'up.autoDownload': 'Auto-download updates',
    'up.autoDownload.d': 'Download when found (install still needs confirm)',
    'up.check': 'Check now',
    'up.checking': 'Checking…',
    'up.download': 'Download update',
    'up.downloading': 'Downloading…',
    'up.install': 'Install and restart',
    'up.installing': 'Installing…',
    'up.new': 'New version available',
    'up.upToDate': 'Up to date',
    'up.never': 'Not checked yet',
    'up.lastCheck': 'Last check: {time}',
    'up.notes': 'Release notes',
    'up.downloaded': 'Downloaded and verified: {name}',
    'up.verified': 'SHA-256 verified',
    'up.installTitle': 'Install update and restart?',
    'up.installConfirm': 'This saves your work first (if auto-save work mode is on), then replaces the app and restarts.',
    'up.rollback': 'Roll back',
    'up.rollbackTo': 'Roll back to v{version}',
    'up.rollbackTitle': 'Roll back',
    'up.rollbackConfirm': 'This will roll back to v{version}; the previous installer will replace the current version.',
    'up.rollbackCheck': 'I confirm rolling back to the older version',
    'up.rollbackBusy': 'Rolling back…',
    'up.rollbackStarted': 'Started the v{version} rollback installer',
    'up.rollbackNone': 'No previous version is available to roll back to',
    'up.installCheck': 'I confirm installing the update and restarting',
    'up.scheduled': 'Update scheduled; the app will restart',
    'up.release': 'Open release page',
    'up.releaseCopied': 'Release page copied: {url}',
    'up.manual': 'Not running as an AppImage, so it cannot self-replace. Download the new AppImage / deb from the release page.',
    'up.error': 'Update failed: {error}',
    'up.asset': 'Asset: {name} ({size} MB)',
    'up.tip': 'Checks GitHub Releases. Linux AppImage can download and self-replace; Windows launches the Setup installer.',
    'up.uptodate': 'Up to date',
    'up.busy': 'Working…',

    'as.title': 'Auto-save work mode',
    'as.sub': 'Periodically saves workspace files + workspace/profile config as incremental hardlink snapshots, so a DSH update or install-dir cleanup cannot destroy your work.',
    'as.enabled': 'Auto-save work mode',
    'as.enabled.d': 'Saves in the background on a timer; checks free disk first',
    'as.include': 'Include workspace files',
    'as.include.d': 'Off = only workspace.json and profile config',
    'as.interval': 'Interval',
    'as.keep': 'Keep snapshots',
    'as.keep.v': '{n}',
    'as.min': '{n} min',
    'as.run': 'Save now',
    'as.running': 'Saving…',
    'as.last': 'Last save: {time}',
    'as.none': 'No snapshots yet',
    'as.count': '{n} snapshot(s)',
    'as.saved': 'Saved {files} files ({mb} MB)',
    'as.partial': 'Partial (hit per-snapshot limit)',
    'as.error': 'Save failed: {error}',
    'as.off': 'Off',
    'as.on': 'On',
    'as.enabledToast': 'Auto-save work mode enabled',
    'as.disabledToast': 'Auto-save work mode disabled',
    'as.manual': 'Manual save (works even when off)',
    'as.dir': 'Snapshot directory',
    'as.copyDir': 'Copy path',
    'as.tip': 'Skips node_modules/.git/dist/build etc., symlinks and huge files. Keeps the newest N snapshots and prunes older ones.',
    'as.never': 'Never saved',
    'as.started': 'Auto-save finished',

    'nav.plugins': 'Plugins',
    'pl.title': 'Plugins',
    'pl.sub': 'User plugins and the plugin marketplace. Plugins run locally and scan read-only; only install sources you trust.',
    'pl.installed': 'Installed plugins',
    'pl.empty': 'No user plugins installed yet.',
    'pl.dir': 'Plugin directory',
    'pl.copyDir': 'Copy path',
    'pl.reload': 'Reload',
    'pl.reloaded': 'Plugins reloaded',
    'pl.type.js': 'JS plugin',
    'pl.type.cli': 'CLI plugin',
    'pl.enabled': 'Enabled',
    'pl.disabled': 'Disabled',
    'pl.invalid': 'Invalid',
    'pl.enable': 'Enable',
    'pl.disable': 'Disable',
    'pl.uninstall': 'Uninstall',
    'pl.findings': '{n} finding(s)',
    'pl.market': 'Plugin marketplace',
    'pl.market.sub': 'Install community / example plugins. Remote market first, bundled market as fallback.',
    'pl.market.refresh': 'Refresh market',
    'pl.market.loading': 'Loading market…',
    'pl.market.error': 'Market failed: {error}',
    'pl.market.source.remote': 'Remote market',
    'pl.market.source.bundled': 'Bundled market',
    'pl.market.source.none': 'Unavailable',
    'pl.market.unreachable': 'Remote market unreachable; showing the bundled market.',
    'pl.market.none': 'The marketplace is empty.',
    'pl.market.install': 'Install',
    'pl.market.installed': 'Installed',
    'pl.market.risk.low': 'Low risk',
    'pl.market.risk.medium': 'Medium risk',
    'pl.market.risk.high': 'High risk',
    'pl.installTitle': 'Install plugin: {name}?',
    'pl.installBody': 'The plugin runs code / commands locally and can read DSH configuration to produce findings. Only install sources you trust.',
    'pl.installConfirm': 'I confirm installing this plugin',
    'pl.installDone': 'Installed: {id}',
    'pl.installBusy': 'Installing…',
    'pl.uninstallTitle': 'Uninstall plugin: {name}?',
    'pl.uninstallBody': 'It will be moved to the plugin trash (safety/plugins-trash), not deleted.',
    'pl.uninstallDone': 'Uninstalled: {id}',
    'pl.toggleDone': '{state}: {name}',
    'pl.error': 'Plugin operation failed: {error}',
    'pl.liveOnly': 'Open through the local service (live mode) to use plugins.',
    'pl.validErrors': 'Manifest error: {errors}',
    'pl.from.bundled': 'from bundled market',
    'pl.from.market': 'from remote market',
    'pl.from.local': 'local plugin',
    'pl.hint': 'You can also drop a plugin directory into the plugin directory (<id>/plugin.json) and click Reload.',
    'pl.internal': 'Built-in providers are listed under Toolbox.',
    'pl.installedCount': '{n} installed',
    'pl.marketHint': 'Plugins run code locally; remote files are sha256-verified, JS plugins run in the server process.',
    'pl.fetchError': 'Failed to read plugins: {error}',

    'toast.recheck': 'Scan finished · nothing changed',
    'toast.scanDone': 'Scan finished · nothing changed',
    'toast.cancel': 'Cancelled, nothing changed',
    'toast.hint': 'preview · no backend',
  },
}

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
}

const state = {
  lang: localStorage.getItem('safety-lang') || 'zh',
  theme: localStorage.getItem('safety-theme') || 'light',
  tab: 'home',
  live: null,
  dshRunning: false,
  dshLaunching: false,
  ignoringAll: false,
  heroBoostUntil: 0,
  checkedAt: new Date(),
  scan: { running: false, done: false, progress: 0, checks: [] },
  findings: [
    { id: 'wsbom', sev: 'bad', source: 'builtin', fixable: true, plan: 'wsbom' },
    { id: 'profbom', sev: 'warn', source: 'builtin', fixable: true, plan: 'profbom' },
    { id: 'compat', sev: 'warn', source: 'health', fixable: false },
    { id: 'silent', sev: 'info', source: 'builtin', fixable: false },
    { id: 'secrets', sev: 'warn', source: 'builtin', fixable: false },
  ],
  ignored: [],
  update: null,
  updateChecking: false,
  updateDownloading: false,
  updateRollbackBusy: false,
  autosave: null,
  autosaveBusy: false,
  plugins: null,
  market: null,
  marketLoading: false,
  pluginsBusy: false,
  plans: {
    wsbom: { id: 'plan-7c3e-ws', fileKey: 'plan.file', path: '~/.dsh/storages/workspace.json' },
    profbom: { id: 'plan-b2a1-profile', fileKey: 'plan.file2', path: '~/.dsh/profiles/web/package.json' },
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
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) }
function fmtTime(d) {
  const date = d instanceof Date ? d : new Date(d)
  try { return new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en-US', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(date) } catch { return date.toISOString().slice(5, 16).replace('T', ' ') }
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
  if (state.dshRunning === true) return t('dsh.running')
  if (state.dshRunning === false) return t('dsh.stopped')
  return t('dsh.unknown')
}

/* ── 静态翻译 ───────────────────────────────────────── */
function translateStatic() {
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n) })
  $('#btn-lang').textContent = state.lang === 'zh' ? 'EN' : '中'
  const p = $('#dsh-pill')
  $('#dsh-pill-text').textContent = dshStatusText()
  p.className = 'pill ' + (state.dshRunning === true ? 'on' : 'off')
}

/* ── 导航 ───────────────────────────────────────────── */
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
function renderNav() {
  const c = counts()
  const nb = {
    home: null,
    scan: state.scan.done ? c.total : null,
    fix: c.fixable ? `<span class="nb ${c.e ? 'bad' : 'warn'}">${c.fixable}</span>` : null,
    protect: null,
    recover: state.backups.length ? `<span class="nb">${state.backups.length}</span>` : null,
    plugins: state.plugins && state.plugins.installed && state.plugins.installed.length ? `<span class="nb ok">${state.plugins.installed.length}</span>` : null,
    toolbox: `<span class="nb ${state.providers.filter((p) => p.status === 'ok').length ? 'ok' : ''}">${state.providers.filter((p) => p.status === 'ok').length}/${state.providers.length}</span>`,
    settings: null,
  }
  $('#nav').innerHTML = TABS.map(([id, icon, key]) => `
    <button class="nav-item ${state.tab === id ? 'active' : ''}" role="tab" aria-selected="${state.tab === id}" data-tab="${id}">
      ${ICONS[icon]}<span>${esc(t(key))}</span>${nb[id] || ''}
    </button>`).join('')
}

/* ── 首页 ───────────────────────────────────────────── */
function riskRow(f) {
  const canIgnore = state.live && f.key && !(f.fixable && f.plan)
  let acts = ''
  if (f.fixable && f.plan) {
    acts = `<button class="btn small" data-act="preview-plan" data-plan="${esc(f.plan)}">${esc(t('f.btn.preview'))}</button>`
  } else if (f.source !== 'builtin') {
    acts = `<button class="btn small" data-tab-jump="toolbox">${esc(t('f.btn.provider'))}</button>`
  } else if (!canIgnore) {
    acts = `<span class="hint">${esc(t('f.btn.none'))}</span>`
  }
  if (canIgnore) {
    acts += `<button class="btn small ghost" data-act="ignore-finding" data-key="${esc(f.key)}">${esc(t('f.btn.ignore'))}</button>`
  }
  const title = f.title || t('f.' + f.id + '.title')
  const ev = f.ev || t('f.' + f.id + '.ev')
  const tipKey = 'f.' + f.id + '.tip'
  const tip = f.tip || (I18N[state.lang] && I18N[state.lang][tipKey]) || (I18N.zh && I18N.zh[tipKey]) || f.hint || ''
  const srcKey = 'src.' + f.source
  const srcLabel = (I18N[state.lang] && I18N[state.lang][srcKey]) || (I18N.zh && I18N.zh[srcKey]) || f.source
  return `
    <div class="risk">
      <span class="risk-ico ${f.sev}">${ICONS[f.sev === 'bad' ? 'alert' : f.sev === 'warn' ? 'alert' : 'info']}</span>
      <div class="risk-main">
        <div class="risk-t">${esc(title)}</div>
        <div class="risk-e">${esc(ev)}</div>
        <div class="risk-m">
          <span class="badge ${f.sev}" data-tip="${esc(tip)}">${esc(t('sev.' + f.sev))}</span>
          <span class="badge dim">${esc(srcLabel)}</span>
        </div>
        ${f.hint ? `<div class="risk-tip">${esc(t('f.tip.label'))}${esc(f.hint)}</div>` : ''}
      </div>
      <div class="risk-acts">${acts}</div>
    </div>`
}

function renderHome() {
  const c = counts()
  const cls = c.fixable > 0 || c.total > 0 ? 'warn' : 'ok'
  const title = c.fixable > 0
    ? `${esc(t('home.riskPrefix'))} <span class="em">${c.fixable}</span> ${esc(t('home.riskSuffix'))}`
    : c.total > 0
      ? `<span class="em">${c.total}</span> ${esc(t('home.reviewSuffix'))}`
      : `<span class="em ok">${esc(t('home.ok'))}</span>`
  const other = c.total - c.fixable
  const top = state.findings.slice(0, 3)
  const on = protOn()
  const running = state.dshRunning === true
  const boosting = Date.now() < (state.heroBoostUntil || 0)
  const launchLabel = state.dshLaunching ? t('hero.dshLaunching') : t('hero.openDsh')
  return `
    <section class="hero">
      <button class="hero-launch" type="button" data-act="launch-dsh" aria-label="${esc(t('hero.openDsh'))}" ${state.dshLaunching ? 'disabled' : ''}>
        <span class="hero-launch-icon ${cls} ${running ? 'is-running' : ''} ${boosting ? 'is-boost' : ''}">
          <span class="hero-halo" aria-hidden="true">
            <span class="hero-halo-ring"></span>
            <span class="hero-boost-ring"></span>
          </span>
          <span class="hero-icon ${cls}">${cls === 'ok' ? ICONS.shieldCheck : ICONS.shield}</span>
        </span>
        <span class="hero-launch-label">${esc(launchLabel)}</span>
      </button>
      <div class="hero-main">
        <div class="hero-title">${title}</div>
        <div class="hero-sub">${esc(t('home.sub', { time: fmtTime(state.checkedAt) }))}${c.fixable > 0 && other > 0 ? ' · ' + esc(t('home.riskOther', { w: other })) : ''}</div>
        <div class="hero-actions">
          ${c.fixable > 0
            ? `<button class="btn primary big" data-act="fix-all">${esc(t('home.fixAll', { n: c.fixable }))}</button>`
            : c.total > 0
              ? `<button class="btn primary big" data-act="ignore-all" ${state.ignoringAll ? 'disabled' : ''}>${state.ignoringAll ? `<span class="spinner"></span> ${esc(t('home.ignoreAllDoing'))}` : esc(t('home.ignoreAll'))}</button>`
              : `<button class="btn primary big" data-act="go-scan">${esc(t('home.selfCheck'))}</button>`}
          ${c.total > 0 ? `<button class="btn big" data-act="go-scan">${esc(t('home.scanNow'))}</button>` : ''}
          <button class="btn ghost" data-tab-jump="scan">${esc(t('home.viewAll'))}</button>
        </div>
      </div>
    </section>

    ${updateBannerHtml()}

    <div class="tiles">
      <button class="tile" data-tab-jump="scan">
        <span class="tile-ico">${ICONS.scan}</span>
        <span><div class="tt">${esc(t('tile.scan'))}</div><div class="ts">${esc(t('tile.scan.sub', { time: fmtTime(state.checkedAt) }))}</div></span>
      </button>
      <button class="tile" data-tab-jump="fix">
        <span class="tile-ico ${c.fixable ? 'warn' : 'ok'}">${ICONS.fix}</span>
        <span><div class="tt">${esc(t('tile.fix'))}</div><div class="ts">${esc(t('tile.fix.sub', { n: c.fixable }))}</div></span>
      </button>
      <button class="tile" data-tab-jump="protect">
        <span class="tile-ico ok">${ICONS.protect}</span>
        <span><div class="tt">${esc(t('tile.protect'))}</div><div class="ts">${esc(t('tile.protect.sub', { on, total: state.protection.length }))}</div></span>
      </button>
      <button class="tile" data-tab-jump="recover">
        <span class="tile-ico">${ICONS.recover}</span>
        <span><div class="tt">${esc(t('tile.recover'))}</div><div class="ts">${esc(t('tile.recover.sub', { n: state.backups.length }))}</div></span>
      </button>
    </div>

    <div class="cols two">
      <div class="card">
        <div class="card-head">
          <div class="card-title">${esc(t('home.todo'))}</div>
          <div class="row" style="gap:4px">
            ${state.live && state.ignored.length ? `<button class="btn small ghost" data-act="manage-ignored">${esc(t('ignored.manage', { n: state.ignored.length }))}</button>` : ''}
            <button class="btn small ghost" data-tab-jump="scan">${esc(t('home.viewAll'))}</button>
          </div>
        </div>
        ${top.length === 0 ? `<div class="empty">${esc(t('home.todo.empty'))}</div>` : top.map(riskRow).join('')}
      </div>
      <div>
        <div class="card">
          <div class="card-head">
            <div class="card-title">${esc(t('home.protect'))}</div>
            <button class="btn small ghost" data-tab-jump="protect">${esc(t('home.all'))}</button>
          </div>
          <div class="row" style="margin-bottom:10px">
            <span class="badge ${on === state.protection.length ? 'ok' : 'warn'}">${esc(t('home.protect.d', { on, total: state.protection.length }))}</span>
          </div>
          <div class="switch-row"><div class="sr-main"><div class="sr-t">${esc(t('prot.preflight'))}</div><div class="sr-d">${esc(t('prot.preflight.d'))}</div></div><span class="badge ok">${esc(t('on.short'))}</span></div>
          <div class="switch-row"><div class="sr-main"><div class="sr-t">${esc(t('prot.autobackup'))}</div><div class="sr-d">${esc(t('prot.autobackup.d'))}</div></div><span class="badge ok">${esc(t('on.short'))}</span></div>
        </div>
        <div class="card">
          <div class="card-head">
            <div class="card-title">${esc(t('home.recent'))}</div>
            <button class="btn small ghost" data-tab-jump="recover">${esc(t('home.all'))}</button>
          </div>
          ${state.incidents.length === 0 ? `<div class="empty">${esc(t('home.recent.empty'))}</div>` : state.incidents.slice(0, 3).map((i) => `
            <div class="risk" style="background:transparent;border-color:var(--border-2)">
              <span class="risk-ico ok">${ICONS.check}</span>
              <div class="risk-main"><div class="risk-t">${esc(t(i.titleKey))}</div><div class="risk-e">${esc(fmtTime(i.at))}</div></div>
              <span class="badge ok">${esc(t('rec.status.ok'))}</span>
            </div>`).join('')}
        </div>
      </div>
    </div>`
}

/* ── 查杀体检 ───────────────────────────────────────── */
const SCAN_CHECKS = ['plugins', 'config', 'workspace', 'sessions', 'backups', 'providers']
function ringSvg(pct) {
  const r = 54, c = 2 * Math.PI * r
  return `<svg viewBox="0 0 132 132"><circle class="bg" cx="66" cy="66" r="${r}" fill="none" stroke-width="10"/><circle class="fg" cx="66" cy="66" r="${r}" fill="none" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg>`
}
function renderScan() {
  const c = counts()
  if (state.scan.running || state.scan.done) {
    const checks = state.scan.checks.map((ch) => `
      <div class="check-item">
        <span class="ci-dot ${ch.done ? 'done' : ''}">${ch.done ? ICONS.check : ''}</span>
        <span class="ci-name">${esc(t('scan.res.' + ch.key))}</span>
        <span class="ci-res">${ch.done ? esc(ch.res || '') : '…'}</span>
      </div>`).join('')
    const done = state.scan.done
    const head = state.scan.running
      ? `<div class="scan-title">${esc(t('scan.running'))}</div><div class="scan-sub">${esc(t('scan.running.sub'))}</div>`
      : `<div class="scan-title">${esc(t('scan.done'))}</div><div class="scan-sub">${esc(t('scan.done.sub', { n: c.total, e: c.e, w: c.w, i: c.i }))}</div>`
    return `
      <div class="card">
        <div class="card-head"><div class="card-title">${esc(t('scan.title'))}</div></div>
        <div class="hint" style="margin-bottom:12px">${esc(t('scan.sub'))}</div>
        <div class="scan-wrap">
          <div class="ring">${ringSvg(state.scan.progress)}<div class="pct"><span>${state.scan.progress}<small>%</small></span></div></div>
          <div class="scan-side">
            ${head}
            <div class="checks">${checks}</div>
            ${done ? `<div class="row" style="margin-top:12px">
              <button class="btn primary" data-tab-jump="fix">${esc(t('scan.viewFix'))}</button>
              <button class="btn" data-act="scan-again">${esc(t('scan.again'))}</button>
            </div>` : ''}
          </div>
        </div>
      </div>
      ${done ? `<div class="card">
        <div class="card-head">
          <div class="card-title">${esc(t('home.todo'))}</div>
          ${state.live && state.ignored.length ? `<button class="btn small ghost" data-act="manage-ignored">${esc(t('ignored.manage', { n: state.ignored.length }))}</button>` : ''}
        </div>
        ${state.findings.length === 0 ? `<div class="empty">${esc(t('scan.allClear'))}</div>` : state.findings.map(riskRow).join('')}
      </div>` : ''}`
  }
  return `
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('scan.title'))}</div></div>
      <div class="hint" style="margin-bottom:10px">${esc(t('scan.sub'))}</div>
      <div class="row">
        <span class="badge dim">${esc(t('scan.last', { time: fmtTime(state.checkedAt) }))}</span>
        <button class="btn primary" data-act="scan-again">${esc(t('scan.start'))}</button>
      </div>
    </div>`
}

/* ── 待修复 ─────────────────────────────────────────── */
function renderFix() {
  const fixable = state.findings.filter((f) => f.fixable && f.plan)
  const picked = fixable.filter((f) => state.selected[f.id] !== false).length
  return `
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('fix.title'))}</div>
        <button class="btn primary" data-act="fix-all" ${picked === 0 ? 'disabled' : ''}>${esc(t('fix.oneClick', { n: picked }))}</button>
      </div>
      <div class="hint" style="margin-bottom:10px">${esc(t('fix.sub'))}</div>
      ${fixable.length === 0 ? `<div class="empty">${esc(t('fix.none'))}</div>` : fixable.map((f) => `
        <div class="risk">
          <input type="checkbox" data-sel="${f.id}" ${state.selected[f.id] !== false ? 'checked' : ''} style="accent-color:var(--accent)">
          <span class="risk-ico ${f.sev}">${ICONS.alert}</span>
          <div class="risk-main">
            <div class="risk-t">${esc(t('f.' + f.id + '.title'))}</div>
            <div class="risk-e">${esc(t('f.' + f.id + '.ev'))}</div>
          </div>
          <div class="risk-acts"><span class="badge ${f.sev}">${esc(t('sev.' + f.sev))}</span>
            <button class="btn small" data-act="preview-plan" data-plan="${f.plan}">${esc(t('f.btn.preview'))}</button></div>
        </div>`).join('')}
    </div>
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('fix.provider'))} <span class="badge dim" data-tip="${esc(t('fix.provider.tip'))}">?</span></div>
        <button class="btn small ghost" data-tab-jump="toolbox">${esc(t('fix.open'))}</button>
      </div>
      <div class="row" style="flex-direction:column;align-items:stretch;gap:6px">
        <div class="row"><span class="badge ok">${ICONS.check} ${esc(t('tool.status.ok'))}</span><span class="mono">${esc(t('fix.health'))}</span></div>
        <div class="row"><span class="badge ok">${ICONS.check} ${esc(t('tool.status.ok'))}</span><span class="mono">${esc(t('fix.rescue'))}</span></div>
        <div class="row"><span class="badge dim">${esc(t('tool.status.missing'))}</span><span class="mono muted">${esc(t('fix.doctor'))}</span></div>
      </div>
    </div>`
}

/* ── 防护 ───────────────────────────────────────────── */
function renderProtect() {
  const on = protOn()
  return `
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('prot.title'))}</div>
        <span class="badge ${on === state.protection.length ? 'ok' : 'warn'}">${esc(t('home.protect.d', { on, total: state.protection.length }))}</span>
      </div>
      <div class="hint" style="margin-bottom:8px">${esc(t('prot.sub'))}</div>
      ${state.protection.map((p) => `
        <div class="switch-row">
          <div class="sr-main">
            <div class="sr-t">${esc(t('prot.' + p.id))} ${p.locked ? `<span class="badge dim">${esc(t('prot.locked'))}</span>` : ''}</div>
            <div class="sr-d">${esc(t('prot.' + p.id + '.d'))}</div>
          </div>
          <button class="switch ${p.on ? 'on' : ''}" role="switch" aria-checked="${p.on}" data-toggle="${p.id}" ${p.locked ? 'disabled' : ''} aria-label="${esc(t('prot.' + p.id))}"><span class="knob"></span></button>
        </div>`).join('')}
    </div>
    ${autosaveCardHtml()}
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('prot.dsh'))} <span class="badge dim" data-tip="${esc(t('prot.dsh.tip'))}">?</span></div></div>
      <div class="row">
        <span class="pill ${state.dshRunning === true ? 'on' : 'off'}" id="protect-dsh-pill"><span class="dot"></span><span id="protect-dsh-text">${esc(dshStatusText())}</span></span>
        ${state.live ? '' : `<button class="btn small" data-act="toggle-dsh">${esc(state.dshRunning ? (state.lang === 'zh' ? '模拟停止' : 'Simulate stop') : (state.lang === 'zh' ? '模拟启动' : 'Simulate start'))}</button>`}
      </div>
    </div>`
}

/* ── 恢复中心 ───────────────────────────────────────── */
function renderRecover() {
  const b = state.backups
  return `
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('rec.backups'))} <span class="badge dim" data-tip="${esc(t('rec.tipBackup'))}">?</span></div>
        <button class="btn primary small" data-act="backup-now">${esc(t('rec.backupNow'))}</button>
      </div>
      <div class="hint" style="margin-bottom:10px">${esc(t('rec.sub'))}</div>
      ${b.length === 0 ? `<div class="empty">${esc(t('rec.th.empty'))}</div>` : `
      <table class="tbl">
        <thead><tr>
          <th>${esc(t('rec.th.id'))}</th><th>${esc(t('rec.th.reason'))}</th><th>${esc(t('rec.th.time'))}</th>
          <th class="num">${esc(t('rec.th.files'))}</th><th class="num">${esc(t('rec.th.size'))}</th>
          <th>${esc(t('rec.th.status'))}</th><th>${esc(t('rec.th.creds'))}</th><th></th>
        </tr></thead>
        <tbody>
          ${b.map((x) => `
          <tr>
            <td class="mono">${esc(x.id)}</td>
            <td>${esc(x.reason)}</td>
            <td class="mono">${esc(fmtTime(x.at))}</td>
            <td class="num">${x.files}</td>
            <td class="num">${x.mb} MB</td>
            <td><span class="badge ${x.status === 'ok' ? 'ok' : 'warn'}">${esc(t('rec.status.' + x.status))}</span></td>
            <td>${x.creds ? `<span class="badge warn" data-tip="${esc(t('rec.tipCreds'))}">${esc(t('rec.contains'))}</span>` : `<span class="hint">${esc(t('rec.noCreds'))}</span>`}</td>
            <td><div class="acts">
              <button class="btn small" data-act="verify-backup" data-id="${esc(x.id)}">${esc(t('rec.verify'))}</button>
              <button class="btn small" data-act="restore-preview" data-id="${esc(x.id)}">${esc(t('rec.restore'))}</button>
              <button class="btn small danger" data-act="delete-backup" data-id="${esc(x.id)}">${esc(t('rec.delete'))}</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>`}
    </div>
    <div class="cols two">
      <div class="card">
        <div class="card-head"><div class="card-title">${esc(t('rec.quarantine'))} <span class="badge dim" data-tip="${esc(t('rec.quarantine.d'))}">?</span></div></div>
        <div class="empty"><div class="big">${ICONS.box}</div>${esc(t('rec.quarantine.empty'))}</div>
      </div>
      <div class="card">
        <div class="card-head"><div class="card-title">${esc(t('rec.incidents'))}</div></div>
        ${state.incidents.length === 0 ? `<div class="empty">${esc(t('rec.incidents.empty'))}</div>` : state.incidents.map((i) => `
          <div class="risk" style="background:transparent;border-color:var(--border-2)">
            <span class="risk-ico ok">${ICONS.check}</span>
            <div class="risk-main"><div class="risk-t">${esc(t(i.titleKey))}</div><div class="risk-e">${esc(i.id)} · ${esc(fmtTime(i.at))}</div></div>
            <button class="btn small" data-act="undo-incident" data-id="${esc(i.id)}">${esc(t('rec.incident.undo'))}</button>
          </div>`).join('')}
      </div>
    </div>`
}

/* ── 工具箱 ─────────────────────────────────────────── */
/* ── 插件 ───────────────────────────────────────────── */
function renderPlugins() {
  if (!state.live) return `<div class="card"><div class="card-head"><div class="card-title">${esc(t('pl.title'))}</div></div><div class="hint">${esc(t('pl.liveOnly'))}</div></div>`
  const installed = (state.plugins && state.plugins.installed) || []
  const dir = (state.plugins && state.plugins.dir) || '~/.dsh/safety/plugins/'
  const market = state.market
  const entries = (market && market.entries) || []
  const installedIds = new Set(installed.map((p) => p.id))
  const findingsCount = (id) => state.findings.filter((f) => f.source === id).length
  const typeLabel = (type) => t('pl.type.' + (type === 'js' ? 'js' : 'cli'))
  const riskLabel = (risk) => t('pl.market.risk.' + (['low', 'medium', 'high'].includes(risk) ? risk : 'medium'))
  const fromLabel = (p) => p.installedFrom === 'bundled' ? t('pl.from.bundled') : p.installedFrom === 'market' ? t('pl.from.market') : t('pl.from.local')
  const installedHtml = installed.length === 0 ? `<div class="empty">${esc(t('pl.empty'))}</div>` : installed.map((p) => `
    <div class="provider">
      <span class="pi">${ICONS.plate}</span>
      <div style="min-width:0;flex:1 1 auto">
        <div class="pn">${esc(p.name || p.id)} <span class="chip">v${esc(p.version || '?')}</span> <span class="badge ${p.enabled ? 'ok' : 'dim'}">${esc(p.enabled ? t('pl.enabled') : t('pl.disabled'))}</span> <span class="badge dim">${esc(typeLabel(p.type))}</span> ${p.valid ? '' : `<span class="badge bad">${esc(t('pl.invalid'))}</span>`}</div>
        <div class="pm">${esc(p.description || '')}</div>
        <div style="margin-top:4px"><span class="hint">${esc(fromLabel(p))}</span>${p.author ? ` · <span class="hint">${esc(p.author)}</span>` : ''}${p.valid ? ` · <span class="hint">${esc(t('pl.findings', { n: findingsCount(p.id) }))}</span>` : ''}</div>
        ${p.valid ? '' : `<div class="hint" style="color:var(--bad)">${esc(t('pl.validErrors', { errors: (p.errors || []).join('; ') }))}</div>`}
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
        <button class="btn small" data-act="plugin-toggle" data-id="${esc(p.id)}" data-enable="${p.enabled ? '0' : '1'}">${esc(p.enabled ? t('pl.disable') : t('pl.enable'))}</button>
        <button class="btn small danger" data-act="plugin-uninstall" data-id="${esc(p.id)}">${esc(t('pl.uninstall'))}</button>
      </div>
    </div>`).join('')
  const marketHtml = state.marketLoading && !market
    ? `<div class="hint">${esc(t('pl.market.loading'))}</div>`
    : entries.length === 0
      ? `<div class="empty">${esc((market && market.error) ? t('pl.market.error', { error: market.error }) : t('pl.market.none'))}</div>`
      : entries.map((e) => `
    <div class="provider">
      <span class="pi">${ICONS.plate}</span>
      <div style="min-width:0;flex:1 1 auto">
        <div class="pn">${esc(e.name || e.id)} <span class="chip">v${esc(e.version || '?')}</span> <span class="badge ${e.risk === 'high' ? 'bad' : e.risk === 'low' ? 'ok' : 'warn'}">${esc(riskLabel(e.risk))}</span> ${e.type ? `<span class="badge dim">${esc(typeLabel(e.type))}</span>` : ''}</div>
        <div class="pm">${esc(e.description || '')}</div>
        <div style="margin-top:4px">${(e.tags || []).map((tag) => `<span class="chip">${esc(tag)}</span>`).join('')}${e.author ? ` <span class="hint">${esc(e.author)}</span>` : ''}</div>
      </div>
      <div style="flex:0 0 auto">${installedIds.has(e.id) ? `<span class="badge ok">${esc(t('pl.market.installed'))}</span>` : `<button class="btn small primary" data-act="market-install" data-id="${esc(e.id)}">${esc(t('pl.market.install'))}</button>`}</div>
    </div>`).join('')
  const sourceLabel = market && market.source ? t('pl.market.source.' + market.source) : t('pl.market.source.none')
  return `
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('pl.installed'))} <span class="badge dim">${esc(t('pl.installedCount', { n: installed.length }))}</span></div>
        <div class="row" style="gap:6px"><button class="btn small" data-act="plugins-reload">${esc(t('pl.reload'))}</button></div>
      </div>
      <div class="hint" style="margin-bottom:8px">${esc(t('pl.sub'))}</div>
      <div class="row" style="margin-bottom:8px"><span class="hint">${esc(t('pl.dir'))}:</span> <span class="mono">${esc(dir)}</span> <button class="btn small ghost" data-act="copy-path" data-path="${esc(dir)}">${esc(t('pl.copyDir'))}</button></div>
      ${installedHtml}
      <div class="hint" style="margin-top:8px">${esc(t('pl.hint'))} ${esc(t('pl.internal'))}</div>
    </div>
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('pl.market'))} <span class="badge ${market && market.source === 'remote' ? 'ok' : 'dim'}">${esc(sourceLabel)}</span></div>
        <div class="row" style="gap:6px"><button class="btn small" data-act="market-refresh">${esc(t('pl.market.refresh'))}</button></div>
      </div>
      <div class="hint" style="margin-bottom:8px">${esc(t('pl.market.sub'))}</div>
      ${market && market.source === 'bundled' && market.error ? `<div class="risk-note">${esc(t('pl.market.unreachable'))}</div>` : ''}
      ${market && market.source === 'none' && market.error ? `<div class="risk-note">${esc(t('pl.market.error', { error: market.error }))}</div>` : ''}
      <div class="hint" style="margin-bottom:8px">${esc(t('pl.marketHint'))}</div>
      ${marketHtml}
    </div>`
}

function renderToolbox() {
  const stCls = { ok: 'ok', missing: 'dim', drift: 'warn', error: 'bad' }
  const okCount = state.providers.filter((p) => p.status === 'ok').length
  return `
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('tool.title'))}</div><span class="badge ${okCount ? 'ok' : 'dim'}">${okCount} / ${state.providers.length}</span></div>
      <div class="hint" style="margin-bottom:10px">${esc(t('tool.sub'))}</div>
      ${state.providers.map((p) => `
        <div class="provider">
          <span class="pi">${ICONS.plate}</span>
          <div style="min-width:0;flex:1 1 auto">
            <div class="pn">${esc(p.id)} <span class="chip">v${esc(p.version)}</span></div>
            <div class="pm">${esc(t('tool.note.' + p.status))}</div>
            ${p.error ? `<div class="pm" style="color:var(--bad)">${esc(String(p.error).slice(0, 260))}</div>` : ''}
            <div style="margin-top:4px"><span class="hint">${esc(t('tool.cap'))}</span> ${p.caps.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
            <span class="badge ${stCls[p.status]}">${esc(t('tool.status.' + p.status))}</span>
            <button class="btn small" data-act="copy-cmd" data-cmd="${esc(p.status === 'missing' ? 'pnpm add ' + p.id : p.cmd)}">${esc(t('tool.copy'))}</button>
          </div>
        </div>`).join('')}
    </div>`
}

/* ── 自动更新 / 自动保存工作（live 才显示） ───────────── */
function updateCardHtml() {
  if (!state.live) return ''
  const u = state.update
  if (!u) return `<div class="card"><div class="card-head"><div class="card-title">${esc(t('up.title'))}</div></div><div class="hint">${esc(t('up.busy'))}</div></div>`
  const cfg = u.settings || {}
  const result = u.result || null
  const latest = result && result.latest
  const hasUpdate = result && result.hasUpdate === true && latest
  const downloaded = u.downloaded
  const rollback = u.rollback && u.rollback.hasRollback === true && u.rollback.latest ? u.rollback.latest : null
  const canRollback = !!rollback || /-/.test(String(u.current || ''))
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
  return `
    <div class="card" id="update-card">
      <div class="card-head">
        <div class="card-title">${esc(t('up.title'))} <span class="badge dim" data-tip="${esc(t('up.tip'))}">?</span></div>
        <span class="badge ${hasUpdate ? 'warn' : 'ok'}">v${esc(u.current || '')}</span>
      </div>
      <div class="hint" style="margin-bottom:8px">${esc(t('up.sub'))}</div>
      <div class="switch-row">
        <div class="sr-main"><div class="sr-t">${esc(t('up.autoCheck'))}</div><div class="sr-d">${esc(t('up.autoCheck.d'))}</div></div>
        <button class="switch ${cfg.autoCheck ? 'on' : ''}" role="switch" aria-checked="${!!cfg.autoCheck}" data-act="up-toggle-auto"><span class="knob"></span></button>
      </div>
      <div class="switch-row">
        <div class="sr-main"><div class="sr-t">${esc(t('up.allowPre'))}</div><div class="sr-d">${esc(t('up.allowPre.d'))}</div></div>
        <button class="switch ${cfg.allowPrerelease ? 'on' : ''}" role="switch" aria-checked="${!!cfg.allowPrerelease}" data-act="up-toggle-pre"><span class="knob"></span></button>
      </div>
      <div class="switch-row">
        <div class="sr-main"><div class="sr-t">${esc(t('up.autoDownload'))}</div><div class="sr-d">${esc(t('up.autoDownload.d'))}</div></div>
        <button class="switch ${cfg.autoDownload ? 'on' : ''}" role="switch" aria-checked="${!!cfg.autoDownload}" data-act="up-toggle-download"><span class="knob"></span></button>
      </div>
      <div class="row" style="margin-top:10px">
        <button class="btn small" data-act="up-check" ${busy ? 'disabled' : ''}>${esc(busy ? t('up.checking') : t('up.check'))}</button>
        ${canRollback ? `<button class="btn small ghost" data-act="up-rollback" ${rollingBack ? 'disabled' : ''}>${esc(rollingBack ? t('up.rollbackBusy') : (rollback ? t('up.rollbackTo', { version: rollback.version }) : t('up.rollback')))}</button>` : ''}
        ${hasUpdate && !downloaded ? `<button class="btn small primary" data-act="up-download" ${downloading ? 'disabled' : ''}>${esc(downloading ? t('up.downloading') : t('up.download'))}</button>` : ''}
        ${downloaded ? `<button class="btn small primary" data-act="up-install">${esc(t('up.install'))}</button>` : ''}
        <button class="btn small ghost" data-act="up-release">${esc(t('up.release'))}</button>
      </div>
      <div class="hint" style="margin-top:8px">${esc(status)}${esc(checkedAt)}</div>
      ${hasUpdate ? `<div class="hint">${esc(t('up.asset', { name: (latest.asset && latest.asset.name) || '?', size: sizeMb }))}</div>` : ''}
      ${downloaded ? `<div class="hint">${esc(t('up.downloaded', { name: downloaded.name }))} · ${esc(t('up.verified'))}</div>` : ''}
      ${hasUpdate && latest && latest.notes ? `<div class="diff" style="margin-top:10px"><div class="drow"><span class="muted" style="white-space:pre-wrap">${esc(String(latest.notes).slice(0, 900))}</span></div></div>` : ''}
    </div>`
}

function autosaveCardHtml() {
  if (!state.live) return ''
  const a = state.autosave
  if (!a) return `<div class="card"><div class="card-head"><div class="card-title">${esc(t('as.title'))}</div></div><div class="hint">${esc(t('as.never'))}</div></div>`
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
    <div class="card" id="autosave-card">
      <div class="card-head">
        <div class="card-title">${esc(t('as.title'))} <span class="badge dim" data-tip="${esc(t('as.tip'))}">?</span></div>
        <span class="badge ${cfg.enabled ? 'ok' : 'dim'}">${esc(cfg.enabled ? t('as.on') : t('as.off'))}</span>
      </div>
      <div class="hint" style="margin-bottom:8px">${esc(t('as.sub'))}</div>
      <div class="switch-row">
        <div class="sr-main"><div class="sr-t">${esc(t('as.enabled'))}</div><div class="sr-d">${esc(t('as.enabled.d'))}</div></div>
        <button class="switch ${cfg.enabled ? 'on' : ''}" role="switch" aria-checked="${!!cfg.enabled}" data-act="as-toggle"><span class="knob"></span></button>
      </div>
      <div class="switch-row">
        <div class="sr-main"><div class="sr-t">${esc(t('as.include'))}</div><div class="sr-d">${esc(t('as.include.d'))}</div></div>
        <button class="switch ${cfg.includeWorkspaceFiles ? 'on' : ''}" role="switch" aria-checked="${!!cfg.includeWorkspaceFiles}" data-act="as-include"><span class="knob"></span></button>
      </div>
      <div class="row" style="margin-top:10px">
        <button class="btn small" data-act="as-interval">${esc(t('as.interval'))}: ${esc(t('as.min', { n: cfg.intervalMinutes || 10 }))}</button>
        <button class="btn small" data-act="as-keep">${esc(t('as.keep'))}: ${esc(t('as.keep.v', { n: cfg.keep || 3 }))}</button>
        <button class="btn small primary" data-act="as-run" ${busy ? 'disabled' : ''}>${esc(busy ? t('as.running') : t('as.run'))}</button>
      </div>
      <div class="hint" style="margin-top:8px">${esc(lastLine)}</div>
      ${resultLine ? `<div class="hint">${esc(resultLine)}</div>` : ''}
    </div>`
}

function updateBannerHtml() {
  if (!state.live) return ''
  const latest = state.update && state.update.result && state.update.result.hasUpdate && state.update.result.latest
  if (!latest) return ''
  return `<div class="card" style="border-color:var(--accent);background:var(--info-bg);margin-bottom:12px"><div class="row"><span class="badge info">${esc(t('up.new'))} v${esc(latest.version)}</span><span class="hint">${esc(t('up.title'))}</span><button class="btn small right" data-tab-jump="settings">${esc(t('nav.settings'))} →</button></div></div>`
}

/* ── 设置 ───────────────────────────────────────────── */
function renderSettings() {
  return `
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('set.title'))}</div></div>
      <div class="hint" style="margin-bottom:8px">${esc(t('set.sub'))}</div>
      <div class="kv"><b>${esc(t('set.dataDir'))}</b><span class="mono">~/.dsh/safety/</span><button class="btn small right" data-act="copy-path" data-path="~/.dsh/safety/">${esc(t('set.copy'))}</button></div>
      <div class="kv"><b>${esc(t('set.backupDir'))}</b><span class="mono">~/.dsh/guard/backups/</span><button class="btn small right" data-act="copy-path" data-path="~/.dsh/guard/backups/">${esc(t('set.copy'))}</button></div>
      <div class="kv"><b>${esc(t('set.keep'))}</b><span>${esc(t('set.keep.v'))}</span></div>
      <div class="kv"><b>${esc(t('set.version'))}</b><span>${esc(t('set.version.v', { v: (state.update && state.update.current) || '0.6.1-beta.1' }))}</span></div>
      <div class="kv"><b>${esc(t('set.lang'))}</b><span>${esc(t('set.lang.v'))}</span><button class="btn small right" data-act="lang">${state.lang === 'zh' ? 'EN' : '中文'}</button></div>
      <div class="kv"><b>${esc(t('set.theme'))}</b><span>${esc(t('set.theme.v'))}</span><button class="btn small right" data-act="theme">${state.theme === 'light' ? (state.lang === 'zh' ? '深色' : 'dark') : (state.lang === 'zh' ? '浅色' : 'light')}</button></div>
    </div>
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('ui.title'))}</div></div>
      <div class="hint" style="margin-bottom:8px">${esc(t('ui.sub'))}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
        <button class="btn small primary" data-act="ui-version" data-v="classic">${esc(t('ui.classic'))}</button>
        <button class="btn small" data-act="ui-version" data-v="apple">${esc(t('ui.new'))}</button>
        <span class="hint">${esc(t('ui.current', { v: t('ui.classic') }))}</span>
      </div>
    </div>
    ${updateCardHtml()}`
}

const VIEWS = { home: renderHome, scan: renderScan, fix: renderFix, protect: renderProtect, recover: renderRecover, plugins: renderPlugins, toolbox: renderToolbox, settings: renderSettings }
function render() {
  document.documentElement.dataset.theme = state.theme
  document.documentElement.dataset.lang = state.lang
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en'
  translateStatic()
  renderNav()
  $('#view').innerHTML = (VIEWS[state.tab] || renderHome)()
}

/* ── 体检动画 ───────────────────────────────────────── */
function startScan() {
  if (state.scan.running) return
  state.tab = 'scan'
  state.scan = { running: true, done: false, progress: 0, checks: SCAN_CHECKS.map((k) => ({ key: k, done: false, res: '' })) }
  render()
  let i = 0
  const step = () => {
    if (i < state.scan.checks.length) {
      const ch = state.scan.checks[i]
      ch.done = true
      ch.res = t('scan.res.ok')
      state.scan.progress = Math.round(((i + 1) / state.scan.checks.length) * 100)
      i += 1
      render()
      setTimeout(step, 380)
    } else {
      state.scan.running = false
      state.scan.done = true
      state.scan.progress = 100
      state.checkedAt = new Date()
      render()
      toast('ok', t('toast.scanDone'))
      if (state.live) refreshLive().catch(() => {})
    }
  }
  setTimeout(step, 360)
}

/* ── toast / modal ──────────────────────────────────── */
function toast(kind, text, action) {
  const box = $('#toasts')
  const el = document.createElement('div')
  el.className = 'toast ' + kind
  el.innerHTML = `<span class="tx">${esc(text)}</span>` + (action ? `<button class="tbtn">${esc(action.label)}</button>` : '')
  if (action) $('.tbtn', el).addEventListener('click', () => { action.run(); el.remove() })
  box.appendChild(el)
  setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 320) }, action ? 8000 : 4000)
}
function openModal(title, html, foot) {
  $('#modal-title').textContent = title
  $('#modal-body').innerHTML = html
  $('#modal-foot').innerHTML = foot
  $('#modal').hidden = false
}
function closeModal() { $('#modal').hidden = true }

function openFixAll() {
  boostHeroHalo()
  if (state.live) return liveFixAll()
  const picked = state.findings.filter((f) => f.fixable && f.plan && state.selected[f.id] !== false)
  if (picked.length === 0) { toast('info', t('fix.none')); return }
  const body = `
    <div class="plan-meta">${esc(t('plan.meta', { id: 'plan-' + Date.now().toString(36) }))}</div>
    <div class="plan-list">
      ${picked.map((f) => `<div class="plan-item">
        <span class="risk-ico ${f.sev}">${ICONS.alert}</span>
        <div style="min-width:0;flex:1 1 auto"><div class="risk-t">${esc(t('f.' + f.id + '.title'))}</div><div class="risk-e">${esc(t('plan.' + f.plan + '.path'))}</div></div>
      </div>`).join('')}
    </div>
    <div class="diff">
      <div class="dhead"><span class="mono">${esc(t('plan.files'))}</span></div>
      <div class="drow del"><span class="tag">−</span><span>EF BB BF</span><span class="muted">${esc(t('plan.bom')) || '去掉开头 3 字节'}</span></div>
      <div class="drow"><span class="tag"></span><span class="muted">${esc(t('plan.keep')) || '其余字节保持不变'}</span></div>
    </div>
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    <label class="confirm-line"><input type="checkbox" id="fix-check"><span>${esc(t('plan.confirm'))}</span></label>`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: picked.length }))}</button>`
  openModal(t('plan.title'), body, foot)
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
      const inc = { id: 'inc-' + Date.now(), at: new Date().toISOString(), titleKey: 'f.wsbom.title', result: 'ok' }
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
    }, 850)
  })
}

function openPreviewPlan(planKey) {
  if (planKey === 'live-wsbom') return liveFixBom()
  const p = state.plans[planKey]
  if (!p) return
  const f = state.findings.find((x) => x.plan === planKey)
  if (!f) return
  const body = `
    <div class="plan-meta">${esc(t('plan.meta', { id: p.id }))}</div>
    <div class="diff">
      <div class="dhead"><span class="mono">${esc(p.path)}</span></div>
      <div class="drow del"><span class="tag">−</span><span>EF BB BF</span><span class="muted">${esc(t('plan.bom')) || '去掉开头 3 字节'}</span></div>
      <div class="drow"><span class="tag"></span><span class="muted">${esc(t('plan.keep')) || '其余字节保持不变'}</span></div>
    </div>
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    <label class="confirm-line"><input type="checkbox" id="fix-check"><span>${esc(t('plan.confirm'))}</span></label>`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: 1 }))}</button>`
  openModal(t('plan.title'), body, foot)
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
    }, 800)
  })
}

function openDeleteBackup(id) {
  const b = state.backups.find((x) => x.id === id)
  if (!b) return
  const body = `<p style="margin:4px 0 0">${esc(t('rec.deleteBody'))}</p><div class="diff" style="margin-top:10px"><div class="drow"><span class="mono">${esc(id)}</span></div></div>`
  const foot = `<button class="btn" id="del-cancel">${esc(t('plan.cancel'))}</button><button class="btn danger" id="del-ok">${esc(t('rec.delete'))}</button>`
  openModal(t('rec.deleteTitle'), body, foot)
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

/* ── live 模式（/api/state 可访问时才启用） ─────────────── */
let runtimePoll = null
let heroBoostTimer = null
async function refreshLive() {
  try {
    const res = await fetch('/api/state?fresh=1', { credentials: 'same-origin' })
    if (!res.ok) return false
    const d = await res.json()
    if (!d || d.ok !== true) return false
    applyLive(d)
    return true
  } catch { return false }
}

function updateRuntimeUI() {
  const pill = $('#dsh-pill')
  if (pill) {
    const label = $('#dsh-pill-text')
    if (label) label.textContent = dshStatusText()
    pill.className = 'pill ' + (state.dshRunning === true ? 'on' : 'off')
  }
  const hero = $('.hero-launch-icon')
  if (hero) hero.classList.toggle('is-running', state.dshRunning === true)
  const protectPill = $('#protect-dsh-pill')
  if (protectPill) {
    protectPill.className = 'pill ' + (state.dshRunning === true ? 'on' : 'off')
    const text = $('#protect-dsh-text')
    if (text) text.textContent = dshStatusText()
  }
}

async function refreshRuntime() {
  try {
    const res = await fetch('/api/health', { credentials: 'same-origin' })
    if (!res.ok) return false
    const h = await res.json()
    if (!h || h.service !== 'dsh-safety-center') return false
    const next = typeof h.dshRunning === 'boolean' ? h.dshRunning : null
    if (next !== state.dshRunning) {
      state.dshRunning = next
      updateRuntimeUI()
    }
    return true
  } catch { return false }
}

function applyHeroBoost() {
  const icon = $('.hero-launch-icon')
  if (icon) icon.classList.toggle('is-boost', Date.now() < (state.heroBoostUntil || 0))
}

function boostHeroHalo() {
  state.heroBoostUntil = Date.now() + 5000
  if (heroBoostTimer) clearTimeout(heroBoostTimer)
  applyHeroBoost()
  heroBoostTimer = setTimeout(() => {
    heroBoostTimer = null
    state.heroBoostUntil = 0
    applyHeroBoost()
  }, 5000)
}

function updateLaunchUi() {
  const btn = $('.hero-launch')
  const label = $('.hero-launch-label')
  if (label) label.textContent = state.dshLaunching ? t('hero.dshLaunching') : t('hero.openDsh')
  if (btn) btn.disabled = state.dshLaunching === true
}

async function launchDsh() {
  if (state.dshLaunching) return
  if (!state.live) { toast('info', t('dsh.launchNoService')); return }
  if (state.dshRunning === true) { toast('info', t('dsh.alreadyRunning')); return }
  state.dshLaunching = true
  updateLaunchUi()
  try {
    const res = await fetch('/api/dsh/start?confirm=1', { method: 'POST', credentials: 'same-origin' })
    const r = await res.json().catch(() => ({}))
    if (!res.ok || !r.ok) {
      state.dshLaunching = false
      updateLaunchUi()
      toast('bad', (r && r.error) || t('dsh.launchFail'))
      return
    }
    if (r.alreadyRunning) {
      state.dshRunning = true
      updateRuntimeUI()
      state.dshLaunching = false
      updateLaunchUi()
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
    updateLaunchUi()
    toast(up ? 'ok' : 'warn', t(up ? 'dsh.launched' : 'dsh.launchPending'))
  } catch {
    state.dshLaunching = false
    updateLaunchUi()
    toast('bad', t('dsh.launchFail'))
  }
}

function applyLive(d) {
  state.live = d
  document.documentElement.dataset.live = '1'
  if (typeof d.dshRunning === 'boolean') state.dshRunning = d.dshRunning
  const mapSev = (s) => (s === 'bad' || s === 'error') ? 'bad' : s === 'info' ? 'info' : 'warn'
  state.findings = (d.findings || []).map((f) => ({
    id: f.id, key: f.key || '', rule: f.rule || '', sev: mapSev(f.sev), source: f.source || 'rescue',
    fixable: f.plan === 'live-wsbom', plan: f.plan || undefined,
    title: f.title || undefined, ev: f.ev || f.detail || undefined, tip: f.tip || undefined,
    hint: f.hint || '',
  }))
  state.ignored = (d.ignored || []).map((x) => ({
    key: x.key || '', source: x.source || '', rule: x.rule || '', title: x.title || '',
    detail: x.detail || '', at: x.at || '',
  }))
  state.providers = (d.providers || []).map((p) => ({
    id: p.id, version: p.version || '?', status: ['ok', 'missing', 'drift', 'error'].includes(p.status) ? p.status : 'drift',
    caps: p.caps || [], cmd: p.cmd || '', error: p.error || null,
  }))
  state.backups = (d.backups || []).map((b) => ({
    id: b.id, reason: b.reason || '', at: b.at || new Date().toISOString(), files: b.files || 0,
    mb: b.mb || 0, status: b.status || 'ok', creds: b.creds === true,
  }))
  state.checkedAt = d.scanAt ? new Date(d.scanAt) : new Date()
  state.scan = { running: false, done: true, progress: 100, checks: [] }
  render()
}

async function ignoreAllFindings () {
  if (state.ignoringAll) return
  if (!state.live) {
    const before = state.findings.filter((f) => !f.fixable)
    if (before.length === 0) return
    state.findings = state.findings.filter((f) => f.fixable)
    state.ignored.unshift(...before.map((f) => ({
      key: f.key || f.id, title: f.title || t('f.' + f.id + '.title'), detail: f.ev || '', source: f.source || '', at: new Date().toISOString(),
    })))
    render(); toast('ok', t('home.ignoredAll', { n: before.length })); return
  }
  const keys = [...new Set(state.findings.filter((f) => !f.fixable).map((f) => f.key).filter(Boolean))]
  if (keys.length === 0) { toast('info', t('home.ignoreNone')); return }
  state.ignoringAll = true; render()
  let lastError = ''
  let ignored = 0
  for (const key of keys) {
    try {
      const res = await fetch('/api/findings/ignore?confirm=1', {
        method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key }),
      })
      const r = await res.json().catch(() => ({}))
      if (res.ok && r.ok) ignored += 1
      else lastError = (r && r.error) || 'ignore failed'
    } catch { lastError = 'ignore failed' }
  }
  state.ignoringAll = false
  await refreshLive()
  if (ignored === keys.length) toast('ok', t('home.ignoredAll', { n: ignored }))
  else if (ignored > 0) toast('warn', t('home.ignoredAll', { n: ignored }) + ' · ' + t('home.ignoreFail', { error: lastError }))
  else toast('bad', t('home.ignoreFail', { error: lastError || 'ignore failed' }))
  render()
}

async function ignoreFinding(key) {
  if (!state.live || !key) return
  try {
    const res = await fetch('/api/findings/ignore?confirm=1', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key }),
    })
    const r = await res.json().catch(() => ({}))
    if (!res.ok || !r.ok) { toast('bad', (r && r.error) || t('ignored.ignoreFail')); return }
    await refreshLive()
    toast('ok', t('ignored.ignored'))
  } catch {
    toast('bad', t('ignored.ignoreFail'))
  }
}

async function unignoreFinding(key) {
  if (!state.live || !key) return
  try {
    const res = await fetch('/api/findings/unignore?confirm=1', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key }),
    })
    const r = await res.json().catch(() => ({}))
    if (!res.ok || !r.ok) { toast('bad', (r && r.error) || t('ignored.restoreFail')); return }
    await refreshLive()
    closeModal()
    toast('ok', t('ignored.restored'))
  } catch {
    toast('bad', t('ignored.restoreFail'))
  }
}

function openIgnored() {
  if (!state.live) return
  const items = state.ignored || []
  const body = items.length === 0
    ? `<div class="empty">${esc(t('ignored.empty'))}</div>`
    : `<div class="hint" style="margin-bottom:10px">${esc(t('ignored.desc'))}</div>` + items.map((x) => `
        <div class="risk" style="background:transparent">
          <span class="risk-ico info">${ICONS.info}</span>
          <div class="risk-main">
            <div class="risk-t">${esc(x.title || t('ignored.unknown'))}</div>
            ${x.detail ? `<div class="risk-e">${esc(String(x.detail).slice(0, 240))}</div>` : ''}
            <div class="risk-e">${esc(x.source || '')}${x.at ? ' · ' + esc(fmtTime(x.at)) : ''}</div>
          </div>
          <div class="risk-acts"><button class="btn small" data-act="unignore" data-key="${esc(x.key)}">${esc(t('ignored.restore'))}</button></div>
        </div>`).join('')
  openModal(t('ignored.title'), body, `<button class="btn" id="ignored-close">${esc(t('ignored.close'))}</button>`)
  $('#ignored-close').addEventListener('click', closeModal)
}

async function liveFixBom() {
  const f = state.findings.find((x) => x.id === 'wsbom')
  if (!f) return
  const body = `
    <div class="plan-meta">${esc(t('plan.meta', { id: 'live-' + Date.now().toString(36) }))}</div>
    <div class="diff">
      <div class="dhead"><span class="mono">${esc(f.ev || '')}</span></div>
      <div class="drow del"><span class="tag">−</span><span>EF BB BF</span><span class="muted">${esc(t('plan.bom'))}</span></div>
      <div class="drow"><span class="tag"></span><span class="muted">${esc(t('plan.keep'))}</span></div>
    </div>
    <div class="risk-note">${esc(t('plan.risk'))}</div>
    <label class="confirm-line"><input type="checkbox" id="fix-check"><span>${esc(t('plan.confirm'))}</span></label>`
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

async function liveFixAll() {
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
    <label class="confirm-line"><input type="checkbox" id="fix-check"><span>${esc(t('plan.confirm'))}</span></label>`
  const foot = `<button class="btn" id="fix-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="fix-ok" disabled>${esc(t('plan.apply', { n: steps.length + bom.length }))}</button>`
  openModal(t('plan.title'), body, foot)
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

/* ── 更新 / 自动保存 的交互 ─────────────────────────── */
async function fetchUpdate({ check = false } = {}) {
  try {
    const res = await fetch(check ? '/api/update/check' : '/api/update', {
      method: check ? 'POST' : 'GET',
      credentials: 'same-origin',
    })
    const data = await res.json()
    if (data && data.ok) state.update = data
    return data || { ok: false, error: 'empty response' }
  } catch (error) { return { ok: false, error: String(error && error.message ? error.message : error) } }
}

async function fetchAutosave() {
  try {
    const res = await fetch('/api/autosave', { credentials: 'same-origin' })
    const data = await res.json()
    if (data && data.ok) state.autosave = data
    return data || { ok: false, error: 'empty response' }
  } catch (error) { return { ok: false, error: String(error && error.message ? error.message : error) } }
}

async function postJson(url, body) {
  try {
    const res = await fetch(url, {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
    })
    return await res.json()
  } catch (error) { return { ok: false, error: String(error && error.message ? error.message : error) } }
}

async function refreshFeatures() {
  const [u, a] = await Promise.all([fetchUpdate(), fetchAutosave(), fetchPlugins()])
  render()
  if (u && u.ok && u.settings && u.settings.autoCheck) {
    const checkedAt = u.result && u.result.checkedAt ? new Date(u.result.checkedAt).getTime() : 0
    const stale = !checkedAt || Date.now() - checkedAt > 24 * 3600 * 1000
    if (stale) {
      state.updateChecking = true; render()
      const r = await fetchUpdate({ check: true })
      state.updateChecking = false
      if (r && r.ok && r.result && r.result.hasUpdate) toast('info', t('up.new') + ' v' + r.result.latest.version)
      render()
      if (r && r.ok && r.result && r.result.hasUpdate && r.settings && r.settings.autoDownload && !r.downloaded) downloadUpdate()
    } else if (u.result && u.result.hasUpdate) {
      toast('info', t('up.new') + ' v' + u.result.latest.version)
    }
  }
  if (a && a.ok && a.settings && a.settings.enabled) {
    // 状态由服务端调度；这里只确保界面上有最近一次结果
    state.autosave = a
  }
}

async function checkUpdateNow() {
  if (state.updateChecking) return
  state.updateChecking = true; render()
  const r = await fetchUpdate({ check: true })
  state.updateChecking = false
  if (r.ok && r.result) {
    if (r.result.hasUpdate) toast('info', t('up.new') + ' v' + r.result.latest.version)
    else if (r.result.ok !== false) toast('ok', t('up.upToDate'))
    if (r.result.ok === false) toast('bad', t('up.error', { error: r.result.error || 'check failed' }))
    if (r.result.hasUpdate && r.settings && r.settings.autoDownload && !r.downloaded) {
      downloadUpdate()
      return
    }
  } else {
    toast('bad', t('up.error', { error: (r && r.error) || 'check failed' }))
  }
  render()
}

async function saveUpdateSetting(patch) {
  const r = await postJson('/api/update/settings?confirm=1', patch)
  if (r && r.ok) state.update = r
  else toast('bad', t('up.error', { error: (r && r.error) || 'settings failed' }))
  render()
}

async function downloadUpdate() {
  if (state.updateDownloading) return
  state.updateDownloading = true; render()
  const r = await postJson('/api/update/download?confirm=1', {})
  state.updateDownloading = false
  if (r && r.ok) { state.update = r; toast('ok', t('up.downloaded', { name: r.downloaded && r.downloaded.name })) }
  else toast('bad', t('up.error', { error: (r && r.error) || 'download failed' }))
  render()
}

async function openRollbackFlow() {
  if (state.updateRollbackBusy) return
  let rollback = state.update && state.update.rollback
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
  const title = t('up.rollbackTitle')
  const body = `<p style="margin:4px 0 0">${esc(t('up.rollbackConfirm', { version }))}</p>
    <label class="confirm-line"><input type="checkbox" id="rb-check"><span>${esc(t('up.rollbackCheck'))}</span></label>`
  const foot = `<button class="btn" id="rb-cancel">${esc(t('plan.cancel'))}</button><button class="btn danger" id="rb-ok" disabled>${esc(t('up.rollbackTo', { version }))}</button>`
  openModal(title, body, foot)
  const check = $('#rb-check'), ok = $('#rb-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#rb-cancel').addEventListener('click', () => { closeModal() })
  ok.addEventListener('click', async () => {
    closeModal()
    state.updateRollbackBusy = true; render()
    const r = await postJson('/api/update/rollback?confirm=1', {})
    state.updateRollbackBusy = false
    if (r && r.ok) toast('ok', t('up.rollbackStarted', { version: r.version || version }))
    else toast('bad', t('up.error', { error: (r && r.error) || 'rollback failed' }))
    render()
  })
}

async function installUpdate() {
  const r = await postJson('/api/update/install?confirm=1', {})
  if (r && r.ok) { toast('info', t('up.scheduled')); if (!r.scheduled) toast('info', (r && r.message) || '') }
  else toast('bad', t('up.error', { error: (r && r.error) || 'install failed' }))
}

function openUpdateInstall() {
  const title = t('up.installTitle')
  const body = `<p style="margin:4px 0 0">${esc(t('up.installConfirm'))}</p>
    <div class="risk-note">${esc(t('up.manual'))}</div>
    <label class="confirm-line"><input type="checkbox" id="up-check"><span>${esc(t('up.installCheck'))}</span></label>`
  const foot = `<button class="btn" id="up-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="up-ok" disabled>${esc(t('up.install'))}</button>`
  openModal(title, body, foot)
  const check = $('#up-check'), ok = $('#up-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#up-cancel').addEventListener('click', () => { closeModal() })
  ok.addEventListener('click', () => { closeModal(); installUpdate() })
}

function copyReleasePage() {
  const url = (state.update && state.update.result && state.update.result.latest && state.update.result.latest.htmlUrl) || 'https://github.com/harm-m422/dsh-safety-center/releases'
  try { navigator.clipboard.writeText(url).then(() => toast('ok', t('up.releaseCopied', { url })), () => toast('warn', t('tool.copyFail'))) } catch { toast('warn', t('tool.copyFail')) }
}

async function saveAutosave(patch) {
  const r = await postJson('/api/autosave/settings?confirm=1', patch)
  if (r && r.ok) { state.autosave = r; render() }
  else toast('bad', t('as.error', { error: (r && r.error) || 'settings failed' }))
}

async function runAutosaveNow() {
  if (state.autosaveBusy) return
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

function cycleAutosave(field, values) {
  const cfg = (state.autosave && state.autosave.settings) || {}
  const cur = cfg[field]
  const idx = values.indexOf(cur)
  const next = values[(idx + 1) % values.length]
  saveAutosave({ [field]: next })
}

/* ── 插件 的交互 ─────────────────────────────────────── */
async function fetchPlugins() {
  try {
    const res = await fetch('/api/plugins', { credentials: 'same-origin' })
    const data = await res.json()
    if (data && data.ok) state.plugins = data
    return data || { ok: false, error: 'empty response' }
  } catch (error) { return { ok: false, error: String(error && error.message ? error.message : error) } }
}

async function loadMarket({ refresh = false } = {}) {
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

async function afterPluginChange() {
  await fetchPlugins()
  await refreshLive()
  if (state.tab === 'plugins') render()
}

function findPlugin(id) {
  return ((state.plugins && state.plugins.installed) || []).find((p) => p.id === id)
}
function findMarketEntry(id) {
  return ((state.market && state.market.entries) || []).find((e) => e.id === id)
}

function openPluginInstall(id) {
  const e = findMarketEntry(id)
  if (!e) return
  const body = `<p style="margin:4px 0 10px">${esc(e.description || '')}</p>
    <div class="kv"><b>${esc(t('pl.title'))}</b><span>${esc(e.name || e.id)} v${esc(e.version || '')}</span></div>
    <div class="kv"><b>${esc(t('pl.dir'))}</b><span class="mono">${esc(e.id)}</span></div>
    <div class="kv"><b>${esc(t('pl.market'))}</b><span>${esc(e.type === 'js' ? t('pl.type.js') : t('pl.type.cli'))} · ${esc(t('pl.market.risk.' + (e.risk || 'medium')))}</span></div>
    <div class="risk-note">${esc(t('pl.installBody'))}</div>
    <label class="confirm-line"><input type="checkbox" id="plugin-check"><span>${esc(t('pl.installConfirm'))}</span></label>`
  const foot = `<button class="btn" id="plugin-cancel">${esc(t('plan.cancel'))}</button><button class="btn primary" id="plugin-ok" disabled>${esc(t('pl.market.install'))}</button>`
  openModal(t('pl.installTitle', { name: e.name || e.id }), body, foot)
  const check = $('#plugin-check'), ok = $('#plugin-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#plugin-cancel').addEventListener('click', () => closeModal())
  ok.addEventListener('click', async () => {
    ok.disabled = true
    ok.textContent = t('pl.installBusy')
    const r = await postJson('/api/plugins/install?confirm=1', { id })
    closeModal()
    if (r && r.ok) { await afterPluginChange(); toast('ok', t('pl.installDone', { id })) }
    else toast('bad', t('pl.error', { error: (r && r.error) || 'install failed' }))
  })
}

function openPluginUninstall(id) {
  const p = findPlugin(id)
  if (!p) return
  const body = `<p style="margin:4px 0 0">${esc(t('pl.uninstallBody'))}</p><div class="diff" style="margin-top:10px"><div class="drow"><span class="mono">${esc(id)}</span></div></div>`
  const foot = `<button class="btn" id="un-cancel">${esc(t('plan.cancel'))}</button><button class="btn danger" id="un-ok">${esc(t('pl.uninstall'))}</button>`
  openModal(t('pl.uninstallTitle', { name: p.name || p.id }), body, foot)
  $('#un-cancel').addEventListener('click', () => closeModal())
  $('#un-ok').addEventListener('click', async () => {
    const r = await postJson('/api/plugins/uninstall?confirm=1', { id })
    closeModal()
    if (r && r.ok) { await afterPluginChange(); toast('ok', t('pl.uninstallDone', { id })) }
    else toast('bad', t('pl.error', { error: (r && r.error) || 'uninstall failed' }))
  })
}

async function pluginToggle(id, enable) {
  const r = await postJson('/api/plugins/toggle?confirm=1', { id, enabled: enable })
  if (!r || !r.ok) { toast('bad', t('pl.error', { error: (r && r.error) || 'toggle failed' })); return }
  await afterPluginChange()
  const p = findPlugin(id)
  toast('ok', t('pl.toggleDone', { state: enable ? t('pl.enabled') : t('pl.disabled'), name: (p && (p.name || p.id)) || id }))
}

async function pluginReload() {
  const r = await postJson('/api/plugins/reload?confirm=1', {})
  if (!r || !r.ok) { toast('bad', t('pl.error', { error: (r && r.error) || 'reload failed' })); return }
  await afterPluginChange()
  toast('ok', t('pl.reloaded'))
}

async function uiProbeAppMode () {
  try {
    const r = await fetch('/api/health', { credentials: 'same-origin', cache: 'no-store' })
    if (!r.ok) return false
    const d = await r.json()
    return !!(d && d.service === 'dsh-safety-center')
  } catch { return false }
}

async function switchUiVersion (v) {
  if (v !== 'apple') return
  try {
    let target = localStorage.getItem('safety-ui-url-apple')
    if (!target) {
      if (location.protocol === 'file:') target = '../apple/index.html'
      else if (location.pathname.indexOf('/av/') >= 0) target = (await uiProbeAppMode()) ? '../apple/' : '../'
      else target = '/apple/'
    }
    localStorage.setItem('safety-ui-version', 'apple')
    localStorage.setItem('safety-ui-url-apple', target)
    localStorage.setItem('safety-ui-url-classic', location.pathname + location.search)
    try {
      await fetch('/api/ui/version?confirm=1', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ version: 'apple' }) })
    } catch { /* 静态预览没有 API：仍按 localStorage 切换 */ }
    location.href = target.replace(/#.*$/, '') + '#settings'
  } catch { /* ignore */ }
}

async function initLive() {
  const ok = await refreshLive()
  if (ok) {
    toast('ok', state.lang === 'zh' ? '已连接 live：数据来自本机 DSH' : 'live connected: local DSH data')
    if (!runtimePoll) runtimePoll = setInterval(() => { refreshRuntime() }, 3000)
    refreshFeatures()
  }
}

/* ── 事件 ───────────────────────────────────────────── */
function bind() {
  $('#btn-theme').addEventListener('click', () => { state.theme = state.theme === 'light' ? 'dark' : 'light'; localStorage.setItem('safety-theme', state.theme); render() })
  $('#btn-lang').addEventListener('click', () => { state.lang = state.lang === 'zh' ? 'en' : 'zh'; localStorage.setItem('safety-lang', state.lang); render() })
  $('#modal-x').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  $('#modal').addEventListener('click', (e) => { if (e.target === $('#modal')) { closeModal(); toast('info', t('toast.cancel')) } })
  $('#modal-body').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act="unignore"]')
    if (btn) unignoreFinding(btn.dataset.key)
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) { closeModal(); toast('info', t('toast.cancel')) } })
  $('#dsh-pill').addEventListener('click', () => {
    if (state.live) refreshRuntime()
    else { state.dshRunning = !state.dshRunning; render() }
  })

  $('#nav').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]')
    if (tab) {
      state.tab = tab.dataset.tab
      try { history.replaceState(null, '', '#' + state.tab) } catch { /* ignore */ }
      render()
      if (state.tab === 'plugins') {
        if (!state.plugins) fetchPlugins().then(() => { if (state.tab === 'plugins') render() })
        if (!state.market && !state.marketLoading) loadMarket()
      }
    }
  })
  window.addEventListener('hashchange', () => {
    const id = location.hash.replace(/^#/, '')
    if (VIEWS[id] && state.tab !== id) { state.tab = id; render() }
  })
  $('#view').addEventListener('click', (e) => {
    const jump = e.target.closest('[data-tab-jump]')
    if (jump) { state.tab = jump.dataset.tabJump; try { history.replaceState(null, '', '#' + state.tab) } catch { /* ignore */ }; render(); return }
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
    if (a === 'verify-backup') return toast('ok', t('rec.verified', { id: act.dataset.id }))
    if (a === 'restore-preview') return toast('info', t('rec.restorePreview', { id: act.dataset.id }))
    if (a === 'delete-backup') return openDeleteBackup(act.dataset.id)
    if (a === 'backup-now') return toast('ok', t('rec.backupNowToast'))
    if (a === 'undo-incident') {
      const id = act.dataset.id
      state.incidents = state.incidents.filter((i) => i.id !== id)
      render(); toast('info', t('rec.incident.undone')); return
    }
    if (a === 'toggle-dsh') { state.dshRunning = !state.dshRunning; render(); return }
    if (a === 'lang') { state.lang = state.lang === 'zh' ? 'en' : 'zh'; localStorage.setItem('safety-lang', state.lang); render(); return }
    if (a === 'theme') { state.theme = state.theme === 'light' ? 'dark' : 'light'; localStorage.setItem('safety-theme', state.theme); render(); return }
    if (a === 'ui-version') return switchUiVersion(act.dataset.v)
    if (a === 'up-check') return checkUpdateNow()
    if (a === 'up-toggle-auto') return saveUpdateSetting({ autoCheck: !(state.update && state.update.settings && state.update.settings.autoCheck) })
    if (a === 'up-toggle-pre') return saveUpdateSetting({ allowPrerelease: !(state.update && state.update.settings && state.update.settings.allowPrerelease) })
    if (a === 'up-toggle-download') return saveUpdateSetting({ autoDownload: !(state.update && state.update.settings && state.update.settings.autoDownload) })
    if (a === 'up-download') return downloadUpdate()
    if (a === 'up-install') return openUpdateInstall()
    if (a === 'up-rollback') return openRollbackFlow()
    if (a === 'up-release') return copyReleasePage()
    if (a === 'as-toggle') return saveAutosave({ enabled: !(state.autosave && state.autosave.settings && state.autosave.settings.enabled) })
    if (a === 'as-include') return saveAutosave({ includeWorkspaceFiles: !(state.autosave && state.autosave.settings && state.autosave.settings.includeWorkspaceFiles) })
    if (a === 'as-interval') return cycleAutosave('intervalMinutes', [5, 10, 30, 60])
    if (a === 'as-keep') return cycleAutosave('keep', [2, 3, 5, 10])
    if (a === 'as-run') return runAutosaveNow()
    if (a === 'plugins-reload') return pluginReload()
    if (a === 'plugin-toggle') return pluginToggle(act.dataset.id, act.dataset.enable === '1')
    if (a === 'plugin-uninstall') return openPluginUninstall(act.dataset.id)
    if (a === 'market-install') return openPluginInstall(act.dataset.id)
    if (a === 'market-refresh') return loadMarket({ refresh: true })
    if (a === 'copy-cmd') {
      const cmd = act.dataset.cmd
      try { navigator.clipboard.writeText(cmd).then(() => toast('ok', t('tool.copied', { cmd })), () => toast('warn', t('tool.copyFail'))) } catch { toast('warn', t('tool.copyFail')) }
      return
    }
    if (a === 'copy-path') {
      const path = act.dataset.path
      try { navigator.clipboard.writeText(path).then(() => toast('ok', t('set.copied', { path })), () => toast('warn', t('tool.copyFail'))) } catch { toast('warn', t('tool.copyFail')) }
      return
    }
  })
  $('#view').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-sel]')
    if (sel) { state.selected[sel.dataset.sel] = sel.checked; render() }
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

try {
  const bootTab = location.hash.replace(/^#/, '')
  if (VIEWS[bootTab]) state.tab = bootTab
} catch { /* ignore */ }
render()
bind()
initLive()
