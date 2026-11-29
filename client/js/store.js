// =====================================================
//  TEMPORARY DATA STORE  (no backend, no database)
//  All data lives in the plain JS lists below, inside the browser tab.
//  Refresh the page and everything goes back to the demo data.
//  api(method, path, body) (used by api.js) reads and writes these lists.
//
//  Demo login:  9000000000  or  pratiksha@example.com   /   patient123
// =====================================================

const DB = {
  nextId: { user: 2, appt: 100, rec: 100 },

  hospitals: [
    // id, name, Tamil name, type, km, address, Tamil address, phone, open hours (null = 24h), services, specialties
    {id:'h_phc',   name:'Primary Health Centre',        nameTa:'ஆரம்ப சுகாதார நிலையம்',          type:'phc',  km:1.8,  address:'Village Centre',                      addressTa:'கிராம மையம்',                      phone:'0000000001', open:['08:00 AM','04:00 PM'], services:['pharm'],                  specs:['gp']},
    {id:'h_chc',   name:'Community Health Centre',      nameTa:'சமுதாய சுகாதார நிலையம்',         type:'chc',  km:4.1,  address:'Near Bus Stand',                      addressTa:'பேருந்து நிலையம் அருகில்',        phone:'0000000002', open:['09:00 AM','05:00 PM'], services:['pharm','lab'],            specs:['gp','peds','derm','ent']},
    {id:'h_rural', name:'Rural Care Hospital',          nameTa:'கிராமப்புற சுகாதார மருத்துவமனை', type:'gov',  km:7.2,  address:'Village Road, near Government School', addressTa:'கிராம சாலை, அரசு பள்ளி அருகில்',  phone:'0000000003', open:['08:00 AM','08:00 PM'], services:['amb','pharm','lab'],      specs:['gp','ortho','gyn']},
    {id:'h_priv',  name:'Sri Lakshmi Private Hospital', nameTa:'ஸ்ரீ லட்சுமி தனியார் மருத்துவமனை', type:'priv', km:9.6,  address:'Temple Street, Town',                 addressTa:'கோயில் தெரு, நகரம்',               phone:'0000000004', open:null,                    services:['er','amb','pharm','lab'], specs:['cardio','gyn','peds','oph']},
    {id:'h_taluk', name:'Government Taluk Hospital',    nameTa:'அரசு தாலுகா மருத்துவமனை',        type:'gov',  km:12.3, address:'Taluk Office Road',                   addressTa:'தாலுகா அலுவலகச் சாலை',            phone:'0000000005', open:null,                    services:['er','amb','pharm','lab'], specs:['gp','ortho','neuro','ent']},
    {id:'h_city',  name:'City District Hospital',       nameTa:'நகர மாவட்ட மருத்துவமனை',         type:'gov',  km:18.5, address:'Main Road, District HQ',              addressTa:'பிரதான சாலை, மாவட்ட தலைமையகம்',   phone:'0000000006', open:null,                    services:['er','amb','pharm','lab'], specs:['gp','cardio','derm','peds','gyn','ortho','ent','oph','neuro']}
  ],

  doctors: [
    {id:1, name:'Dr. Anjali Mehta',  nameTa:'டாக்டர் அஞ்சலி மேத்தா',   spec:'cardio', rating:4.8, reviews:130, years:10, hospitalId:'h_city',  fee:300},
    {id:2, name:'Dr. Rajesh Kumar',  nameTa:'டாக்டர் ராஜேஷ் குமார்',   spec:'ortho',  rating:4.8, reviews:119, years:12, hospitalId:'h_rural', fee:300},
    {id:3, name:'Dr. Priya Nair',    nameTa:'டாக்டர் பிரியா நாயர்',    spec:'derm',   rating:4.8, reviews:76,  years:8,  hospitalId:'h_chc',   fee:300},
    {id:4, name:'Dr. Suresh Patil',  nameTa:'டாக்டர் சுரேஷ் பாட்டீல்', spec:'gp',     rating:4.6, reviews:210, years:15, hospitalId:'h_phc',   fee:150},
    {id:5, name:'Dr. Meena Iyer',    nameTa:'டாக்டர் மீனா ஐயர்',       spec:'peds',   rating:4.9, reviews:88,  years:9,  hospitalId:'h_city',  fee:250},
    {id:6, name:'Dr. Kavita Rao',    nameTa:'டாக்டர் கவிதா ராவ்',      spec:'gyn',    rating:4.7, reviews:142, years:14, hospitalId:'h_rural', fee:300},
    {id:7, name:'Dr. Arun Das',      nameTa:'டாக்டர் அருண் தாஸ்',      spec:'ent',    rating:4.5, reviews:64,  years:7,  hospitalId:'h_chc',   fee:250},
    {id:8, name:'Dr. Neha Joshi',    nameTa:'டாக்டர் நேஹா ஜோஷி',      spec:'oph',    rating:4.8, reviews:97,  years:11, hospitalId:'h_city',  fee:300},
    {id:9, name:'Dr. Vikram Shah',   nameTa:'டாக்டர் விக்ரம் ஷா',      spec:'neuro',  rating:4.7, reviews:73,  years:16, hospitalId:'h_city',  fee:400}
  ],

  users: [
    {id:1, password:'patient123', name:'Anu', email:'anu@123.com', phone:'9000000000', dob:'1996-08-14', gender:'F', blood:'B+',
     village:'Kuppam', district:'Salem', state:'Tamil Nadu', pin:'636001', allergy:'Penicillin', cond:'', emName:'Ramesh Sharma', emPhone:'9000000001'}
  ],

  appointments: [],   // filled by seedDemo() (dates are relative to today)
  records: []         // filled by seedDemo()
};

