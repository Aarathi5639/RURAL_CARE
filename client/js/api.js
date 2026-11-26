  // =====================================================
  //  SERVER CONNECTION + SESSION  (all data is loaded from / saved to the /api)
  // =====================================================
  const TOKEN_KEY = 'rc_token';
  let API_BASE = null;        // '' = the server that served this page; otherwise the address where the server was found
  async function detectApi(){
    const where = location.protocol === 'file:' ? ['http://localhost:3000'] : ['', 'http://localhost:3000'];
    for (const base of where) {                                   // works when the page is opened as a file or from Live Server too
      try {
        const r = await fetch(base + '/api/health', {cache:'no-store'});
        if (r.ok && (await r.json()).ok === true) { API_BASE = base; break; }
      } catch (err) {}
    }
    document.getElementById('srvBanner').classList.toggle('d-none', API_BASE !== null);
    return API_BASE !== null;
  }
  const blankProf = () => ({name:'', dob:'', gender:'', blood:'', phone:'', email:'', village:'', district:'', state:'', pin:'',
    allergy:'', cond:'', emName:'', emPhone:''});

  async function api(method, path, body){
    const tok = localStorage.getItem(TOKEN_KEY);
    let res;
    try {
      if (API_BASE === null) await detectApi();                  // the server may have been started after the page was opened
      if (API_BASE === null) throw new TypeError('server not found');
      res = await fetch(API_BASE + '/api' + path, {method, body: body ? JSON.stringify(body) : undefined,
        headers: {'Content-Type':'application/json', ...(tok ? {Authorization:'Bearer ' + tok} : {})}});
    } catch (err) { throw Object.assign(new Error(T[L_()].netErr), {status:0}); }
    let data = null; try { data = await res.json(); } catch (err) {}
    if (!res.ok) {
      if (res.status === 401 && tok && !path.startsWith('/auth/')) logout(data && data.error);     // session ended
      throw Object.assign(new Error((data && data.error) || T[L_()].netErr), {status:res.status});
    }
    return data;
  }

  const mapAppt = a => ({id:a.id, dt:parseYmd(a.date), doctor:a.doctor.name, spec:a.doctor.spec, place:a.doctor.hospitalId,
    time:a.time, status:a.status, reason:a.reason || ''});
  const mapDoctor = d => ({id:d.id, name:d.name, ta:d.nameTa, spec:d.spec, rating:d.rating, reviews:d.reviews, years:d.years,
    hosp:d.hospitalId, fee:d.fee, next:d.next});
  const mapHosp = h => ({id:h.id, name:h.name, nameTa:h.nameTa, type:h.type, km:h.km, addr:h.address, addrTa:h.addressTa,
    phone:h.phone, open:h.open, svc:h.services, specs:h.specs});
  const mapRec = r => ({id:r.id, type:r.type, dt:parseYmd(r.date), doc:r.doctorName, hosp:r.hospitalId, reason:r.reason, diag:r.diagnosis,
    advice:r.advice, vitals:r.vitals || {}, meds:r.meds || [], name:r.name, status:r.status, items:r.items || []});
  const setAll = (arr, list) => arr.splice(0, arr.length, ...list);
  const replaceAppt = a => { const m = mapAppt(a), i = appts.findIndex(x => x.id === a.id); if (i >= 0) appts[i] = m; else appts.push(m); };
  const refreshDoctors = () => api('GET', '/doctors').then(d => { setAll(doctors, d.map(mapDoctor)); renderFind(L_()); }).catch(() => {});

  async function loadAll(){
    const [h, d, a, r, m] = await Promise.all([api('GET', '/hospitals'), api('GET', '/doctors'), api('GET', '/appointments'),
                                                api('GET', '/records'), api('GET', '/me')]);
    setAll(hospitals, h.map(mapHosp)); setAll(doctors, d.map(mapDoctor));
    setAll(appts, a.map(mapAppt)); setAll(histData, r.map(mapRec));
    prof = Object.assign(blankProf(), m.user);
  }

  function showLoginError(msg){
    const b = document.getElementById('loginErr');
    b.textContent = msg || ''; b.classList.toggle('d-none', !msg);
  }

  async function startSession(res){
    if (res.user.role !== 'patient') { showLoginError(T[L_()].soonWorkspace); return; }   // doctor / admin screens: next step
    localStorage.setItem(TOKEN_KEY, res.token);
    await loadAll();
    bookReset();
    setLang(L_());                       // draw every page with the loaded data
    enterApp('book');
  }

  async function loginUser(identifier, password){
    const btn = document.querySelector('#loginForm [type=submit]');
    btn.disabled = true; showLoginError('');
    try { await startSession(await api('POST', '/auth/login', {identifier, password})); }
    catch (err) { localStorage.removeItem(TOKEN_KEY); showLoginError(err.message); }
    finally { btn.disabled = false; }
  }

  async function registerUser(data){
    const btn = document.querySelector('#regForm [type=submit]'), box = document.getElementById('regErr');
    btn.disabled = true; box.classList.add('d-none');
    try {
      const res = await api('POST', '/auth/register', data);
      form.reset(); form.classList.remove('was-validated');
      await startSession(res);
    } catch (err) { localStorage.removeItem(TOKEN_KEY); box.textContent = err.message; box.classList.remove('d-none'); }
    finally { btn.disabled = false; }
  }

  function logout(msg){
    localStorage.removeItem(TOKEN_KEY); localStorage.removeItem('rc_role');
    [appts, histData, doctors, hospitals].forEach(a => a.splice(0, a.length));
    Object.keys(takenCache).forEach(k => delete takenCache[k]);
    favs.clear(); prof = blankProf(); prEditing = false;
    apTab = 'up'; histTab = 'all'; tpTab = 'all';
    bookReset(); pass.value = '';
    setLang(L_());
    showView('login');
    showLoginError(typeof msg === 'string' ? msg : '');
  }

  async function resumeSession(){                      // stay logged in after a page refresh
    if (!localStorage.getItem(TOKEN_KEY)) return;
    try {
      const m = await api('GET', '/me');
      if (m.user.role !== 'patient') throw new Error('not a patient');
      await loadAll(); setLang(L_()); enterApp('dash');
    } catch (err) { localStorage.removeItem(TOKEN_KEY); }
  }

  async function confirmBooking(btn){
    const l = L_(), t = T[l], d = doctors.find(x => x.name === bs.doc);
    const reason = document.getElementById('bkReason').value.trim();
    btn.disabled = true;
    try {
      const a = await api('POST', '/appointments', {doctorId:d.id, date:ymd(bs.date), time:bs.slot, reason});
      replaceAppt(a); appts.sort(apByTime);
      bs.done = true;
      renderDashboard(l); renderBook(l); renderAppt(l); window.scrollTo(0, 0);
      showToast(t.booked + ' ' + dn(d, l));
      refreshDoctors();
    } catch (err) {
      if (err.status === 409) { bs.slot = null; bs.step = 3; await fetchTaken(d.name, bs.date); renderBook(l); }   // someone took it first
      else btn.disabled = false;
      showToast(err.message);
    }
  }

  async function cancelAppt(){
    try {
      replaceAppt(await api('PATCH', '/appointments/' + ap.id, {action:'cancel'}));
      closeAp(); renderAppt(L_()); renderDashboard(L_()); showToast(T[L_()].apDone); refreshDoctors();
    } catch (err) { showToast(err.message); }
  }

  async function rescheduleAppt(){
    const l = L_(), cur = appts.find(x => x.id === ap.id);
    try {
      const a = await api('PATCH', '/appointments/' + ap.id, {action:'reschedule', date:ymd(ap.date), time:ap.slot});
      replaceAppt(a); appts.sort(apByTime);
      closeAp(); renderAppt(l); renderDashboard(l);
      showToast(T[l].apMoved + ' ' + apFull(parseYmd(a.date), l) + ', ' + tm(a.time, l)); refreshDoctors();
    } catch (err) {
      if (err.status === 409) { ap.slot = null; await fetchTaken(cur.doctor, ap.date); renderApModal(l); }
      showToast(err.message);
    }
  }

  async function saveProfile(payload){
    const btn = document.querySelector('#prForm [type=submit]'); btn.disabled = true;
    try {
      prof = Object.assign(blankProf(), (await api('PUT', '/me', payload)).user); prEditing = false;
      document.getElementById('avatar').textContent = initialsOf(prof.name);
      renderDashboard(L_()); renderProf(L_()); showToast(T[L_()].prSaved); window.scrollTo(0, 0);
    } catch (err) { showToast(err.message); btn.disabled = false; }
  }

