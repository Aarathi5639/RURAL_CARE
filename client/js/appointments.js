  // =====================================================
  //  MY APPOINTMENTS: tabs, details, reschedule, cancel
  // =====================================================
  let apTab = 'up';
  const ap = {id:null, mode:'view', date:null, slot:null};
  const apBadge = {confirmed:'b-ok', pending:'b-pend', completed:'b-done', cancelled:'b-cx', declined:'b-cx'};
  const apFull = (d, l) => d.toLocaleDateString(l === 'ta' ? 'ta-IN' : 'en-GB', {weekday:'short', day:'numeric', month:'short', year:'numeric'});
  const apGroup = tab => appts.filter(a => tab === 'up' ? isUpcoming(a) : tab === 'past' ? a.status === 'completed' : ['cancelled', 'declined'].includes(a.status));
  const apByTime = (a, b) => (a.dt - b.dt) || (slotMin(a.time) - slotMin(b.time));

  function renderAppt(l){
    const t = T[l], loc = l === 'ta' ? 'ta-IN' : 'en-GB';
    document.getElementById('apTabs').innerHTML = [['up','apUp'], ['past','apPast'], ['cancel','apCan']].map(([id, k]) =>
      `<button type="button" class="htab ${apTab === id ? 'active' : ''}" data-aptab="${id}">${t[k]}<small>(${apGroup(id).length})</small></button>`).join('');

    const list = apGroup(apTab).sort(apTab === 'up' ? apByTime : (a, b) => apByTime(b, a));
    document.getElementById('apList').innerHTML = list.length ? list.map(a => {
      const d = drByName(a.doctor);
      const actions = apTab === 'up'
        ? `<button class="btn btn-outline-green btn-sm px-3" data-aresch="${a.id}">${t.apResched}</button>
           <button class="btn btn-outline-red btn-sm px-3" data-acancel="${a.id}">${t.apCancelBtn}</button>`
        : `<button class="btn btn-outline-green btn-sm px-3" data-aagain="${a.doctor}">${t.apBookAgain}</button>`;
      return `<div class="appt ${apTab === 'up' ? '' : 'dim'}">
        <div class="date-chip"><b>${a.dt.getDate()}</b><span>${a.dt.toLocaleDateString(loc, {month:'short'})}</span></div>
        <div class="appt-info">
          <div class="dn">${dn(d, l)}</div>
          <div>${t[titleKey[a.spec]]}</div>
          <small><i class="bi bi-geo-alt-fill"></i> ${hn(a.place, l)}</small><br>
          <small><i class="bi bi-calendar3"></i> ${apFull(a.dt, l)} · ${tm(a.time, l)}</small>
        </div>
        <div class="d-flex flex-column gap-2" style="min-width:150px">
          <span class="badge-x ${apBadge[a.status]} mb-0">${t[a.status]}</span>
          <button class="btn btn-details" data-aid="${a.id}">${t.details}</button>
          ${actions}
        </div>
      </div>`;
    }).join('') : `<div class="text-center text-secondary py-4">${t.apNone}</div>`;
  }

  function renderApModal(l){
    const t = T[l], a = appts.find(x => x.id === ap.id), d = drByName(a.doctor);
    const row = (k, v) => `<div class="sum-row"><span>${k}</span><b>${v}</b></div>`;
    const title = ap.mode === 'cancel' ? t.apCancelQ : ap.mode === 'resched' ? t.apReschT : t.apDetT;
    let body = '', foot = '';
    if (ap.mode === 'view') {
      body = row(t.sDoc, dn(d, l) + ' · ' + t[titleKey[a.spec]]) + row(t.sHosp, hn(a.place, l))
           + row(t.sDate, apFull(a.dt, l)) + row(t.sTime, tm(a.time, l))
           + row(t.apStatus, `<span class="badge-x ${apBadge[a.status]} mb-0 d-inline-block py-1">${t[a.status]}</span>`)
           + row(t.mReason, a.reason || t.apNoReason);
      foot = `<button class="btn btn-outline-green me-auto" data-bs-dismiss="modal">${t.apClose}</button>`
        + (isUpcoming(a) ? `<button class="btn btn-outline-red" data-amode="cancel">${t.apCancelBtn}</button>
                            <button class="btn btn-green" data-amode="resched">${t.apResched}</button>` : '');
    } else if (ap.mode === 'cancel') {
      body = `<p class="mb-3">${t.apCancelNote}</p>` + row(t.sDoc, dn(d, l)) + row(t.sDate, apFull(a.dt, l)) + row(t.sTime, tm(a.time, l));
      foot = `<button class="btn btn-outline-green" data-amode="view">${t.apKeep}</button>
              <button class="btn btn-red" data-cok="1">${t.apYesCancel}</button>`;
    } else {
      const loc = l === 'ta' ? 'ta-IN' : 'en-GB', locked = !ap.date;
      body = `<p class="text-secondary small mb-3"><i class="bi bi-person-fill"></i> ${dn(d, l)} · ${t[titleKey[a.spec]]}</p>
        <div class="fw-semibold mb-2">${t.apNewDate}</div>
        <div class="d-flex gap-2 flex-wrap mb-3">${dayList().map((x, i) => `
          <div class="day-chip ${ap.date && ap.date.getTime() === x.getTime() ? 'active' : ''}" data-rday="${i}" style="min-width:64px">
            <span>${x.toLocaleDateString(loc, {weekday:'short'})}</span><b>${x.getDate()}</b>
            <span>${x.toLocaleDateString(loc, {month:'short'})}</span></div>`).join('')}</div>
        <div class="fw-semibold mb-2">${t.bTime}</div>
        ${locked ? `<div class="small text-secondary mb-2"><i class="bi bi-lock-fill"></i> ${t.lockTime}</div>` : ''}
        ${slotGroups.map(([k, arr]) => `<div class="small text-secondary mb-1">${t[k]}</div>
          <div class="d-flex gap-2 flex-wrap mb-3">${arr.map(sl => {
            const st = locked ? 'lock' : slotState(d.name, ap.date, sl);
            return `<button class="slot ${st === 'lock' ? 'lock' : (st ? 'off' : '')} ${ap.slot === sl ? 'active' : ''}" ${st ? 'disabled' : `data-rslot="${sl}"`}>${tm(sl, l)}</button>`;
          }).join('')}</div>`).join('')}`;
      foot = `<button class="btn btn-outline-green" data-amode="view"><i class="bi bi-arrow-left"></i> ${t.back}</button>
              <button class="btn btn-green" data-rok="1" ${ap.date && ap.slot ? '' : 'disabled'}>${t.apSave}</button>`;
    }
    document.getElementById('apmTitle').textContent = title;
    document.getElementById('apmBody').innerHTML = body;
    document.getElementById('apmFoot').innerHTML = foot;
  }
  function openAp(id, mode){
    ap.id = id; ap.mode = mode; ap.date = null; ap.slot = null;
    renderApModal(L_());
    bootstrap.Modal.getOrCreateInstance(document.getElementById('apModal')).show();
  }
  const closeAp = () => bootstrap.Modal.getOrCreateInstance(document.getElementById('apModal')).hide();

  document.addEventListener('click', e => {
    let el;
    if ((el = e.target.closest('[data-aptab]')))      { apTab = el.dataset.aptab; renderAppt(L_()); }
    else if ((el = e.target.closest('[data-aid]')))   openAp(+el.dataset.aid, 'view');
    else if ((el = e.target.closest('[data-aresch]')))  openAp(+el.dataset.aresch, 'resched');
    else if ((el = e.target.closest('[data-acancel]'))) openAp(+el.dataset.acancel, 'cancel');
    else if ((el = e.target.closest('[data-aagain]')))  startBooking(el.dataset.aagain);
    else if ((el = e.target.closest('[data-amode]')))   { ap.mode = el.dataset.amode; ap.date = null; ap.slot = null; renderApModal(L_()); }
    else if ((el = e.target.closest('[data-rday]')))    { ap.date = dayList()[+el.dataset.rday]; ap.slot = null; renderApModal(L_()); fetchTaken(appts.find(x => x.id === ap.id).doctor, ap.date).then(() => renderApModal(L_())); }
    else if ((el = e.target.closest('[data-rslot]')))   { ap.slot = el.dataset.rslot; renderApModal(L_()); }
    else if (e.target.closest('[data-cok]')) { cancelAppt(); }
    else if (e.target.closest('[data-rok]')) { rescheduleAppt(); }
  });

