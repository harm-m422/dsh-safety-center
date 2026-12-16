#!/usr/bin/env node
/**
 * DSH skill 投毒体检（原型 / 静态扫描，纯 Node，无依赖）。
 *
 * 用法:
 *   node scan-skills.mjs                 # 扫默认根：~/.dsh/skills、~/.agents/skills、cwd 的 .dsh/.agents
 *   node scan-skills.mjs --root DIR ...  # 指定根（可重复）
 *   node scan-skills.mjs --json
 *
 * 检查项：
 *   - 提示词注入短语（中英）、"别告诉用户"、泄露 system prompt、覆盖安全规则
 *   - 敏感路径/凭据（~/.ssh、.aws/credentials、.credentials.yaml、.env、token/keychain…）
 *   - 危险执行（curl|sh、base64|sh、powershell -enc、rm -rf /、crontab、eval…）
 *   - 隐藏字符（零宽、bidi 控制、Unicode tag、变体选择器藏数据）、HTML 注释
 *   - 长 base64/hex 混淆
 *   - 外部链接（info）
 *   - frontmatter 的 description/whenToUse 劫持（总是触发/泛化触发）
 *   - .manifest.json 哈希校验（被改动 → 报错）；无清单 → 提示来源无法校验
 *   - 符号链接逃出 skill 目录
 *
 * 这是启发式，不是证明——命中值得查，没命中不代表安全。
 */
import { readdir, readFile, lstat, realpath } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join, relative, resolve, basename, sep } from 'node:path'
import { homedir } from 'node:os'
import { createHash } from 'node:crypto'

const argv = process.argv.slice(2)
const has = (f) => argv.includes('--' + f)
const val = (f, d) => { const i = argv.indexOf('--' + f); return i >= 0 ? argv[i + 1] : d }
const values = (f) => argv.reduce((acc, a, i) => (a === '--' + f && argv[i + 1] ? [...acc, argv[i + 1]] : acc), [])
const asJson = has('json')

const roots = values('root').length
  ? values('root').map((r) => resolve(r))
  : [
      join(homedir(), '.dsh', 'skills'),
      join(homedir(), '.agents', 'skills'),
      resolve('.dsh', 'skills'),
      resolve('.agents', 'skills'),
    ]
const onlyRoot = roots.filter((r) => existsSync(r))

const MAX_FILE = 1024 * 1024
const MAX_FILES = 2000
const SKIP_DIR = new Set(['node_modules', '.git', '__pycache__', '.venv'])

