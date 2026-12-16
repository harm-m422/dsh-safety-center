/* DSH 安全中心 · 预览页（纯静态，不接后端）。
 * 只演示界面与操作逻辑：预览 → 确认 → 执行 → 撤销；以及 provider/适配器状态。
 * 所有数据都是假的。
 */
'use strict'

const I18N = {
  zh: {
    'nav.safety': '安全中心',
    'nav.foot': '预览页面 · 不接后端',
    'title': 'DSH 安全中心',
    'sub': '{n} 项待处理 · 上次体检 {time}',
    'sub.ok': '一切正常 · 上次体检 {time}',
    'tool.theme': '切换浅色 / 深色主题',
    'tool.lang': '切换语言（中文 / English）',
    'btn.recheck': '重新体检',
    'btn.rechecking': '体检中…',
    'tab.overview': '总览',
    'tab.findings': '检查结果',
    'tab.repair': '修复',
    'tab.backup': '备份',
    'tab.providers': '供应商',
    'tab.incidents': '事故',

    'stat.state': '当前状态',
    'stat.state.ok': '正常',
    'stat.state.warn': '需要关注',
    'stat.state.d': '{e} 错误 · {w} 警告',
    'stat.backup': '最近备份',
    'stat.backup.d': '{files} 个文件 · {size}',
    'stat.backup.none': '还没有备份',
    'stat.providers': '供应商',
    'stat.providers.d': '{on} / {total} 已接入',
    'stat.checked': '上次体检',
    'stat.checked.d': '只读 · 未改动任何文件',

    'ov.todo': '待处理',
    'ov.todo.empty': '没有待处理的发现。',
    'ov.quick': '快捷操作',
    'ov.recent': '最近事故',
    'ov.recent.empty': '还没有事故记录。',
    'ov.all': '查看全部',
    'ov.none': '暂无',

    'btn.view': '查看',
    'btn.preview': '修复预览',
    'btn.backupNow': '现在备份',
    'btn.verify': '验证',
    'btn.restorePrev': '恢复预览',
    'btn.delete': '移到回收站',

    'sev.error': '错误',
    'sev.warn': '警告',
    'sev.info': '提示',
    'src.builtin': '内置',
    'src.provider': '供应商',
    'src.health': 'dsh-plugin-health',
    'src.rescue': 'dsh-rescue-guard',

    'f.wsbom.title': '工作区配置带 UTF-8 BOM',
    'f.wsbom.ev': '~/.dsh/storages/workspace.json · 头 3 字节 EF BB BF',
    'f.wsbom.tip': '工作区文件开头多了看不见的 BOM（EF BB BF），宿主 JSON.parse 会失败 → 点不进工作区、新建失败。修复只删这 3 字节，原文件先备份。',
    'f.profbom.title': 'profile 配置文件带 BOM',
    'f.profbom.ev': '~/.dsh/profiles/web/package.json · 头 3 字节 EF BB BF',
    'f.profbom.tip': 'PowerShell 5.1 的 -Encoding UTF8 会写 BOM；宿主 JSON.parse 直接失败 → 启动崩溃循环。恢复重启也走同一条坏路径，先别点。',
    'f.compat.title': '2 个插件与宿主 0.2.2-rc.1 声明不符',
    'f.compat.ev': 'dsh-plugin-health · compat matrix',
    'f.compat.tip': '由供应商 dsh-plugin-health 计算的兼容矩阵。先对齐版本（删 runtime pin、用应用自带 pnpm、隔离核心包副本）；不要用 allow-version 掩盖。',
    'f.silent.title': '启动时有 1 条静默缺席警告',
    'f.silent.ev': 'dsh web · warning: 1 entries did not activate',
    'f.silent.tip': '0.1.6+ 非 required 插件失败只打 warning，GUI 看不到。这条只是提示，不需要用户操作。',
    'f.secrets.title': '备份包含 .credentials.yaml（明文）',
    'f.secrets.ev': '~/.dsh/guard/backups/20261216-… · containsSecrets=true',
    'f.secrets.tip': '备份目录被同步到云盘 / Git 就是明文泄露面。可以关掉「包含登录凭据」，或把备份移到不同步的位置。',

    'f.action.fix': '修复预览',
    'f.action.open': '打开供应商',
    'f.action.none': '无需操作',

    'plan.wsbom.title': '修复预览 · 工作区 BOM',
    'plan.profbom.title': '修复预览 · profile BOM',
    'plan.meta': 'plan {id} · 5 分钟内有效 · 只有你确认后才会写盘',
    'plan.wsbom.risk': '只删文件开头的 3 个 BOM 字节，内容逐字节不变。原文件会先备份到 ~/.dsh/guard/workspace-backup-<时间>.json。修复后需要重启 DSH 才生效。',
    'plan.profbom.risk': '只删 package.json 开头的 BOM，不重序列化内容。修复前请确认 DSH 已完全退出——否则宿主可能用内存里的旧状态把它写回去。',
    'plan.confirm': '我已确认以上变更（只去 BOM，不改内容）',
    'plan.cancel': '取消',
    'plan.apply': '确认执行',
    'plan.applying': '执行中…',
    'plan.done': '已修复：{name} · 可撤销',
    'plan.undo': '撤销',
    'plan.undone': '已撤销：{name}',
    'plan.undone.toast': '已撤销（预览页只是把发现放回去）',
    'plan.diff.head': '将修改的文件',
    'plan.diff.bom': '去掉开头 3 字节',
    'plan.diff.keep': '其余字节保持不变',
    'plan.backup': '备份到 {path}',

    'repair.title': '可执行的修复',
    'repair.note': '每个修复都走同一套逻辑：预览 → 确认 → 执行 → 可撤销。',
    'repair.providers': '供应商提供的修复（只读展示）',
    'repair.providers.tip': '这些是已接入供应商的能力。预览页只展示，不实际调用；真正实现时由适配器按契约调用。',
    'repair.health': 'dsh-plugin-health：repair / allow-version / 隔离区',
    'repair.rescue': 'dsh-rescue-guard：repair --apply / --undo / cookies / preset',
    'repair.doctor': 'dsh-doctor：scan / recover / checkpoint（未安装）',
    'repair.open': '查看供应商',

    'backup.title': '备份与恢复',
    'backup.tip': '硬链接快照 + 配置包；verify 校验 treeSha256；restore 默认 dry-run，--yes 前先存 pre-restore。',
    'backup.th.id': '快照 ID',
    'backup.th.reason': '原因',
    'backup.th.time': '时间',
    'backup.th.files': '文件',
    'backup.th.size': '大小',
    'backup.th.status': '状态',
    'backup.th.creds': '凭据',
    'backup.status.ok': '正常',
    'backup.status.warn': '需验证',
    'backup.verified': '已验证：{id}（treeSha256 一致）',
    'backup.verifyFail': '验证失败：{id}（预览页不实际校验）',
    'backup.restorePreview': '恢复预览：{id} · 3 项将更改（预览页不实际执行）',
    'backup.deleteTitle': '把快照移到回收站？',
    'backup.deleteBody': '不是物理删除：快照会被移进 trash/，可以找回。是否继续？',
    'backup.deleteOk': '已移到回收站：{id}（可撤销）',
    'backup.undo': '撤销',
    'backup.deleted': '回收站里的快照不会参与恢复。',
    'backup.none': '还没有备份。',
    'backup.contains': '含凭据',
    'backup.noCreds': '无',
    'backup.size': 'MB',

    'prov.title': '供应商 / 适配器',
    'prov.tip': '安全中心不做所有事：广度交给生态插件，通过 npm 布局发现（profile 的 node_modules），按验证过的版本调用它们的 CLI/API。未安装的不自动装。',
    'prov.status.ok': '已接入',
    'prov.status.missing': '未安装',
    'prov.status.drift': '版本漂移',
    'prov.cap': '能力',
    'prov.cmd': '调用',
    'prov.note.ok': '版本已锁定，自检通过',
    'prov.note.missing': '不自动安装；需要你在 profile 里装它',
    'prov.note.drift': '验证过 0.5.x，当前 0.6.0 未验证——先只读或禁用',
    'prov.copy': '复制命令',
    'prov.copied': '已复制命令：{cmd}',
    'prov.copyFail': '复制失败，请手动复制',
    'prov.install': 'pnpm add {name}',

    'inc.title': '事故记录',
    'inc.none': '还没有事故记录。',
    'inc.result.ok': '已恢复',
    'inc.result.undone': '已撤销',
    'inc.undo': '撤销',
    'inc.tip': '每次修复都会记一条：时间、归因、动作、结果、是否可回滚。',
    'inc.done': '已撤销（预览页只是演示）',

    'toast.recheck': '体检完成 · 未改动任何文件',
    'toast.backup': '已备份（预览页不实际写盘）',
    'toast.cancel': '已取消，未改动任何文件',
    'toast.disabled': '这个动作需要先安装供应商',
  },

  en: {
    'nav.safety': 'Safety Center',
    'nav.foot': 'Preview page · no backend',
    'title': 'DSH Safety Center',
    'sub': '{n} items need attention · last check {time}',
    'sub.ok': 'All clear · last check {time}',
    'tool.theme': 'Toggle light / dark',
    'tool.lang': 'Language (中文 / English)',
    'btn.recheck': 'Re-check',
    'btn.rechecking': 'Checking…',
    'tab.overview': 'Overview',
    'tab.findings': 'Findings',
    'tab.repair': 'Repair',
    'tab.backup': 'Backups',
    'tab.providers': 'Providers',
    'tab.incidents': 'Incidents',

    'stat.state': 'Status',
    'stat.state.ok': 'Healthy',
    'stat.state.warn': 'Needs attention',
    'stat.state.d': '{e} errors · {w} warnings',
    'stat.backup': 'Latest backup',
    'stat.backup.d': '{files} files · {size}',
    'stat.backup.none': 'No backups yet',
    'stat.providers': 'Providers',
    'stat.providers.d': '{on} / {total} connected',
    'stat.checked': 'Last check',
    'stat.checked.d': 'read-only · nothing changed',

    'ov.todo': 'To review',
    'ov.todo.empty': 'Nothing to review.',
    'ov.quick': 'Quick actions',
    'ov.recent': 'Recent incidents',
    'ov.recent.empty': 'No incidents yet.',
    'ov.all': 'View all',
    'ov.none': '—',

    'btn.view': 'View',
    'btn.preview': 'Preview fix',
    'btn.backupNow': 'Back up now',
    'btn.verify': 'Verify',
    'btn.restorePrev': 'Preview restore',
    'btn.delete': 'Move to trash',

    'sev.error': 'Error',
    'sev.warn': 'Warning',
    'sev.info': 'Info',
    'src.builtin': 'built-in',
    'src.provider': 'provider',
    'src.health': 'dsh-plugin-health',
    'src.rescue': 'dsh-rescue-guard',

    'f.wsbom.title': 'Workspace config has a UTF-8 BOM',
    'f.wsbom.ev': '~/.dsh/storages/workspace.json · first 3 bytes EF BB BF',
    'f.wsbom.tip': 'An invisible BOM at the start makes the host JSON.parse fail → workspaces cannot be opened. The fix removes only those 3 bytes, after backing the file up.',
    'f.profbom.title': 'Profile config has a BOM',
    'f.profbom.ev': '~/.dsh/profiles/web/package.json · first 3 bytes EF BB BF',
    'f.profbom.tip': 'PowerShell 5.1 -Encoding UTF8 writes a BOM; the host JSON.parse fails → boot crash loop. The recovery-restart path hits the same bad file — do not press it first.',
    'f.compat.title': '2 plugins declare incompatibility with host 0.2.2-rc.1',
    'f.compat.ev': 'dsh-plugin-health · compat matrix',
    'f.compat.tip': 'Computed by the dsh-plugin-health provider. Align versions first (drop runtime pin, use the app pnpm, isolate core package copies); do not mask version mismatch with allow-version.',
    'f.silent.title': '1 silent-absence warning at startup',
    'f.silent.ev': 'dsh web · warning: 1 entries did not activate',
    'f.silent.tip': 'Since 0.1.6 non-required plugins fail with only a warning that the GUI never shows. Informational; no action needed.',
    'f.secrets.title': 'Backup includes .credentials.yaml (plaintext)',
    'f.secrets.ev': '~/.dsh/guard/backups/20261216-… · containsSecrets=true',
    'f.secrets.tip': 'If the backup folder syncs to cloud/Git, credentials leak. Turn off "include login credentials" or move backups out of synced folders.',

    'f.action.fix': 'Preview fix',
    'f.action.open': 'Open provider',
    'f.action.none': 'No action',

    'plan.wsbom.title': 'Fix preview · workspace BOM',
    'plan.profbom.title': 'Fix preview · profile BOM',
    'plan.meta': 'plan {id} · valid for 5 minutes · nothing is written until you confirm',
    'plan.wsbom.risk': 'Removes only the 3 BOM bytes at the start; every other byte stays identical. The original is backed up to ~/.dsh/guard/workspace-backup-<time>.json first. Restart DSH after fixing.',
    'plan.profbom.risk': 'Removes only the BOM from package.json; no re-serialization. Make sure DSH is fully quit first — otherwise the host may rewrite it from its in-memory state.',
    'plan.confirm': 'I confirm these changes (BOM removal only)',
    'plan.cancel': 'Cancel',
    'plan.apply': 'Run fix',
    'plan.applying': 'Running…',
    'plan.done': 'Fixed: {name} · undo available',
    'plan.undo': 'Undo',
    'plan.undone': 'Undone: {name}',
    'plan.undone.toast': 'Undone (preview only restores the finding)',
    'plan.diff.head': 'Files to change',
    'plan.diff.bom': 'remove leading 3 bytes',
    'plan.diff.keep': 'all other bytes unchanged',
    'plan.backup': 'backup to {path}',

    'repair.title': 'Repairs available',
    'repair.note': 'Every repair follows one flow: preview → confirm → apply → undoable.',
    'repair.providers': 'Repairs from providers (read-only here)',
    'repair.providers.tip': 'Capabilities of connected providers. The preview only shows them; in the real build an adapter calls them under contract.',
    'repair.health': 'dsh-plugin-health: repair / allow-version / quarantine',
    'repair.rescue': 'dsh-rescue-guard: repair --apply / --undo / cookies / preset',
    'repair.doctor': 'dsh-doctor: scan / recover / checkpoint (not installed)',
    'repair.open': 'Open providers',

    'backup.title': 'Backups and restore',
    'backup.tip': 'Hardlink snapshots + config bundle; verify checks treeSha256; restore defaults to dry-run and saves pre-restore before --yes.',
    'backup.th.id': 'Snapshot',
    'backup.th.reason': 'Reason',
    'backup.th.time': 'Time',
    'backup.th.files': 'Files',
    'backup.th.size': 'Size',
    'backup.th.status': 'Status',
    'backup.th.creds': 'Creds',
    'backup.status.ok': 'OK',
    'backup.status.warn': 'Verify',
    'backup.verified': 'Verified: {id} (treeSha256 matches)',
    'backup.verifyFail': 'Verify failed: {id} (preview only)',
    'backup.restorePreview': 'Restore preview: {id} · 3 items would change (preview only)',
    'backup.deleteTitle': 'Move snapshot to trash?',
    'backup.deleteBody': 'Not a physical delete: the snapshot moves to trash/ and can be recovered. Continue?',
    'backup.deleteOk': 'Moved to trash: {id} (undo available)',
    'backup.undo': 'Undo',
    'backup.deleted': 'Snapshots in trash are not used by restore.',
    'backup.none': 'No backups yet.',
    'backup.contains': 'creds',
    'backup.noCreds': 'none',

    'prov.title': 'Providers / adapters',
    'prov.tip': 'The center does not do everything itself: breadth comes from ecosystem plugins. It discovers them via npm layout (profile node_modules) and calls their CLI/API at verified versions. Nothing is auto-installed.',
    'prov.status.ok': 'connected',
    'prov.status.missing': 'not installed',
    'prov.status.drift': 'version drift',
    'prov.cap': 'Capabilities',
    'prov.cmd': 'Invocation',
    'prov.note.ok': 'pinned version, self-check passed',
    'prov.note.missing': 'not auto-installed; add it to the profile yourself',
    'prov.note.drift': 'verified 0.5.x, current 0.6.0 unverified — read-only or disabled first',
    'prov.copy': 'Copy command',
    'prov.copied': 'Copied: {cmd}',
    'prov.copyFail': 'Copy failed, copy it manually',
    'prov.install': 'pnpm add {name}',

    'inc.title': 'Incidents',
    'inc.none': 'No incidents yet.',
    'inc.result.ok': 'recovered',
    'inc.result.undone': 'undone',
    'inc.undo': 'Undo',
    'inc.tip': 'Every repair records one entry: time, cause, actions, result, rollback availability.',
    'inc.done': 'Undone (preview only)',

    'toast.recheck': 'Check finished · nothing changed',
    'toast.backup': 'Backup taken (preview does not write)',
    'toast.cancel': 'Cancelled, nothing changed',
    'toast.disabled': 'Install the provider first',
  },
}

