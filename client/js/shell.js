  function startBooking(name){                          // from Find Specialists -> jump to Date & Time
    const d = doctors.find(x => x.name === name);
    bookReset(); bs.dept = d.spec; bs.doc = d.name; bs.step = 3;
    switchPane('book');
  }

  // switch between Dashboard, Book Appointment and Find Specialists inside the app shell
  function switchPane(p){
    currentPane = p;
    document.getElementById('paneDash').classList.toggle('d-none', p !== 'dash');
    document.getElementById('paneFind').classList.toggle('d-none', p !== 'find');
    document.getElementById('paneBook').classList.toggle('d-none', p !== 'book');
    document.getElementById('paneHist').classList.toggle('d-none', p !== 'hist');
    document.getElementById('paneHosp').classList.toggle('d-none', p !== 'hosp');
    document.getElementById('paneAppt').classList.toggle('d-none', p !== 'appt');
    document.getElementById('paneTips').classList.toggle('d-none', p !== 'tips');
    document.getElementById('paneProf').classList.toggle('d-none', p !== 'prof');
    if (p === 'tips') renderTips(document.documentElement.lang);
    if (p === 'prof') { prEditing = false; renderProf(document.documentElement.lang); }
    if (p === 'appt') renderAppt(document.documentElement.lang);
    if (p === 'hosp') renderHosp(document.documentElement.lang);
    renderDashboard(document.documentElement.lang);      // refresh sidebar highlight
    if (p === 'book') renderBook(document.documentElement.lang);
    if (p === 'hist') renderHist(document.documentElement.lang);
    window.scrollTo(0, 0);
  }

  // open the app (patient workspace) on a given pane
  function enterApp(pane){
    const n = prof.name;
    document.getElementById('userName').textContent = n;
    document.getElementById('welcomeName').textContent = n;
    document.getElementById('avatar').textContent = n.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
    showView('patient');
    switchPane(pane);
  }

  function setLang(l){
    document.documentElement.lang = l;
    document.querySelectorAll('[data-i18n]').forEach(el => el.innerHTML = T[l][el.dataset.i18n]);
    document.querySelectorAll('[data-i18n-ph]').forEach(el => el.placeholder = T[l][el.dataset.i18nPh]);
    sel.value = l; sel2.value = l;
    if (soonKey) document.getElementById('soonMsg').textContent = T[l][soonKey];
    renderDashboard(l);
    renderFind(l);
    renderBook(l);
    renderHist(l);
    renderHosp(l);
    renderAppt(l);
    renderTips(l);
    renderProf(l);
    localStorage.setItem('rc_lang', l);
  }
  sel.addEventListener('change', () => setLang(sel.value));
  sel2.addEventListener('change', () => setLang(sel2.value));

  // =====================================================
  //  SCREEN SWITCHING  (login / register / role / patient)
  // =====================================================
  function showView(v){
    ['login','register','role','patient'].forEach(n =>
      document.getElementById(n + 'View').classList.toggle('d-none', n !== v));
    const page = document.getElementById('page');
    page.classList.toggle('light', v === 'role');
    page.classList.toggle('app', v === 'patient');
    sel.classList.toggle('d-none', v === 'patient');     // app has its own language box
    window.scrollTo(0, 0);
  }

