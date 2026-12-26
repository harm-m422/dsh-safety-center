/* DSH 安全中心 · 技术手册
 * 界面上只说结论；这里把被收起的实现说明、原技术名、证据、原文案全部写回来。
 * 依赖 app.js 里的 t / orig / esc / state / openModal / closeModal / findingTip。
 */
'use strict'

function manualHtml() {
  const label = (key) => `<div class="manual-label">${esc(t(key))}</div>`
  const code = (text) => `<div class="manual-code">${esc(text)}</div>`
  const section = (key, inner) => `<section class="manual-section"><h3>${esc(t(key))}</h3>${inner}</section>`
  const sources = { wsbom: 'builtin', profbom: 'builtin', compat: 'health', silent: 'builtin', secrets: 'builtin' }
  const findings = ['wsbom', 'profbom', 'compat', 'silent', 'secrets'].map((id) => `
    <li class="manual-find">
      <div class="mf-head"><strong>${esc(t('f.' + id + '.title'))}</strong><span class="mf-tech">${esc(orig('f.' + id + '.title'))}</span></div>
      <div class="mf-ev">${esc(t('f.' + id + '.ev'))}</div>
      <p>${esc(t('f.' + id + '.tip'))}</p>
      <div class="mf-src">${esc(t('manual.source'))}${esc(t('src.' + sources[id]))}</div>
    </li>`).join('')
  const protections = state.protection.map((p) => `
    <li>
      <b>${esc(t('prot.' + p.id))}</b>${p.locked ? ` <span class="mf-tech">${esc(t('prot.locked'))}</span>` : ''}
      <div>${esc(t('prot.' + p.id + '.d'))}</div>
      <div class="manual-detail">${esc(t('prot.' + p.id + '.tip'))}</div>
    </li>`).join('')
  const providers = state.providers.map((p) => `
    <li>
      <b>${esc(p.id)}</b> <span class="mf-tech">v${esc(p.version)}</span> · ${esc(t('tool.status.' + p.status))}
      <div>${esc(t('tool.note.' + p.status))}</div>
      <div class="manual-detail">${esc(t('tool.cap'))}: ${p.caps.map((x) => esc(x)).join(' / ')} · ${esc(p.cmd)}</div>
    </li>`).join('')

  return `
    <div class="manual-lead">${esc(t('manual.lead'))}</div>

    ${section(state.live ? 'manual.sec.preview.live' : 'manual.sec.preview', `
      <p>${esc(t(state.live ? 'manual.preview.live' : 'manual.preview'))}</p>
      <p class="manual-note">${esc(t('home.sub', { time: fmtTime(state.checkedAt) }))}</p>
      <p class="manual-note">${esc(t('foot.live'))}</p>
    `)}

    ${section('manual.sec.repair', `
      <p>${esc(t('manual.repair.intro'))}</p>
      ${label('manual.repair.planMeta.label')}
      ${code(t('plan.meta', { id: 'plan-7c3e-ws' }))}
      ${code(t('plan.meta', { id: 'plan-b2a1-profile' }))}
      ${label('manual.repair.planRisk.label')}
      <p>${esc(orig('plan.risk'))}</p>
      ${label('manual.repair.confirm.label')}
      <p>${esc(orig('plan.confirm'))}</p>
      <p>${esc(t('manual.repair.confirmNow'))}</p>
      <p>${esc(t('manual.repair.wsbom'))}</p>
      <p>${esc(t('manual.repair.profbom'))}</p>
    `)}

    ${section('manual.sec.findings', `
      <p>${esc(t('manual.findings.intro'))}</p>
      <ul class="manual-list manual-finds">${findings}</ul>
    `)}

    ${section('manual.sec.scan', `
      <p>${esc(t('scan.sub'))}</p>
      ${label('scan.checks')}
      <p>${esc(orig('scan.res.plugins'))} / ${esc(orig('scan.res.config'))} / ${esc(t('scan.res.workspace'))} / ${esc(t('scan.res.sessions'))} / ${esc(orig('scan.res.backups'))} / ${esc(orig('scan.res.providers'))}</p>
      <p>${esc(orig('scan.empty'))}</p>
      <p class="manual-note">${esc(t('scan.running.sub'))}</p>
      <p class="manual-note">${esc(t('manual.scan.failed'))}</p>
    `)}

    ${section('manual.sec.fix', `
      <p>${esc(t('fix.sub'))}</p>
      <p>${esc(t('fix.provider.tip'))}</p>
      <ul class="manual-list">
        <li>${esc(t('fix.health'))}</li>
        <li>${esc(t('fix.rescue'))}</li>
        <li>${esc(t('fix.doctor'))}</li>
      </ul>
      <p>${esc(t('ignored.desc'))}</p>
      <p>${esc(t('f.btn.ignore.tip'))}</p>
    `)}

    ${section('manual.sec.protect', `
      <p>${esc(t('prot.sub'))}</p>
      <ul class="manual-list">${protections}</ul>
      ${label('as.enabled')}
      <p>${esc(t('as.sub'))}</p>
      <ul class="manual-list">
        <li><b>${esc(t('as.enabled'))}</b>: ${esc(t('as.enabled.d'))}</li>
        <li><b>${esc(t('as.include'))}</b>: ${esc(t('as.include.d'))}</li>
      </ul>
      <p>${esc(t('as.tip'))}</p>
      <p>${esc(t('as.manual'))}</p>
      ${label('up.title')}
      <p>${esc(t('up.sub'))}</p>
      <ul class="manual-list">
        <li><b>${esc(t('up.autoCheck'))}</b>: ${esc(t('up.autoCheck.d'))}</li>
        <li><b>${esc(t('up.allowPre'))}</b>: ${esc(t('up.allowPre.d'))}</li>
        <li><b>${esc(t('up.autoDownload'))}</b>: ${esc(t('up.autoDownload.d'))}</li>
      </ul>
      <p>${esc(t('up.tip'))}</p>
      <p>${esc(orig('up.installConfirm'))}</p>
      <p>${esc(t('up.manual'))}</p>
      ${label('prot.dsh')}
      <p>${esc(t('prot.dsh.tip'))}</p>
      <p>${esc(t('dsh.tip'))}</p>
      <p class="manual-note">${esc(orig('dsh.stopped'))}</p>
    `)}

    ${section('manual.sec.recover', `
      <p>${esc(t('rec.sub'))}</p>
      <p>${esc(t('rec.tipBackup'))}</p>
      <p>${esc(t('rec.tipCreds'))}</p>
      <p>${esc(orig('rec.deleteBody'))}</p>
      <p>${esc(t('rec.quarantine.d'))}</p>
      <p>${esc(t('rec.verified', { id: '20261216-023500-before-repair' }))}</p>
      <p>${esc(t('rec.restorePreview', { id: '20261216-023500-before-repair' }))}</p>
      <p>${esc(t('rec.deleteOk', { id: '20261216-023500-before-repair' }))}</p>
    `)}

    ${section('manual.sec.settings', `
      <p>${esc(t('tool.sub'))}</p>
      <ul class="manual-list">${providers}</ul>
      <p>${esc(t('set.sub'))}</p>
      ${label('manual.origLead')}
      <ul class="manual-list">
        <li>${esc(t('set.keep'))}: ${esc(orig('set.keep.v'))}</li>
        <li>${esc(t('set.version'))}: ${esc(orig('set.version.v', { v: '0.5.0-beta.1' }))}</li>
        <li>${esc(t('set.lang'))}: ${esc(orig('set.lang.v'))}</li>
        <li>${esc(t('set.theme'))}: ${esc(orig('set.theme.v'))}</li>
      </ul>
      <p class="manual-note">${esc(t('manual.langNote'))}</p>
      ${label('bg.title')}
      <p>${esc(t('bg.manual'))}</p>
      ${label('glass.title')}
      <p>${esc(t('glass.manual'))}</p>
    `)}
  `
}

function openManual() {
  openModal(t('manual.title'), manualHtml(), `<button class="btn primary" id="manual-close">${esc(t('manual.close'))}</button>`)
  $('#modal .modal').classList.add('manual')
  modalSilent = true
  $('#manual-close').addEventListener('click', closeModal)
  modalRefresh = () => {
    const top = $('#modal-body').scrollTop
    openManual()
    $('#modal-body').scrollTop = top
  }
}