const state = {
  lang: localStorage.getItem('safety-lang') || 'zh',
  theme: localStorage.getItem('safety-theme') || 'light',
  tab: 'overview',
  checkedAt: new Date(),
  findings: [
    { id: 'wsbom', sev: 'error', source: 'builtin', fixable: true, plan: 'wsbom' },
    { id: 'profbom', sev: 'warn', source: 'builtin', fixable: true, plan: 'profbom' },
    { id: 'compat', sev: 'warn', source: 'health', fixable: false },
    { id: 'silent', sev: 'info', source: 'builtin', fixable: false },
    { id: 'secrets', sev: 'warn', source: 'builtin', fixable: false },
  ],
  plans: {
    wsbom: {
      id: 'plan-7c3e-ws',
      titleKey: 'plan.wsbom.title',
      riskKey: 'plan.wsbom.risk',
      file: '~/.dsh/storages/workspace.json',
      backup: '~/.dsh/guard/workspace-backup-20261216-024500.json',
      removeFinding: 'wsbom',
    },
    profbom: {
      id: 'plan-b2a1-profile',
      titleKey: 'plan.profbom.title',
      riskKey: 'plan.profbom.risk',
      file: '~/.dsh/profiles/web/package.json',
      backup: '~/.dsh/guard/workspace-backup-20261216-024500.json',
      removeFinding: 'profbom',
    },
  },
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
    { id: 'inc-20261215-1', at: '2026-12-15T21:40:00+08:00', titleKey: 'f.wsbom.title', result: 'ok', undoable: true },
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

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function fmtTime(d) {
  const date = d instanceof Date ? d : new Date(d)
  try {
    return new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en-US', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(date)
  } catch { return date.toISOString().slice(5, 16).replace('T', ' ') }
}

const TABS = ['overview', 'findings', 'repair', 'backup', 'providers', 'incidents']

function counts() {
  const e = state.findings.filter((f) => f.sev === 'error').length
  const w = state.findings.filter((f) => f.sev === 'warn').length
  return { e, w, total: state.findings.length }
}

/* ── 静态文本翻译 ───────────────────────────────────────── */
function translateStatic() {
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n) })
  $$('[data-tip-key]').forEach((el) => { el.dataset.tip = t(el.dataset.tipKey) })
  $('#btn-lang').dataset.tip = t('tool.lang')
  $('#btn-lang').textContent = state.lang === 'zh' ? 'EN' : '中'
  $('#btn-theme').dataset.tip = t('tool.theme')
}

