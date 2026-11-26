  // =====================================================
  //  NEARBY HOSPITALS: search, filter, call, directions, book
  //  (sample data, replace with API data later; phone numbers are placeholders)
  // =====================================================
  const hospitals = [];   // filled from /api/hospitals
  let hpType = 'all'; const hpFlt = {open:false, er:false};
  const hpTypeIc = {gov:'c-blue', chc:'c-teal', phc:'c-green', priv:'c-purple'};
  const hpIsOpen = h => { if (!h.open) return true; const n = new Date(), m = n.getHours() * 60 + n.getMinutes();
    return m >= slotMin(h.open[0]) && m < slotMin(h.open[1]); };

  function renderHosp(l){
    const t = T[l], q = document.getElementById('hpQ').value.trim().toLowerCase();
    document.querySelectorAll('[data-hflt]').forEach(b => b.classList.toggle('active', hpFlt[b.dataset.hflt]));
    const list = hospitals.filter(h =>
      (hpType === 'all' || h.type === hpType) && (!hpFlt.open || hpIsOpen(h)) && (!hpFlt.er || h.svc.includes('er')) &&
      (!q || (h.name + ' ' + h.nameTa + ' ' + h.addr + ' ' + h.addrTa).toLowerCase().includes(q)))
      .sort((a, b) => a.km - b.km);
    document.getElementById('hpList').innerHTML = list.length ? list.map(h => {
      const isOpen = hpIsOpen(h), nDocs = doctors.filter(d => d.hosp === h.id).length;
      const hours = h.open ? `${tm(h.open[0], l)} - ${tm(h.open[1], l)}` : t.hpOpen24;
      const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(h.name + ' ' + h.addr);
      return `<div class="col-12 col-xl-6"><div class="hcard">
        <div class="d-flex gap-3 align-items-start">
          <div class="h-ic ${hpTypeIc[h.type]}"><i class="bi bi-hospital-fill"></i></div>
          <div class="flex-grow-1">
            <div class="hn">${l === 'ta' ? h.nameTa : h.name}</div>
            <div class="meta">${t['ty_' + h.type]}</div>
            <div class="meta"><i class="bi bi-geo-alt-fill"></i> ${l === 'ta' ? h.addrTa : h.addr}</div>
          </div>
          <div class="dist">${h.km} ${t.hpAway}</div>
        </div>
        <div class="meta"><i class="bi bi-clock"></i> ${hours} · <span class="${isOpen ? 'open-on' : 'open-off'}">${isOpen ? t.hpOpen : t.hpClosed}</span></div>
        <div>${h.svc.map(s => `<span class="tagx svc">${t['sv_' + s]}</span>`).join('')}</div>
        <div><span class="small text-secondary">${t.fSpecs}:</span><br>${h.specs.map(s => `<span class="tagx">${t['sp_' + s]}</span>`).join('')}</div>
        ${nDocs ? `<div class="meta"><i class="bi bi-person-badge"></i> ${nDocs} ${t.hpDocs}</div>` : ''}
        <div class="d-flex gap-2 flex-wrap mt-auto pt-2">
          <a class="btn btn-outline-green btn-sm px-3" href="tel:${h.phone}"><i class="bi bi-telephone"></i> ${t.hpCall}</a>
          <a class="btn btn-outline-green btn-sm px-3" href="${maps}" target="_blank" rel="noopener"><i class="bi bi-sign-turn-right"></i> ${t.hpDir}</a>
          <button type="button" class="btn btn-green btn-sm px-3 ms-auto" data-hbook="1">${t.book}</button>
        </div>
      </div></div>`;
    }).join('') : `<div class="col-12 text-center text-secondary py-4">${t.hpEmpty}</div>`;
  }

  const L_ = () => document.documentElement.lang;
  document.getElementById('hpQ').addEventListener('input', () => renderHosp(L_()));
  document.getElementById('hpType').addEventListener('change', e => { hpType = e.target.value; renderHosp(L_()); });
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-hflt]');
    if (f) { hpFlt[f.dataset.hflt] = !hpFlt[f.dataset.hflt]; renderHosp(L_()); return; }
    if (e.target.closest('[data-hbook]')) { bookReset(); switchPane('book'); }
  });