function seedDemo() {
  const day = n => ymd(addDays(n));
  const doc = name => DB.doctors.find(d => d.name === name).id;
  let id = 1;
  const A = (doctor, date, time, status, reason) => DB.appointments.push({id: id++, patientId: 1, doctorId: doc(doctor), date, time, status, reason});
  A('Dr. Suresh Patil', '2025-01-10', '02:00 PM', 'completed', 'Fever and cold');
  A('Dr. Priya Nair',   '2024-09-05', '09:00 AM', 'completed', 'Skin allergy');
  A('Dr. Rajesh Kumar', '2024-06-15', '11:00 AM', 'completed', 'Knee pain');
  A('Dr. Anjali Mehta', '2023-12-08', '10:30 AM', 'completed', 'Routine heart check-up');
  A('Dr. Meena Iyer',   day(-12), '10:00 AM', 'cancelled', '');
  A('Dr. Anjali Mehta', day(2),   '10:30 AM', 'confirmed', 'Routine heart check-up');
  A('Dr. Suresh Patil', day(5),   '02:00 PM', 'pending',   '');

  // Text values like 'r_fever' / 'dg_viral' are translation keys (shown in Tamil too); other text is shown as written.
  let rid = 1;
  const R = (doctor, date, type, data, hospitalId) => DB.records.push({id: rid++, patientId: 1, type, date,
    doctorName: doctor, hospitalId: doctor ? DB.doctors.find(d => d.name === doctor).hospitalId : hospitalId, ...data});
  R('Dr. Suresh Patil', '2025-01-10', 'consult', {reason:'r_fever', diagnosis:'dg_viral', advice:'ad_fever', vitals:{bp:'120/80 mmHg', temp:'99.8 °F', wt:'62 kg'}});
  R('Dr. Suresh Patil', '2025-01-10', 'rx', {meds:[{n:'Paracetamol 500 mg', f:'f_tds', d:3}, {n:'Cough syrup 10 ml', f:'f_tds', d:5}]});
  R(null, '2024-11-12', 'lab', {name:'lab_cbc', status:'normal', items:[
    {p:'Hemoglobin', v:'13.2 g/dL', r:'12.0 - 15.5 g/dL', s:'normal'}, {p:'RBC count', v:'4.6 million/µL', r:'4.2 - 5.4 million/µL', s:'normal'},
    {p:'WBC count', v:'7,200 /µL', r:'4,000 - 11,000 /µL', s:'normal'}, {p:'Platelets', v:'245,000 /µL', r:'150,000 - 450,000 /µL', s:'normal'}]}, 'h_city');
  R('Dr. Priya Nair', '2024-09-05', 'consult', {reason:'r_skin', diagnosis:'dg_skin', advice:'ad_skin', vitals:{bp:'118/76 mmHg', temp:'98.4 °F', wt:'61 kg'}});
  R('Dr. Priya Nair', '2024-09-05', 'rx', {meds:[{n:'Cetirizine 10 mg', f:'f_od', d:5}, {n:'Hydrocortisone cream 1%', f:'f_bd', d:7}]});
  R('Dr. Rajesh Kumar', '2024-06-15', 'consult', {reason:'r_knee', diagnosis:'dg_knee', advice:'ad_knee', vitals:{bp:'122/80 mmHg', temp:'98.6 °F', wt:'62 kg'}});
  R(null, '2024-03-18', 'lab', {name:'lab_lipid', status:'border', items:[
    {p:'Total cholesterol', v:'212 mg/dL', r:'Below 200 mg/dL', s:'border'}, {p:'LDL cholesterol', v:'128 mg/dL', r:'Below 100 mg/dL', s:'border'},
    {p:'HDL cholesterol', v:'52 mg/dL', r:'Above 40 mg/dL', s:'normal'}, {p:'Triglycerides', v:'140 mg/dL', r:'Below 150 mg/dL', s:'normal'}]}, 'h_city');
  R(null, '2024-02-02', 'lab', {name:'lab_sugar', status:'normal', items:[
    {p:'Fasting glucose', v:'92 mg/dL', r:'70 - 99 mg/dL', s:'normal'}, {p:'HbA1c', v:'5.4 %', r:'Below 5.7 %', s:'normal'}]}, 'h_phc');
  R('Dr. Anjali Mehta', '2023-12-08', 'consult', {reason:'r_heart', diagnosis:'dg_heart', advice:'ad_heart', vitals:{bp:'124/82 mmHg', temp:'98.2 °F', wt:'63 kg'}});
  DB.records.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}
