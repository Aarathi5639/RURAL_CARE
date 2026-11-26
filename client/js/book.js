  function showToast(msg){
    document.getElementById('toastBody').textContent = msg;
    bootstrap.Toast.getOrCreateInstance(document.getElementById('toast'), {delay:2500}).show();
  }


  // ---------- Book Appointment wizard ----------
  const bs = {step:1, dept:null, doc:null, date:null, slot:null, q:'', done:false};
  const slotGroups = [
    ['bMorning',  ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM']],
    ['bAfternoon',['02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM']],
    ['bEvening',  ['05:00 PM','05:30 PM','06:00 PM']]
  ];
  const dayList = () => Array.from({length:7}, (_, i) => addDays(i));
  function bookReset(){ Object.assign(bs, {step:1, dept:null, doc:null, date:null, slot:null, q:'', done:false}); }

  function fillDeptGrid(l){
    const t = T[l], q = bs.q.trim().toLowerCase();
    const list = specs.filter(s => !q || (T.en['sp_'+s.id] + ' ' + T.ta['sp_'+s.id] + ' ' + T.en['dd_'+s.id] + ' ' + T.ta['dd_'+s.id]).toLowerCase().includes(q));
    document.getElementById('bkGrid').innerHTML = list.length ? list.map(s => `
      <div class="col-12 col-sm-6 col-xl-4">
        <div class="dept-card ${bs.dept === s.id ? 'active' : ''}" data-dept="${s.id}">
          <span class="dept-ic ${s.color}"><i class="bi ${s.icon}"></i></span>
          <div><div class="dn">${t['sp_'+s.id]}</div><small>${t['dd_'+s.id]}</small></div>
        </div></div>`).join('') : `<div class="col-12 text-center text-secondary py-3">${t.noDept}</div>`;
  }

  function renderBook(l){
    const t = T[l], loc = l === 'ta' ? 'ta-IN' : 'en-GB';
    const reach = !bs.dept ? 1 : !bs.doc ? 2 : !(bs.date && bs.slot) ? 3 : 4;   // furthest step the user may open
    document.getElementById('bkStepper').innerHTML = ['s1','s2','s3','s4'].map((k, i) => {
      const n = i + 1, cls = (bs.done || n < bs.step) ? 'done' : (n === bs.step ? 'on' : '');
      const locked = !bs.done && n > reach, clickable = !bs.done && !locked && n !== bs.step;
      return `<div class="st ${cls} ${locked ? 'lock' : ''}" ${clickable ? `data-goto="${n}"` : ''} ${locked ? `title="${t.lockTip}"` : ''}>
        <div class="n">${cls === 'done' ? '<i class="bi bi-check-lg"></i>' : (locked ? '<i class="bi bi-lock-fill" style="font-size:14px"></i>' : n)}</div>${t[k]}</div>`;
    }).join('');

    const body = document.getElementById('bkBody');
    const fmtDate = d => d.toLocaleDateString(loc, {weekday:'short', day:'numeric', month:'short', year:'numeric'});
    const doc = doctors.find(d => d.name === bs.doc);
    const footer = (nextOk, nextLabel) => `<div class="d-flex justify-content-between mt-4">
        <button class="btn btn-outline-green px-4" data-bback="1"><i class="bi bi-arrow-left"></i> ${t.back}</button>
        ${nextLabel ? `<button class="btn btn-green px-4" data-bnext="1" ${nextOk ? '' : 'disabled'}>${nextLabel}</button>` : ''}</div>`;

    if (bs.done) {
      body.innerHTML = `<div class="text-center py-4">
          <div class="ok-ic"><i class="bi bi-check-lg"></i></div>
          <h2 class="fs-4 fw-bold">${t.okTitle}</h2>
          <p class="text-secondary mb-4">${t.okSub}</p>
          <div class="mx-auto text-start mb-4" style="max-width:420px">
            <div class="sum-row"><span>${t.sDoc}</span><b>${dn(doc, l)}</b></div>
            <div class="sum-row"><span>${t.sDate}</span><b>${fmtDate(bs.date)}</b></div>
            <div class="sum-row"><span>${t.sTime}</span><b>${tm(bs.slot, l)}</b></div>
          </div>
          <button class="btn btn-green px-4 me-2" data-pane="dash">${t.toDash}</button>
          <button class="btn btn-outline-green px-4" data-bnew="1">${t.another}</button></div>`;
      return;
    }

    if (bs.step === 1) {
      body.innerHTML = `<h2 class="fs-5 fw-bold mb-3">${t.bDept}</h2>
        <div class="search-wrap mb-3" style="max-width:none"><i class="bi bi-search"></i>
          <input type="text" id="bkQ" class="form-control py-2" style="padding-left:38px" placeholder="${t.bDeptPh}" value="${bs.q.replace(/"/g,'&quot;')}"></div>
        <div class="row g-3" id="bkGrid"></div>
        <div class="d-flex justify-content-end mt-4"><button class="btn btn-green px-4" data-bnext="1" ${bs.dept ? '' : 'disabled'}>${t.nextBtn}</button></div>`;
      fillDeptGrid(l);
    }
    else if (bs.step === 2) {
      const list = doctors.filter(d => d.spec === bs.dept);
      body.innerHTML = `<h2 class="fs-5 fw-bold mb-1">${t.bDocT}</h2>
        <p class="text-secondary small mb-3">${t.bDocIn} ${t['sp_'+bs.dept]}</p>
        ${list.length ? list.map(d => { const s = specs.find(x => x.id === d.spec); return `
          <div class="doc-card ${bs.doc === d.name ? 'border border-2 border-success' : ''}" style="box-shadow:none;border:1px solid #e6ecea">
            <div class="doc-ic ${s.color}"><i class="bi ${s.icon}"></i></div>
            <div class="doc-info">
              <div class="dn">${dn(d, l)}</div><div>${t[titleKey[d.spec]]}</div>
              <div class="meta"><span class="stars"><i class="bi bi-star-fill"></i></span> <b>${d.rating}</b> (${d.reviews} ${t.reviews})</div>
              <div class="meta"><i class="bi bi-briefcase"></i> ${d.years}+ ${t.yrs}</div>
              <div class="meta"><i class="bi bi-geo-alt-fill"></i> ${hn(d.hosp, l)}</div>
            </div>
            <div class="doc-side">
              <div class="small text-secondary">${t.fee}</div><div class="fee mb-2">₹${d.fee}</div>
              <button class="btn btn-book" data-pickdoc="${d.name}">${t.pick}</button>
            </div></div>`; }).join('') : `<div class="text-center text-secondary py-3">${t.noDoctors}</div>`}
        ${footer(false, '')}`;
    }
    else if (bs.step === 3) {
      const locked = !bs.date;                           // time slots stay locked until a date is chosen
      let avail = 0;
      const groups = slotGroups.map(([k, arr]) => `
          <div class="small text-secondary mb-1">${t[k]}</div>
          <div class="d-flex gap-2 flex-wrap mb-3">${arr.map(sl => {
            const st = locked ? 'lock' : slotState(doc.name, bs.date, sl);
            if (!st) avail++;
            return `<button class="slot ${st === 'lock' ? 'lock' : (st ? 'off' : '')} ${bs.slot === sl ? 'active' : ''}" ${st ? 'disabled' : `data-slot="${sl}"`}>${tm(sl, l)}</button>`;
          }).join('')}</div>`).join('');
      body.innerHTML = `<h2 class="fs-5 fw-bold mb-1">${t.s3}</h2>
        <p class="text-secondary small mb-3"><i class="bi bi-person-fill"></i> ${dn(doc, l)} · ${t[titleKey[doc.spec]]}</p>
        <div class="fw-semibold mb-2">${t.bDate}</div>
        <div class="d-flex gap-2 flex-wrap mb-4">${dayList().map((d, i) => `
          <div class="day-chip ${bs.date && bs.date.getTime() === d.getTime() ? 'active' : ''}" data-day="${i}">
            <span>${d.toLocaleDateString(loc, {weekday:'short'})}</span><b>${d.getDate()}</b>
            <span>${d.toLocaleDateString(loc, {month:'short'})}</span></div>`).join('')}</div>
        <div class="fw-semibold mb-2">${t.bTime}</div>
        ${locked ? `<div class="small text-secondary mb-2"><i class="bi bi-lock-fill"></i> ${t.lockTime}</div>`
                 : (avail === 0 ? `<div class="alert alert-warning py-2 small">${t.noSlotsToday}</div>` : '')}
        ${groups}
        ${footer(bs.date && bs.slot, t.nextBtn)}`;
    }
    else {
      body.innerHTML = `<h2 class="fs-5 fw-bold mb-3">${t.bConfirmT}</h2>
        <div class="row g-4">
          <div class="col-md-6">
            <div class="sum-row"><span>${t.sDept}</span><b>${t['sp_'+doc.spec]}</b></div>
            <div class="sum-row"><span>${t.sDoc}</span><b>${dn(doc, l)}</b></div>
            <div class="sum-row"><span>${t.sHosp}</span><b>${t[doc.hosp]}</b></div>
            <div class="sum-row"><span>${t.sDate}</span><b>${fmtDate(bs.date)}</b></div>
            <div class="sum-row"><span>${t.sTime}</span><b>${tm(bs.slot, l)}</b></div>
            <div class="sum-row"><span>${t.sFee}</span><b>₹${doc.fee}</b></div>
          </div>
          <div class="col-md-6">
            <label class="form-label" for="bkReason">${t.bReason}</label>
            <textarea id="bkReason" class="form-control" rows="5" placeholder="${t.bReasonPh}"></textarea>
          </div>
        </div>
        <div class="d-flex justify-content-between mt-4">
          <button class="btn btn-outline-green px-4" data-bback="1"><i class="bi bi-arrow-left"></i> ${t.back}</button>
          <button class="btn btn-green px-4" data-confirm="1"><i class="bi bi-check2-circle"></i> ${t.confirmBtn}</button></div>`;
    }
  }

