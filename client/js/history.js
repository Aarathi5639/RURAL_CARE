  // =====================================================
  //  MEDICAL HISTORY: consultations, prescriptions, lab reports
  //  (sample data, replace with API data later)
  // =====================================================
  const histData = [];    // filled from /api/records
  let histTab = 'all', histQ = '';
  const HT = {consult:{lbl:'hConsult', btn:'details'}, rx:{lbl:'hRx', btn:'viewRx'}, lab:{lbl:'hLab', btn:'viewRep'}};
  const hDate = (d, l, o) => d.toLocaleDateString(l === 'ta' ? 'ta-IN' : 'en-GB', o);
  const hBadge = (s, t) => `<span class="hb hb-${s}">${t['st_' + s]}</span>`;
  const hLines = (r, l) => {                               // text lines shown on a timeline row
    const t = T[l], d = r.doc ? drByName(r.doc) : null;
    if (r.type === 'consult') return {l2: dn(d, l), l3: t[titleKey[d.spec]], l4: tx(t, r.reason)};
    if (r.type === 'rx')      return {l2: r.meds.map(m => m.n).join(', '), l3: dn(d, l), l4: ''};
    return {l2: tx(t, r.name) + hBadge(r.status, t), l3: '', l4: ''};
  };
  const hText = r => [T.en, T.ta].map(t => {               // searchable text in both languages
    const d = r.doc ? drByName(r.doc) : null, x = hLines(r, t === T.ta ? 'ta' : 'en');
    return [t[HT[r.type].lbl], x.l2.replace(/<[^>]+>/g, ''), x.l3, x.l4, hn(r.hosp, t === T.ta ? 'ta' : 'en'), d ? d.name + ' ' + d.ta : ''].join(' ');
  }).join(' ').toLowerCase();

  function renderHist(l){
    const t = T[l], loc = l === 'ta' ? 'ta-IN' : 'en-GB';
    const tabs = [['all','hAll',null], ['consult','hCons','consult'], ['rx','hRxT','rx'], ['lab','hLabT','lab']];
    document.getElementById('hTabs').innerHTML = tabs.map(([id, k, ty]) => {
      const n = histData.filter(r => !ty || r.type === ty).length;
      return `<button type="button" class="htab ${histTab === id ? 'active' : ''}" data-htab="${id}">${t[k]}<small>(${n})</small></button>`;
    }).join('');

    const ty = {all:null, consult:'consult', rx:'rx', lab:'lab'}[histTab], q = histQ.trim().toLowerCase();
    const list = histData.filter(r => (!ty || r.type === ty) && (!q || hText(r).includes(q))).sort((a, b) => b.dt - a.dt);
    document.getElementById('hList').innerHTML = list.length ? list.map(r => {
      const x = hLines(r, l);
      return `<div class="tl-item t-${r.type}">
        <div class="tl-date"><b>${String(r.dt.getDate()).padStart(2,'0')}</b><span>${hDate(r.dt, l, {month:'short'})} ${r.dt.getFullYear()}</span></div>
        <div class="tl-rail"><span class="tl-dot"></span></div>
        <div class="tl-body">
          <div class="tl-type">${t[HT[r.type].lbl]}</div>
          <div class="fw-bold">${x.l2}</div>
          ${x.l3 ? `<div class="sub">${x.l3}</div>` : ''}${x.l4 ? `<div class="sub">${x.l4}</div>` : ''}
        </div>
        <div class="tl-place d-none d-md-block"><i class="bi bi-geo-alt-fill"></i> ${hn(r.hosp, l)}</div>
        <button type="button" class="btn-view" data-hid="${r.id}">${t[HT[r.type].btn]}</button>
      </div>`;
    }).join('') : `<div class="text-center text-secondary py-4">${t.hEmpty}</div>`;
    renderDashboard(l);                                    // keep the sidebar highlight in step with the tab
  }

  function openHist(id){
    const r = histData.find(x => x.id === id), l = document.documentElement.lang, t = T[l];
    const d = r.doc ? drByName(r.doc) : null;
    const row = (k, v) => `<div class="sum-row"><span>${k}</span><b>${v}</b></div>`;
    let h = row(t.sDate, hDate(r.dt, l, {day:'numeric', month:'long', year:'numeric'}));
    if (d) h += row(t.sDoc, dn(d, l) + ' · ' + t[titleKey[d.spec]]);
    h += row(t.sHosp, hn(r.hosp, l));
    if (r.type === 'consult') {
      h += row(t.mReason, tx(t, r.reason)) + row(t.mDiag, tx(t, r.diag))
         + row(t.mBP, r.vitals.bp) + row(t.mTemp, r.vitals.temp) + row(t.mWt, r.vitals.wt)
         + row(t.mAdvice, tx(t, r.advice));
    } else if (r.type === 'rx') {
      h += `<div class="fw-bold mt-3 mb-2">${t.hRx}</div><div class="table-responsive"><table class="table table-sm align-middle mb-0">
        <thead><tr><th>${t.mMed}</th><th>${t.mFreq}</th><th>${t.mDur}</th></tr></thead><tbody>
        ${r.meds.map(m => `<tr><td class="fw-semibold">${m.n}</td><td>${tx(t, m.f)}</td><td>${m.d} ${t.mDays}</td></tr>`).join('')}
        </tbody></table></div>`;
    } else {
      h += `<div class="fw-bold mt-3 mb-2">${tx(t, r.name)} ${hBadge(r.status, t)}</div><div class="table-responsive"><table class="table table-sm align-middle mb-0">
        <thead><tr><th>${t.mTest}</th><th>${t.mRes}</th><th>${t.mRange}</th><th>${t.mStatus}</th></tr></thead><tbody>
        ${r.items.map(i => `<tr><td class="fw-semibold">${i.p}</td><td>${i.v}</td><td class="text-secondary">${i.r}</td><td>${hBadge(i.s, t)}</td></tr>`).join('')}
        </tbody></table></div>`;
    }
    document.getElementById('hmTitle').textContent = t[HT[r.type].lbl];
    document.getElementById('hmBody').innerHTML = h;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('histModal')).show();
  }

  document.getElementById('hQ').addEventListener('input', e => { histQ = e.target.value; renderHist(document.documentElement.lang); });
  document.addEventListener('click', e => {
    const tb = e.target.closest('[data-htab]');
    if (tb) { histTab = tb.dataset.htab; renderHist(document.documentElement.lang); return; }
    const vb = e.target.closest('[data-hid]');
    if (vb) openHist(+vb.dataset.hid);
  });