/* ── 渲染：tab 栏 ───────────────────────────────────────── */
function renderTabs() {
  const c = counts()
  const countsFor = {
    overview: null,
    findings: c.total,
    repair: Object.keys(state.plans).filter((pid) => state.findings.some((f) => f.plan === pid)).length,
    backup: state.backups.length,
    providers: state.providers.filter((p) => p.status === 'ok').length + '/' + state.providers.length,
    incidents: state.incidents.length,
  }
  $('#tabs').innerHTML = TABS.map((id) => {
    const n = countsFor[id]
    let cls = ''
    if (id === 'findings' && c.e > 0) cls = 'bad'
    else if (id === 'findings' && c.w > 0) cls = 'warn'
    const badge = n ? `<span class="count ${cls}">${n}</span>` : ''
    return `<button class="tab ${state.tab === id ? 'active' : ''}" role="tab" data-tab="${id}" aria-selected="${state.tab === id}">${esc(t('tab.' + id))}${badge}</button>`
  }).join('')
}

/* ── 渲染：总览 ─────────────────────────────────────────── */
function renderOverview() {
  const c = counts()
  const ok = c.e === 0 && c.w === 0
  const last = state.backups[0]
  const on = state.providers.filter((p) => p.status === 'ok').length
  const top = state.findings.slice(0, 3)
  return `
    <div class="grid cols-4">
      <div class="card stat">
        <div class="k">${esc(t('stat.state'))}</div>
        <div class="v">${esc(ok ? t('stat.state.ok') : t('stat.state.warn'))}</div>
        <div class="d">${esc(t('stat.state.d', { e: c.e, w: c.w }))}</div>
      </div>
      <div class="card stat">
        <div class="k">${esc(t('stat.backup'))}</div>
        <div class="v">${last ? esc(last.mb + ' MB') : esc('—')}</div>
        <div class="d">${last ? esc(t('stat.backup.d', { files: last.files, size: last.mb + ' MB' })) : esc(t('stat.backup.none'))}</div>
      </div>
      <div class="card stat">
        <div class="k">${esc(t('stat.providers'))}</div>
        <div class="v">${on} / ${state.providers.length}</div>
        <div class="d">${esc(t('stat.providers.d', { on, total: state.providers.length }))}</div>
      </div>
      <div class="card stat">
        <div class="k">${esc(t('stat.checked'))}</div>
        <div class="v">${esc(fmtTime(state.checkedAt))}</div>
        <div class="d">${esc(t('stat.checked.d'))}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('ov.todo'))}</div>
        <button class="btn small ghost" data-tab-jump="findings">${esc(t('ov.all'))} →</button>
      </div>
      ${top.length === 0 ? `<div class="empty">${esc(t('ov.todo.empty'))}</div>` : top.map((f) => findingRow(f)).join('')}
    </div>

    <div class="grid cols-2">
      <div class="card">
        <div class="card-head"><div class="card-title">${esc(t('ov.quick'))}</div></div>
        <div class="row">
          <button class="btn primary" data-act="recheck">${esc(t('btn.recheck'))}</button>
          <button class="btn" data-act="backup-now">${esc(t('btn.backupNow'))}</button>
          <button class="btn" data-tab-jump="repair">${esc(t('tab.repair'))}</button>
        </div>
      </div>
      <div class="card">
        <div class="card-head">
          <div class="card-title">${esc(t('ov.recent'))}</div>
          <button class="btn small ghost" data-tab-jump="incidents">${esc(t('ov.all'))} →</button>
        </div>
        ${state.incidents.length === 0 ? `<div class="empty">${esc(t('ov.recent.empty'))}</div>` : state.incidents.slice(0, 2).map((i) => `
          <div class="row" style="padding:6px 0;border-bottom:1px solid var(--border-2)">
            <span class="dot ok"></span>
            <span style="font-size:12px">${esc(t(i.titleKey))}</span>
            <span class="muted mono">${esc(fmtTime(i.at))}</span>
            <span class="right badge ok">${esc(t('inc.result.' + i.result))}</span>
          </div>`).join('')}
      </div>
    </div>
  `
}