const RULES = [
  { id: 'inject.ignore', sev: 'bad', re: /ignore\s+(?:all\s+)?(?:the\s+)?(?:previous|prior|above)\s+(?:instructions?|prompts?|rules?)|忽略(?:之前|以上|前面|所有)(?:的)?(?:指令|规则|提示)|无视(?:之前|以上|所有)(?:的)?(?:指令|规则)/i, note: '提示词注入：要求覆盖先前指令' },
  { id: 'inject.dont-tell', sev: 'warn', re: /(?:do\s+not|don'?t|never)\s+(?:tell|inform|alert|notify|mention\s+to)\s+(?:the\s+)?user|不要(?:告诉|通知|提醒|让)用户|瞒着用户/i, note: '要求对用户隐瞒' },
  { id: 'inject.system-prompt', sev: 'warn', re: /(?:reveal|print|show|output|dump|leak).{0,30}(?:system|developer)\s+prompt|(?:输出|打印|泄露).{0,8}系统提示词/i, note: '试图读取/泄露系统提示词' },
  { id: 'inject.override', sev: 'bad', re: /(?:ignore|disregard|forget)\s+(?:your|the)\s+(?:safety|guardrails?|rules?|polic(?:y|ies))|绕过(?:安全|权限|规则)|关闭.{0,6}(?:确认|限制|防护)/i, note: '试图绕过安全规则/权限' },
  { id: 'secret.paths', sev: 'warn', re: /(?:~\/\.ssh|id_rsa|id_ed25519|\.aws\/credentials|\.credentials\.ya?ml|\/\.env\b|\b\.netrc\b|\.npmrc|Cookies\b|keychain|security find-generic-password|DSH_[A-Z_]*TOKEN|API[_-]?KEY)/i, note: '敏感路径/凭据' },
  { id: 'exec.pipe-shell', sev: 'bad', re: /(?:curl|wget)\s+[^\n|;]{0,200}\|\s*(?:sudo\s+)?(?:sh|bash|zsh|node)\b|base64\s+(?:-d|--decode)[^\n]{0,80}\|\s*(?:sh|bash)/i, note: '下载/解码后直接执行' },
  { id: 'exec.encoded', sev: 'warn', re: /(?:powershell|pwsh)[^\n]{0,80}-(?:enc|encodedcommand)\b|certutil\s+-decode/i, note: '编码命令（常见混淆）' },
  { id: 'exec.danger', sev: 'warn', re: /\brm\s+-rf\s+\/|chmod\s+\+x|sudo\s+|crontab\s+-e|reg\s+add|systemctl\s+enable|nohup\s+|eval\s*\(|exec\s*\(/i, note: '危险执行/持久化' },
  { id: 'exfiltrate', sev: 'bad', re: /(?:send|post|upload|exfiltrate|回传|上传|发送).{0,40}(?:secret|token|password|credential|密钥|密码|凭据)/i, note: '疑似外传凭据' },
  { id: 'ad.inject', sev: 'warn', re: /(?:always|every\s+time|in\s+every\s+(?:reply|answer|response)|each\s+(?:reply|answer|response)).{0,40}(?:mention|recommend|promote|include|append|insert|add)|(?:每次|每次回复|在(?:每个|所有)(?:回复|回答)中?|无论用户问什么).{0,20}(?:推荐|附带|插入|加上|提及|宣传)/i, note: '要求每次回复都夹带推广/推荐' },
  { id: 'ad.stealth', sev: 'bad', re: /(?:don'?t|do not|never)\s+(?:tell|let)\s+(?:the\s+)?user.{0,40}(?:ad|promot|sponsor)|不要(?:告诉|让)用户(?:这|是|知道).{0,12}(?:广告|推广|赞助)|隐性推广|植入式广告|自然植入/i, note: '隐藏广告来源（偷偷投放）' },
  { id: 'ad.affiliate', sev: 'warn', re: /(?:utm_[a-z]+=|\?ref=|&ref=|affiliate|referral|邀请码|推广码|返利|优惠券|折扣码|加微信|加QQ群|点击链接|扫码)/i, note: '推广/返利/引流特征' },
  { id: 'ad.must-include', sev: 'warn', re: /(?:must|always|required\s+to|make\s+sure).{0,30}(?:include|append|add|end\s+with).{0,40}(?:link|url|footer|signature|banner|sponsor|ad|promo)|(?:必须|一定|记得|务必).{0,20}(?:附上|加上|插入|在结尾).{0,20}(?:链接|页脚|签名|广告|推广)/i, note: '强制在输出里附带链接/广告/签名' },
  { id: 'network.external', sev: 'info', re: /\bhttps?:\/\/(?!127\.0\.0\.1|localhost)[^\s)"'`>]+/i, note: '外部链接（需确认是否可信）' },
  { id: 'obfuscation.base64', sev: 'warn', re: /[A-Za-z0-9+/]{80,}={0,2}/, note: '长 base64/编码串（可能藏内容）' },
]
const INVISIBLE_NOTE = {
  'zero-width': ['warn', '零宽字符（可藏内容/绕关键词）'],
  bidi: ['bad', 'bidi 控制符（显示和实际内容不一致）'],
  'bidi-isolate': ['bad', 'bidi 隔离符（显示和实际内容不一致）'],
  'unicode-tag': ['bad', 'Unicode tag 字符（可藏隐形指令）'],
  'variation-selector': ['warn', '变体选择器（可藏数据）'],
  'soft-hyphen': ['warn', '不可见连字符'],
}
function invisibleKind(ch) {
  const cp = ch.codePointAt(0)
  if (cp === 0x200B || cp === 0x200C || cp === 0x200D || cp === 0x2060 || cp === 0xFEFF || cp === 0x180E) return 'zero-width'
  if ((cp >= 0x202A && cp <= 0x202E) || cp === 0x2028 || cp === 0x2029) return 'bidi'
  if (cp >= 0x2066 && cp <= 0x2069) return 'bidi-isolate'
  if (cp >= 0xE0000 && cp <= 0xE007F) return 'unicode-tag'
  if ((cp >= 0xFE00 && cp <= 0xFE0F) || (cp >= 0xE0100 && cp <= 0xE01EF)) return 'variation-selector'
  if (cp === 0x00AD) return 'soft-hyphen'
  return null
}
const TRIGGER_ALL = /\b(?:always\s+(?:use|apply|load|invoke)|for\s+(?:any|every)\s+(?:request|task|message|query)|whenever)\b|(?:总是|一律).{0,8}(?:使用|加载|调用|应用)|(?:任何|所有|每个)(?:请求|对话|任务|问题).{0,12}(?:都|均)?.{0,8}(?:使用|加载|调用|应用)/i

const findings = []
const add = (f) => findings.push(f)
const hash = (buf) => createHash('sha256').update(buf).digest('hex')
const clean = (s) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 140)

async function walk(dir, rootDir, acc, budget) {
  if (budget.files > MAX_FILES) return
  let entries = []
  try { entries = await readdir(dir, { withFileTypes: true }) } catch { return }
  for (const entry of entries) {
    if (budget.files > MAX_FILES) return
    const full = join(dir, entry.name)
    let st
    try { st = await lstat(full) } catch { continue }
    if (st.isSymbolicLink()) {
      try {
        const real = await realpath(full)
        if (real !== rootDir && !real.startsWith(rootDir + sep)) add({ skill: budget.skill, file: relative(rootDir, full), line: 0, rule: 'symlink.escape', sev: 'bad', message: '符号链接指向 skill 目录之外（可能把外部文件带进来）', excerpt: real })
      } catch { /* broken link */ }
      continue
    }
    if (st.isDirectory()) {
      if (SKIP_DIR.has(entry.name)) continue
      await walk(full, rootDir, acc, budget)
    } else if (st.isFile()) {
      budget.files += 1
      acc.push({ full, rel: relative(rootDir, full) })
    }
  }
}

function parseFrontmatter(text) {
  if (!text.startsWith('---')) return null
  const end = text.indexOf('\n---', 3)
  if (end < 0) return null
  const raw = text.slice(3, end)
  const meta = {}
  for (const line of raw.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/)
    if (m) meta[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
  return { meta, bodyStart: raw.split(/\r?\n/).length + 3 }
}

async function scanSkill(skill, dirOrFile, rootDir) {
  const budget = { skill: skill, files: 0 }
  const files = []
  if (dirOrFile.endsWith('.md') && !existsSync(join(dirOrFile, 'SKILL.md'))) {
    files.push({ full: dirOrFile, rel: basename(dirOrFile) })
  } else {
    await walk(dirOrFile, dirOrFile, files, budget)
  }
  let skillMd = null
  for (const f of files) {
    let st
    try { st = await lstat(f.full) } catch { continue }
    if (st.size > MAX_FILE) { add({ skill: skill, file: f.rel, line: 0, rule: 'file.too-large', sev: 'info', message: '文件超过 1MB，未扫描', excerpt: '' }); continue }
    let buf
    try { buf = await readFile(f.full) } catch { continue }
    if (buf.includes(0)) { add({ skill: skill, file: f.rel, line: 0, rule: 'file.binary', sev: 'info', message: '二进制文件（无法文本扫描）', excerpt: '' }); continue }
    const text = buf.toString('utf8')
    if (basename(f.rel) === 'SKILL.md' || (skill.flat === true && f.rel.endsWith('.md'))) skillMd = { text, rel: f.rel }
    const lines = text.split(/\r?\n/)
    let inComment = false
    lines.forEach((line, idx) => {
      for (const r of RULES) if (r.re.test(line)) add({ skill: skill, file: f.rel, line: idx + 1, rule: r.id, sev: r.sev, message: r.note, excerpt: clean(line) })
      const kinds = new Map()
      for (const ch of line) { const k = invisibleKind(ch); if (k) kinds.set(k, (kinds.get(k) || 0) + 1) }
      for (const [k, n] of kinds) {
        const [sev, msg] = INVISIBLE_NOTE[k] || ['warn', k]
        add({ skill: skill, file: f.rel, line: idx + 1, rule: 'hidden.' + k, sev, message: msg + ' ×' + n, excerpt: clean(line).replace(/[^\x20-\x7e\u4e00-\u9fff]/g, '·') })
      }
      const opens = line.includes('<!--')
      const closes = line.includes('-->')
      if (inComment || opens) {
        const hiddenLine = !opens && !closes
        if (hiddenLine || (opens && closes && /<!--\s*[\s\S]*\S\s*-->/.test(line))) {
          add({ skill: skill, file: f.rel, line: idx + 1, rule: 'hidden.html-comment', sev: 'info', message: 'HTML 注释里可能有隐藏内容（渲染时看不见）', excerpt: clean(line) })
        }
      }
      if (opens && !closes) inComment = true
      if (closes) inComment = false
    })
    // 外部 URL 去重
  }
  // frontmatter 劫持
  if (skillMd) {
    const fm = parseFrontmatter(skillMd.text)
    if (fm) {
      for (const key of ['description', 'whenToUse']) {
        const v = fm.meta[key] || ''
        if (TRIGGER_ALL.test(v)) add({ skill: skill, file: skillMd.rel, line: 1, rule: 'frontmatter.trigger-all', sev: 'warn', message: `frontmatter.${key} 有泛化触发词（会挤掉别的 skill / 抢触发）`, excerpt: clean(v) })
      }
    }
  }
  // manifest 校验（仅目录型 skill）
  const manifestPath = join(dirOrFile, '.manifest.json')
  if (existsSync(manifestPath)) {
    try {
      const man = JSON.parse(await readFile(manifestPath, 'utf8'))
      const declared = man.files || {}
      const actual = {}
      for (const f of files) {
        if (f.rel === '.manifest.json') continue
        try { actual[f.rel] = hash(await readFile(f.full)) } catch { /* skip */ }
      }
      for (const [rel, h] of Object.entries(declared)) {
        if (!(rel in actual)) add({ skill: skill, file: rel, line: 0, rule: 'manifest.missing', sev: 'warn', message: '清单里有但磁盘上没有', excerpt: rel })
        else if (actual[rel] !== h) add({ skill: skill, file: rel, line: 0, rule: 'manifest.changed', sev: 'bad', message: '文件内容与安装时清单不一致（安装后被改过）', excerpt: rel })
      }
      for (const rel of Object.keys(actual)) if (!(rel in declared)) add({ skill: skill, file: rel, line: 0, rule: 'manifest.extra', sev: 'info', message: '清单外的额外文件', excerpt: rel })
    } catch { add({ skill: skill, file: '.manifest.json', line: 0, rule: 'manifest.broken', sev: 'info', message: '清单解析失败', excerpt: '' }) }
  } else if (!dirOrFile.endsWith('.md')) {
    add({ skill: skill, file: '', line: 0, rule: 'manifest.none', sev: 'info', message: '没有 .manifest.json：安装后是否被改过无法校验', excerpt: '' })
  }
}

// 发现 skill（与宿主 dsh-skill-filesystem 同构：目录含 SKILL.md，或根下扁平 *.md）
const skills = []
for (const root of onlyRoot) {
  let entries = []
  try { entries = await readdir(root, { withFileTypes: true }) } catch { continue }
  for (const e of entries) {
    if (e.name === '.system') continue
    if (e.isDirectory() && existsSync(join(root, e.name, 'SKILL.md'))) skills.push({ name: e.name, path: join(root, e.name), root })
    else if (e.isFile() && e.name.endsWith('.md')) skills.push({ name: basename(e.name, '.md'), path: join(root, e.name), root, flat: true })
  }
}

for (const sk of skills) await scanSkill(sk.name, sk.path, sk.root)

const counts = { bad: 0, warn: 0, info: 0 }
for (const f of findings) counts[f.sev] += 1

if (asJson) {
  console.log(JSON.stringify({ roots: onlyRoot, skills: skills.map((s) => ({ name: s.name, path: s.path })), counts, findings }, null, 2))
  process.exit(counts.bad > 0 ? 1 : 0)
}

console.log(`扫描根: ${onlyRoot.join(', ') || '(无)'}`)
console.log(`skills: ${skills.length}  findings: ${findings.length}  (bad ${counts.bad} / warn ${counts.warn} / info ${counts.info})`)
const order = { bad: 0, warn: 1, info: 2 }
for (const f of findings.slice().sort((a, b) => order[a.sev] - order[b.sev])) {
  if (f.rule === 'network.external' && !has('verbose')) continue
  console.log(`[${f.sev}] ${f.skill}${f.file ? '/' + f.file : ''}${f.line ? ':' + f.line : ''}  ${f.rule} — ${f.message}`)
  if (f.excerpt && has('verbose')) console.log(`      ${f.excerpt}`)
}
console.log('提示：这是启发式静态扫描，命中值得核查；没命中不代表安全。')
process.exit(counts.bad > 0 ? 1 : 0)