seedDemo();

// ---------- the "server": same paths and replies the old /api had, but answered from the lists above ----------
let sessionUserId = null;                                   // who is logged in (lives only in this tab)

const httpErr = (status, message) => Object.assign(new Error(message), {status});
const clean = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isYmd = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(parseYmd(s)) === s;
const SLOT_LIST = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
                   '02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','05:00 PM','05:30 PM','06:00 PM'];
const isHeld = a => a.status === 'pending' || a.status === 'confirmed';

function cleanProfile(b, requirePassword) {
  b = b || {};
  const o = {name:clean(b.name,100), dob:clean(b.dob,10), gender:clean(b.gender,1), blood:clean(b.blood,3), phone:clean(b.phone,10),
    email:clean(b.email,120).toLowerCase(), village:clean(b.village,100), district:clean(b.district,100), state:clean(b.state,60),
    pin:clean(b.pin,6), allergy:clean(b.allergy,200), cond:clean(b.cond,200), emName:clean(b.emName,100), emPhone:clean(b.emPhone,10)};
  if (!o.name) throw httpErr(400, 'Full name is required.');
  if (!isYmd(o.dob) || o.dob > ymd(new Date())) throw httpErr(400, 'Enter a valid date of birth.');
  if (!['M','F','O'].includes(o.gender)) throw httpErr(400, 'Select a gender.');
  if (o.blood && !['A+','A-','B+','B-','AB+','AB-','O+','O-'].includes(o.blood)) throw httpErr(400, 'Invalid blood group.');
  if (!/^\d{10}$/.test(o.phone)) throw httpErr(400, 'Enter a valid 10-digit phone number.');
  if (o.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)) throw httpErr(400, 'Enter a valid email address.');
  if (!o.village || !o.district || !o.state) throw httpErr(400, 'Village, district and state are required.');
  if (!/^\d{6}$/.test(o.pin)) throw httpErr(400, 'Enter a valid 6-digit pincode.');
  if (o.emPhone && !/^\d{10}$/.test(o.emPhone)) throw httpErr(400, 'Enter a valid 10-digit emergency phone number.');
  if (requirePassword) {
    const pw = typeof b.password === 'string' ? b.password : '';
    if (pw.length < 6 || pw.length > 100) throw httpErr(400, 'Password must be at least 6 characters.');
    o.password = pw;
  }
  return o;
}

function checkBookable(date, time) {
  if (!isYmd(date)) throw httpErr(400, 'Enter a valid date (YYYY-MM-DD).');
  if (!SLOT_LIST.includes(time)) throw httpErr(400, 'Choose one of the available time slots.');
  const now = new Date(), today = ymd(now);
  if (date < today) throw httpErr(400, 'That date has already passed.');
  if (date === today && slotMin(time) <= now.getHours() * 60 + now.getMinutes()) throw httpErr(400, 'That time has already passed today.');
  if ((parseYmd(date) - parseYmd(today)) / 86400000 > 60) throw httpErr(400, 'Appointments can be booked up to 60 days ahead.');
}

const publicUser = u => { const { password, ...rest } = u; return {role:'patient', ...rest}; };
const slotKey = a => a.date + ' ' + a.time;

function nextFree(doctorId) {                                // first free slot in the next 7 days
  const now = new Date(), days = Array.from({length: 7}, (_, i) => ymd(addDays(i)));
  const held = new Set(DB.appointments.filter(a => a.doctorId === doctorId && isHeld(a)).map(slotKey));
  for (const date of days) for (const time of SLOT_LIST) {
    if (date === days[0] && slotMin(time) <= now.getHours() * 60 + now.getMinutes()) continue;
    if (!held.has(date + ' ' + time)) return {date, time};
  }
  return null;
}

const shapeAppt = a => {
  const d = DB.doctors.find(x => x.id === a.doctorId);
  return {id:a.id, status:a.status, date:a.date, time:a.time, reason:a.reason,
          doctor:{id:d.id, name:d.name, nameTa:d.nameTa, spec:d.spec, hospitalId:d.hospitalId, fee:d.fee}};
};