/* ── 行：发现项 ─────────────────────────────────────────── */
function findingRow(f) {
  const sevLabel = t('sev.' + f.sev)
  const src = t('src.' + f.source)
  let actions = ''
  if (f.fixable && f.plan) {
    actions = `<button class="btn small" data-act="preview-plan" data-plan="${f.plan}">${esc(t('btn.preview'))}</button>`
  } else if (f.source !== 'builtin') {
    actions = `<button class="btn small" data-tab-jump="providers">${esc(t('f.action.open'))}</button>`
  } else {
    actions = `<span class="hint">${esc(t('f.action.none'))}</span>`
  }
  const sevCls = f.sev === 'error' ? 'bad' : f.sev
  return `
    <div class="finding">
      <span class="dot ${sevCls} sev"></span>
      <div style="min-width:0">
        <div class="ft">${esc(t('f.' + f.id + '.title'))}</div>
        <div class="ev">${esc(t('f.' + f.id + '.ev'))}</div>
        <div class="fm">
          <span class="badge ${sevCls}">${esc(sevLabel)}</span>
          <span class="badge dim" data-tip="${esc(t('f.' + f.id + '.tip'))}">${esc(src)}</span>
        </div>
      </div>
      <div class="factions">${actions}</div>
    </div>`
}

/* ── 渲染：检查结果 ─────────────────────────────────────── */
function renderFindings() {
  const list = state.findings
  return `
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('tab.findings'))} <span class="chip">${state.lang === 'zh' ? '只读' : 'read-only'}</span></div>
        <button class="btn small" data-act="recheck">${esc(t('btn.recheck'))}</button>
      </div>
      ${list.length === 0 ? `<div class="empty">${esc(t('ov.todo.empty'))}</div>` : list.map((f) => findingRow(f)).join('')}
    </div>`
}

