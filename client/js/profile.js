  // =====================================================
  //  PROFILE: view, edit, save (kept in localStorage)
  // =====================================================
  let prof = blankProf(), prEditing = false;
  const pname = (l, p) => p.name;
  const initialsOf = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const stateList = ['Tamil Nadu','Maharashtra','Kerala','Karnataka','Andhra Pradesh','Telangana','Other'];

  function renderProf(l){
    const t = T[l], p = prof, body = document.getElementById('prBody');
    const gKey = {M:'male', F:'female', O:'other'}[p.gender];
    const age = p.dob ? Math.max(0, Math.floor((Date.now() - new Date(p.dob)) / 31557600000)) : '';
    const row = (k, v) => `<div class="sum-row"><span>${k}</span><b>${v || '<span class="fw-normal">-</span>'}</b></div>`;
    const card = (title, rows, extra = '') => `<div class="col-lg-6"><div class="card-x p-3 p-md-4 h-100">
        <div class="section-title">${title}</div>${rows}${extra}</div></div>`;

    if (!prEditing) {
      body.innerHTML = `
        <div class="card-x p-3 p-md-4 mb-3 d-flex align-items-center gap-3 flex-wrap">
          <div class="avatar avatar-lg">${initialsOf(p.name)}</div>
          <div class="flex-grow-1">
            <div class="fs-4 fw-bold">${pname(l, p)}</div>
            <div class="text-secondary small">${t.prId}: RC${(p.phone || '').slice(-6)}</div>
            <div class="mt-1">${age !== '' ? `<span class="tagx svc">${age} ${t.prYears}</span>` : ''}${gKey ? `<span class="tagx">${t[gKey]}</span>` : ''}${p.blood ? `<span class="tagx">${p.blood}</span>` : ''}</div>
          </div>
          <button class="btn btn-green px-4" data-pedit="1"><i class="bi bi-pencil-square"></i> ${t.prEdit}</button>
        </div>
        <div class="row g-3">
          ${card(t.secPersonal + ' & ' + t.secContact,
            row(t.name, pname(l, p)) + row(t.dob, p.dob ? hDate(new Date(p.dob), l, {day:'numeric', month:'long', year:'numeric'}) : '')
            + row(t.gender, gKey ? t[gKey] : '') + row(t.phone, p.phone ? '+91 ' + p.phone : '') + row(t.email, p.email))}
          ${card(t.secAddress, row(t.village, p.village) + row(t.district, p.district) + row(t.state, p.state) + row(t.pin, p.pin))}
          ${card(t.prHealth, row(t.blood.replace(/ \(.*\)/, ''), p.blood) + row(t.prAllergy, p.allergy || t.prNone) + row(t.prCond, p.cond || t.prNone)
            + row(t.prEmName, p.emName) + row(t.prEmPhone, p.emPhone ? '+91 ' + p.emPhone : ''))}
          ${card(t.prPref, row(t.prLang, `<select id="prLang" class="form-select form-select-sm d-inline-block" style="width:auto">
              <option value="en" ${l === 'en' ? 'selected' : ''}>English</option><option value="ta" ${l === 'ta' ? 'selected' : ''}>தமிழ்</option></select>`),
            `<button class="btn btn-outline-red w-100 mt-3" data-logout="1"><i class="bi bi-box-arrow-right"></i> ${t.nOut}</button>`)}
        </div>`;
      return;
    }

    const inp = (id, label, type = 'text', err = 'req', extra = '') => `<div class="col-md-6">
        <label class="form-label" for="pf_${id}">${label}</label>
        <input type="${type}" class="form-control" id="pf_${id}" value="${(p[id] || '').replace(/"/g, '&quot;')}" ${extra}>
        <div class="invalid-feedback">${t[err]}</div></div>`;
    const states = stateList.includes(p.state) || !p.state ? stateList : stateList.concat(p.state);
    body.innerHTML = `<form id="prForm" class="card-x p-3 p-md-4" novalidate>
        <div class="section-title">${t.secPersonal}</div>
        <div class="row g-3 mb-3">
          ${inp('name', t.name)}
          ${inp('dob', t.dob, 'date')}
          <div class="col-md-6"><label class="form-label" for="pf_gender">${t.gender}</label>
            <select class="form-select" id="pf_gender">${[['M','male'],['F','female'],['O','other']].map(([v, k]) => `<option value="${v}" ${p.gender === v ? 'selected' : ''}>${t[k]}</option>`).join('')}</select>
            <div class="invalid-feedback">${t.req}</div></div>
          <div class="col-md-6"><label class="form-label" for="pf_blood">${t.blood}</label>
            <select class="form-select" id="pf_blood"><option value="">${t.select}</option>${['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b => `<option ${p.blood === b ? 'selected' : ''}>${b}</option>`).join('')}</select></div>
        </div>
        <div class="section-title">${t.secContact}</div>
        <div class="row g-3 mb-3">
          ${inp('phone', t.phone, 'tel', 'errPhone', 'maxlength="10" inputmode="numeric"')}
          ${inp('email', t.email, 'email', 'errEmail')}
        </div>
        <div class="section-title">${t.secAddress}</div>
        <div class="row g-3 mb-3">
          ${inp('village', t.village)}
          ${inp('district', t.district)}
          <div class="col-md-6"><label class="form-label" for="pf_state">${t.state}</label>
            <select class="form-select" id="pf_state">${states.map(s => `<option ${p.state === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
          ${inp('pin', t.pin, 'text', 'errPin', 'maxlength="6" inputmode="numeric"')}
        </div>
        <div class="section-title">${t.prHealth}</div>
        <div class="row g-3 mb-4">
          <div class="col-md-6"><label class="form-label" for="pf_allergy">${t.prAllergy}</label>
            <input type="text" class="form-control" id="pf_allergy" value="${(p.allergy || '').replace(/"/g, '&quot;')}" placeholder="${t.prPhAllergy}"></div>
          <div class="col-md-6"><label class="form-label" for="pf_cond">${t.prCond}</label>
            <input type="text" class="form-control" id="pf_cond" value="${(p.cond || '').replace(/"/g, '&quot;')}" placeholder="${t.prPhCond}"></div>
          ${inp('emName', t.prEmName)}
          ${inp('emPhone', t.prEmPhone, 'tel', 'errPhone', 'maxlength="10" inputmode="numeric"')}
        </div>
        <div class="d-flex gap-2 justify-content-end">
          <button type="button" class="btn btn-outline-green px-4" data-pcancel="1">${t.prCancelEdit}</button>
          <button type="submit" class="btn btn-green px-4">${t.prSave}</button>
        </div></form>`;
  }

  document.addEventListener('submit', e => {
    if (e.target.id !== 'prForm') return;
    e.preventDefault();
    const v = id => document.getElementById('pf_' + id).value.trim();
    const rules = {
      name: !!v('name'), dob: !!v('dob'), gender: !!v('gender'),
      phone: /^\d{10}$/.test(v('phone')), email: !v('email') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')),
      village: !!v('village'), district: !!v('district'), pin: /^\d{6}$/.test(v('pin')),
      emName: true, emPhone: !v('emPhone') || /^\d{10}$/.test(v('emPhone'))
    };
    Object.entries(rules).forEach(([id, ok]) => document.getElementById('pf_' + id).classList.toggle('is-invalid', !ok));
    if (!Object.values(rules).every(Boolean)) return;

    saveProfile({name:v('name'), dob:v('dob'), gender:v('gender'), blood:v('blood'), phone:v('phone'), email:v('email'),
      village:v('village'), district:v('district'), state:v('state'), pin:v('pin'),
      allergy:v('allergy'), cond:v('cond'), emName:v('emName'), emPhone:v('emPhone')});
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-pedit]'))   { prEditing = true;  renderProf(L_()); }
    if (e.target.closest('[data-pcancel]')) { prEditing = false; renderProf(L_()); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'prLang') setLang(e.target.value); });

