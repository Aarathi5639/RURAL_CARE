  // sample data for the dashboard (replace with API data later)
  const addDays = n => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + n); return d; };
  const appts = [];       // filled from /api/appointments
  const isUpcoming = a => a.status === 'confirmed' || a.status === 'pending';
  const nav = [
    {k:'nDash',icon:'bi-house-door',pane:'dash'},
    {k:'nBook',icon:'bi-calendar-plus',pane:'book'},
    {k:'nFind',icon:'bi-search',pane:'find'},
    {k:'nAppts',icon:'bi-calendar-check',pane:'appt'},
    {k:'nHist',icon:'bi-file-earmark-text',pane:'hist',tab:'all'},
    {k:'nRx',icon:'bi-capsule',pane:'hist',tab:'rx'},
    {k:'nLab',icon:'bi-clipboard2-pulse',pane:'hist',tab:'lab'},
    {k:'nHosp',icon:'bi-hospital',pane:'hosp'},
    {k:'nHealth',icon:'bi-chat-heart',pane:'tips'},
    {k:'nProf',icon:'bi-person-circle',pane:'prof'}
  ];

  // specialties + doctors (sample data, replace with API data later)
  const specs = [
    {id:'gp',   icon:'bi-person',            color:'c-gray'},
    {id:'cardio',icon:'bi-heart-pulse-fill', color:'c-red'},
    {id:'derm', icon:'bi-person-bounding-box',color:'c-blue'},
    {id:'peds', icon:'bi-emoji-smile',       color:'c-pink'},
    {id:'gyn',  icon:'bi-gender-female',     color:'c-purple'},
    {id:'ortho',icon:'bi-bandaid-fill',      color:'c-blue'},
    {id:'ent',  icon:'bi-ear-fill',          color:'c-teal'},
    {id:'oph',  icon:'bi-eye-fill',          color:'c-blue'},
    {id:'neuro',icon:'bi-lightning-charge-fill',color:'c-purple'}
  ];
  const doctors = [];     // filled from /api/doctors
  const titleKey = {gp:'ti_gp',cardio:'ti_cardio',derm:'ti_derm',peds:'ti_peds',gyn:'ti_gyn',ortho:'ti_ortho',ent:'ti_ent',oph:'ti_oph',neuro:'ti_neuro'};

  // ---------- language helpers (doctor names, times, user name) ----------
  const dn = (d, l) => l === 'ta' ? d.ta : d.name;                       // doctor name in current language
  const drByName = n => doctors.find(x => x.name === n) || {name:n, ta:n, spec:'gp', hosp:null};   // old records may name a deactivated doctor
  const hn = (id, l) => { const h = hospitals.find(x => x.id === id); return h ? (l === 'ta' ? h.nameTa : h.name) : (T[l][id] || id || ''); };
  const tx = (t, k) => t[k] ?? k ?? '';                                   // translated text, or the text a doctor typed
  const tm = (s, l) => {                                                  // "09:00 AM" -> "காலை 09:00" in Tamil
    if (l !== 'ta') return s;
    const [hm, ap] = s.split(' '), h = +hm.split(':')[0];
    return (ap === 'AM' ? 'காலை' : (h === 12 || h < 4 ? 'மதியம்' : 'மாலை')) + ' ' + hm;
  };
  const uname = () => prof.name;
  const slotMin = s => { const [hm, ap] = s.split(' '); let [h, m] = hm.split(':').map(Number);
    if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0; return h * 60 + m; };
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const takenCache = {};                                                  // "doctorId|date" -> slots already held (asked from the server)
  const slotState = (docName, d, sl) => {                                 // '' = free, 'past' / 'taken' = not bookable
    const now = new Date();
    if (d.getTime() === addDays(0).getTime() && slotMin(sl) <= now.getHours() * 60 + now.getMinutes()) return 'past';
    const doc = doctors.find(x => x.name === docName);
    return doc && (takenCache[doc.id + '|' + ymd(d)] || []).includes(sl) ? 'taken' : '';
  };
  const fetchTaken = (docName, d) => {
    const doc = doctors.find(x => x.name === docName);
    if (!doc) return Promise.resolve();
    return api('GET', `/doctors/${doc.id}/slots?date=${ymd(d)}`).then(r => { takenCache[doc.id + '|' + ymd(d)] = r.taken; }).catch(() => {});
  };
  const nextTxt = (d, l) => {                                             // "Next available" line on a doctor card
    const t = T[l]; if (!d.next) return t.noNext;
    const lab = d.next.date === ymd(addDays(0)) ? t.today : d.next.date === ymd(addDays(1)) ? t.tomorrow
      : hDate(parseYmd(d.next.date), l, {weekday:'short', day:'numeric', month:'short'});
    return lab + ', ' + tm(d.next.time, l);
  };
  const favs = new Set();
  let findSpec = 'all', findQuery = '';
  let currentPane = 'find';