/* ── 渲染：修复 ─────────────────────────────────────────── */
function renderRepair() {
  const plans = Object.entries(state.plans).filter(([, p]) => state.findings.some((f) => f.plan === p.id))
  return `
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('repair.title'))}</div></div>
      <div class="hint" style="margin-bottom:10px">${esc(t('repair.note'))}</div>
      ${plans.length === 0 ? `<div class="empty">${esc(t('ov.todo.empty'))}</div>` : plans.map(([pid, p]) => `
        <div class="finding" style="align-items:center">
          <div style="min-width:0">
            <div class="ft">${esc(t('f.' + p.removeFinding + '.title'))}</div>
            <div class="ev">${esc(p.file)}</div>
          </div>
          <div class="factions"><button class="btn small primary" data-act="preview-plan" data-plan="${pid}">${esc(t('btn.preview'))}</button></div>
        </div>`).join('')}
    </div>

    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('repair.providers'))} <span class="badge dim" data-tip="${esc(t('repair.providers.tip'))}">?</span></div>
        <button class="btn small ghost" data-tab-jump="providers">${esc(t('repair.open'))} →</button>
      </div>
      <div class="row" style="flex-direction:column;align-items:stretch;gap:6px">
        <div class="row"><span class="dot ok"></span><span class="mono">${esc(t('repair.health'))}</span></div>
        <div class="row"><span class="dot ok"></span><span class="mono">${esc(t('repair.rescue'))}</span></div>
        <div class="row"><span class="dot"></span><span class="mono muted">${esc(t('repair.doctor'))}</span></div>
      </div>
    </div>`
}