function login(identifier, password) {
  const id = clean(identifier, 120).toLowerCase();
  if (!id || !password) throw httpErr(400, 'Enter your email or phone and your password.');
  const u = DB.users.find(x => (x.email.toLowerCase() === id || x.phone === id) && x.password === password);
  if (!u) throw httpErr(401, 'Incorrect email/phone or password.');
  sessionUserId = u.id;
  return {user: publicUser(u)};
}

function route(method, path, body) {
  body = body || {};
  let m;
  if (method === 'POST' && path === '/auth/login') return login(body.identifier, body.password);
  if (method === 'POST' && path === '/auth/register') {
    const p = cleanProfile(body, true);
    if (DB.users.some(u => u.phone === p.phone || (p.email && u.email === p.email)))
      throw httpErr(409, 'An account with this phone number or email already exists.');
    const u = {id: DB.nextId.user++, ...p};
    DB.users.push(u); sessionUserId = u.id;
    return {user: publicUser(u)};
  }

  if (method === 'GET' && path === '/hospitals') return [...DB.hospitals].sort((a, b) => a.km - b.km);
  if (method === 'GET' && path === '/doctors') return DB.doctors.map(d => ({...d, next: nextFree(d.id)}));
  if (method === 'GET' && (m = path.match(/^\/doctors\/(\d+)\/slots\?date=(.+)$/))) {
    if (!isYmd(m[2])) throw httpErr(400, 'Provide ?date=YYYY-MM-DD');
    return {date: m[2], slots: SLOT_LIST, taken: DB.appointments.filter(a => a.doctorId === +m[1] && a.date === m[2] && isHeld(a)).map(a => a.time)};
  }

  // everything below needs a logged-in patient
  const me = DB.users.find(u => u.id === sessionUserId);
  if (!me) throw httpErr(401, 'Please log in.');

  if (method === 'GET' && path === '/me') return {user: publicUser(me)};
  if (method === 'PUT' && path === '/me') {
    const p = cleanProfile(body);
    if (DB.users.some(u => u.id !== me.id && (u.phone === p.phone || (p.email && u.email === p.email))))
      throw httpErr(409, 'That phone number or email is already used by another account.');
    Object.assign(me, p);
    return {user: publicUser(me)};
  }
  if (method === 'GET' && path === '/appointments')
    return DB.appointments.filter(a => a.patientId === me.id)
      .sort((x, y) => x.date.localeCompare(y.date) || slotMin(x.time) - slotMin(y.time) || x.id - y.id).map(shapeAppt);
  if (method === 'POST' && path === '/appointments') {
    const doctorId = +body.doctorId, date = clean(body.date, 10), time = clean(body.time, 8);
    if (!DB.doctors.some(d => d.id === doctorId)) throw httpErr(404, 'Doctor not found.');
    checkBookable(date, time);
    if (DB.appointments.some(a => a.patientId === me.id && a.date === date && a.time === time && isHeld(a)))
      throw httpErr(409, 'You already have an appointment at this time.');
    if (DB.appointments.some(a => a.doctorId === doctorId && a.date === date && a.time === time && isHeld(a)))
      throw httpErr(409, 'That time slot is no longer available. Please pick another.');
    const a = {id: DB.nextId.appt++, patientId: me.id, doctorId, date, time, status: 'pending', reason: clean(body.reason, 500)};
    DB.appointments.push(a);
    return shapeAppt(a);
  }
  if (method === 'PATCH' && (m = path.match(/^\/appointments\/(\d+)$/))) {
    const a = DB.appointments.find(x => x.id === +m[1] && x.patientId === me.id);
    if (!a) throw httpErr(404, 'Appointment not found.');
    if (!isHeld(a)) throw httpErr(409, 'This appointment can no longer be changed.');
    if (body.action === 'cancel') a.status = 'cancelled';
    else if (body.action === 'reschedule') {
      const date = clean(body.date, 10), time = clean(body.time, 8);
      checkBookable(date, time);
      if (DB.appointments.some(x => x.id !== a.id && x.doctorId === a.doctorId && x.date === date && x.time === time && isHeld(x)))
        throw httpErr(409, 'That time slot is no longer available. Please pick another.');
      Object.assign(a, {date, time, status: 'pending'});      // a changed time has to be confirmed by the doctor again
    } else throw httpErr(400, "action must be 'cancel' or 'reschedule'.");
    return shapeAppt(a);
  }
  if (method === 'GET' && path === '/records') return DB.records.filter(r => r.patientId === me.id);

  throw httpErr(404, 'Not found.');
}

// Same call shape as the old network helper: api('GET', '/doctors'). Returns a copy, like a real reply would be.
async function api(method, path, body) {
  return structuredClone(route(method, path, body));
}