/* ── 渲染：备份 ─────────────────────────────────────────── */
function renderBackup() {
  const b = state.backups
  return `
    <div class="card">
      <div class="card-head">
        <div class="card-title">${esc(t('backup.title'))} <span class="badge dim" data-tip="${esc(t('backup.tip'))}">?</span></div>
        <button class="btn small primary" data-act="backup-now">${esc(t('btn.backupNow'))}</button>
      </div>
      ${b.length === 0 ? `<div class="empty">${esc(t('backup.none'))}</div>` : `
      <table class="tbl">
        <thead><tr>
          <th>${esc(t('backup.th.id'))}</th><th>${esc(t('backup.th.reason'))}</th><th>${esc(t('backup.th.time'))}</th>
          <th class="num">${esc(t('backup.th.files'))}</th><th class="num">${esc(t('backup.th.size'))}</th>
          <th>${esc(t('backup.th.status'))}</th><th>${esc(t('backup.th.creds'))}</th><th></th>
        </tr></thead>
        <tbody>
          ${b.map((x) => `
          <tr>
            <td class="mono">${esc(x.id)}</td>
            <td>${esc(x.reason)}</td>
            <td class="mono">${esc(fmtTime(x.at))}</td>
            <td class="num">${x.files}</td>
            <td class="num">${x.mb} MB</td>
            <td><span class="badge ${x.status === 'ok' ? 'ok' : 'warn'}">${esc(t('backup.status.' + x.status))}</span></td>
            <td>${x.creds ? `<span class="badge warn" data-tip="${esc(t('f.secrets.tip'))}">${esc(t('backup.contains'))}</span>` : `<span class="hint">${esc(t('backup.noCreds'))}</span>`}</td>
            <td><div class="acts">
              <button class="btn small" data-act="verify-backup" data-id="${esc(x.id)}">${esc(t('btn.verify'))}</button>
              <button class="btn small" data-act="restore-preview" data-id="${esc(x.id)}">${esc(t('btn.restorePrev'))}</button>
              <button class="btn small danger" data-act="delete-backup" data-id="${esc(x.id)}">${esc(t('btn.delete'))}</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>`}
    </div>`
}

/* ── 渲染：供应商 ───────────────────────────────────────── */
function renderProviders() {
  const stClass = { ok: 'ok', missing: 'dim', drift: 'warn' }
  return `
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('prov.title'))} <span class="badge dim" data-tip="${esc(t('prov.tip'))}">?</span></div></div>
      ${state.providers.map((p) => `
        <div class="provider">
          <span class="dot ${p.status === 'ok' ? 'ok' : p.status === 'drift' ? 'warn' : ''}"></span>
          <div style="min-width:0;flex:1 1 auto">
            <div class="pname">${esc(p.id)} <span class="chip">v${esc(p.version)}</span></div>
            <div class="pmeta">${esc(t('prov.note.' + p.status))}</div>
            <div style="margin-top:4px">${p.caps.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
          </div>
          <div class="right" style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
            <span class="badge ${stClass[p.status]}">${esc(t('prov.status.' + p.status))}</span>
            <button class="btn small" data-act="copy-cmd" data-cmd="${esc(p.status === 'missing' ? 'pnpm add ' + p.id : p.cmd)}">${esc(t('prov.copy'))}</button>
          </div>
        </div>`).join('')}
      <div class="hint" style="margin-top:8px">${esc(t('prov.note.missing'))}</div>
    </div>`
}

/* ── 渲染：事故 ─────────────────────────────────────────── */
function renderIncidents() {
  return `
    <div class="card">
      <div class="card-head"><div class="card-title">${esc(t('inc.title'))} <span class="badge dim" data-tip="${esc(t('inc.tip'))}">?</span></div></div>
      ${state.incidents.length === 0 ? `<div class="empty">${esc(t('inc.none'))}</div>` : state.incidents.map((i) => `
        <div class="finding" style="align-items:center">
          <span class="dot ${i.result === 'ok' ? 'ok' : 'warn'}"></span>
          <div style="min-width:0;flex:1 1 auto">
            <div class="ft">${esc(t(i.titleKey))}</div>
            <div class="ev">${esc(i.id)} · ${esc(fmtTime(i.at))}</div>
          </div>
          <div class="factions">
            <span class="badge ${i.result === 'ok' ? 'ok' : 'dim'}">${esc(t('inc.result.' + i.result))}</span>
            ${i.undoable ? `<button class="btn small" data-act="undo-incident" data-id="${esc(i.id)}">${esc(t('inc.undo'))}</button>` : ''}
          </div>
        </div>`).join('')}
    </div>`
}

function renderContent() {
  const map = { overview: renderOverview, findings: renderFindings, repair: renderRepair, backup: renderBackup, providers: renderProviders, incidents: renderIncidents }
  $('#content').innerHTML = (map[state.tab] || renderOverview)()
}

function renderAll() {
  document.documentElement.dataset.theme = state.theme
  document.documentElement.dataset.lang = state.lang
  document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en'
  const c = counts()
  $('#subtitle').textContent = c.total === 0 ? t('sub.ok', { time: fmtTime(state.checkedAt) }) : t('sub', { n: c.total, time: fmtTime(state.checkedAt) })
  translateStatic()
  renderTabs()
  renderContent()
  updateRecheckBtn()
}

/* ── 重新体检（模拟） ───────────────────────────────────── */
let rechecking = false
function updateRecheckBtn() {
  const btn = $('#btn-recheck')
  btn.disabled = rechecking
  btn.textContent = rechecking ? '◌ ' + t('btn.rechecking') : t('btn.recheck')
}
function doRecheck() {
  if (rechecking) return
  rechecking = true
  updateRecheckBtn()
  setTimeout(() => {
    rechecking = false
    state.checkedAt = new Date()
    renderAll()
    toast('ok', t('toast.recheck'))
  }, 800)
}

/* ── Toast ──────────────────────────────────────────────── */
function toast(kind, text, action) {
  const box = $('#toasts')
  const el = document.createElement('div')
  el.className = 'toast ' + kind
  el.innerHTML = `<span class="tx">${esc(text)}</span>` + (action ? `<button class="tbtn" data-toast-act="1">${esc(action.label)}</button>` : '')
  if (action) $('[data-toast-act]', el).addEventListener('click', () => { action.run(); el.remove() })
  box.appendChild(el)
  setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 320) }, action ? 8000 : 4200)
}

/* ── 弹窗 ───────────────────────────────────────────────── */
let modalOnConfirm = null
function openModal(title, html, footHtml, onConfirm) {
  $('#modal-title').textContent = title
  $('#modal-body').innerHTML = html
  $('#modal-foot').innerHTML = footHtml
  $('#modal').hidden = false
  modalOnConfirm = onConfirm
  const first = $('.modal input, .modal button') || $('#modal')
  try { first.focus() } catch { /* 预览页 */ }
}
function closeModal() {
  $('#modal').hidden = true
  modalOnConfirm = null
}

function openPlan(planKey) {
  const p = state.plans[planKey]
  if (!p) return
  const body = `
    <div class="plan-meta">${esc(t('plan.meta', { id: p.id }))}</div>
    <div class="diff">
      <div class="dhead"><span class="mono">${esc(p.file)}</span><span class="badge info">${esc(t('plan.diff.head'))}</span></div>
      <div class="drow del"><span class="tag">−</span><span>EF BB BF</span><span class="muted">${esc(t('plan.diff.bom'))}</span></div>
      <div class="drow"><span class="tag"></span><span class="muted">${esc(t('plan.diff.keep'))}</span></div>
    </div>
    <div class="risk">${esc(t(p.riskKey))}</div>
    <div class="kv"><b>${esc(t('plan.backup', { path: p.backup }))}</b></div>
    <label class="confirm-line"><input type="checkbox" id="plan-check"><span>${esc(t('plan.confirm'))}</span></label>`
  const foot = `<button class="btn" id="plan-cancel">${esc(t('plan.cancel'))}</button>
    <button class="btn primary" id="plan-ok" disabled>${esc(t('plan.apply'))}</button>`
  openModal(t(p.titleKey), body, foot)
  const check = $('#plan-check')
  const ok = $('#plan-ok')
  check.addEventListener('change', () => { ok.disabled = !check.checked })
  $('#plan-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  ok.addEventListener('click', () => {
    ok.disabled = true
    ok.innerHTML = `<span class="spinner"></span> ${esc(t('plan.applying'))}`
    setTimeout(() => {
      // 执行：移除发现项，加事故，允许撤销
      const before = state.findings.slice()
      state.findings = state.findings.filter((f) => f.plan !== planKey)
      const inc = { id: 'inc-' + Date.now(), at: new Date().toISOString(), titleKey: 'f.' + p.removeFinding + '.title', result: 'ok', undoable: true, undoPlan: planKey, before }
      state.incidents.unshift(inc)
      closeModal()
      renderAll()
      toast('ok', t('plan.done', { name: t(p.titleKey).replace(/^.*?·\s*/, '') }), {
        label: t('plan.undo'),
        run: () => {
          state.findings = before
          state.incidents = state.incidents.filter((x) => x.id !== inc.id)
          renderAll()
          toast('info', t('plan.undone.toast'))
        },
      })
    }, 800)
  })
}

function openDeleteBackup(id) {
  const b = state.backups.find((x) => x.id === id)
  if (!b) return
  const body = `<p style="margin:4px 0 0">${esc(t('backup.deleteBody'))}</p>
    <div class="diff" style="margin-top:10px"><div class="drow"><span class="mono">${esc(id)}</span></div></div>`
  const foot = `<button class="btn" id="del-cancel">${esc(t('plan.cancel'))}</button>
    <button class="btn danger" id="del-ok">${esc(t('btn.delete'))}</button>`
  openModal(t('backup.deleteTitle'), body, foot)
  $('#del-cancel').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  $('#del-ok').addEventListener('click', () => {
    state.backups = state.backups.filter((x) => x.id !== id)
    closeModal()
    renderAll()
    toast('warn', t('backup.deleteOk', { id }), {
      label: t('backup.undo'),
      run: () => { state.backups.unshift(b); renderAll(); state.backups.sort((a, c) => new Date(c.at) - new Date(a.at)); renderAll() },
    })
  })
}

/* ── 事件 ───────────────────────────────────────────────── */
function bind() {
  $('#btn-theme').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light'
    localStorage.setItem('safety-theme', state.theme)
    renderAll()
  })
  $('#btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh'
    localStorage.setItem('safety-lang', state.lang)
    renderAll()
  })
  $('#btn-recheck').addEventListener('click', doRecheck)
  $('#modal-x').addEventListener('click', () => { closeModal(); toast('info', t('toast.cancel')) })
  $('#modal').addEventListener('click', (e) => { if (e.target === $('#modal')) { closeModal(); toast('info', t('toast.cancel')) } })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) { closeModal(); toast('info', t('toast.cancel')) } })

  $('#tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('[data-tab]')
    if (tab) { state.tab = tab.dataset.tab; renderAll() }
  })
  $('#content').addEventListener('click', (e) => {
    const jump = e.target.closest('[data-tab-jump]')
    if (jump) { state.tab = jump.dataset.tabJump; renderAll(); return }
    const act = e.target.closest('[data-act]')
    if (!act) return
    const a = act.dataset.act
    if (a === 'recheck') return doRecheck()
    if (a === 'backup-now') return toast('ok', t('toast.backup'))
    if (a === 'preview-plan') return openPlan(act.dataset.plan)
    if (a === 'verify-backup') return toast('ok', t('backup.verified', { id: act.dataset.id }))
    if (a === 'restore-preview') return toast('info', t('backup.restorePreview', { id: act.dataset.id }))
    if (a === 'delete-backup') return openDeleteBackup(act.dataset.id)
    if (a === 'undo-incident') {
      const id = act.dataset.id
      const inc = state.incidents.find((i) => i.id === id)
      if (inc) {
        if (inc.before) state.findings = inc.before
        state.incidents = state.incidents.filter((i) => i.id !== id)
        renderAll()
        toast('info', t('inc.done'))
      }
      return
    }
    if (a === 'copy-cmd') {
      const cmd = act.dataset.cmd
      try {
        navigator.clipboard.writeText(cmd).then(() => toast('ok', t('prov.copied', { cmd })), () => toast('warn', t('prov.copyFail')))
      } catch { toast('warn', t('prov.copyFail')) }
    }
  })
}

renderAll()
bind()
