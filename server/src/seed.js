// Demo data. Runs automatically when the database is empty (and with: npm run seed:reset).
// Demo logins (change or remove before any real use):
//   admin    admin@ruralcare.test     / admin123
//   doctor   suresh.patil@ruralcare.test (and the other 8 doctors) / doctor123
//   patient  pratiksha@example.com    / patient123   (phone 9000000000)
const db = require('./db');
const { hashPassword } = require('./auth');
const { dateStr } = require('./lib');

const HOSPITALS = [
  ['h_phc',   'Primary Health Centre',      'ஆரம்ப சுகாதார நிலையம்',        'phc',  1.8,  'Village Centre',                    'கிராம மையம்',                         '0000000001', ['08:00 AM','04:00 PM'], ['pharm'],                  ['gp']],
  ['h_chc',   'Community Health Centre',    'சமுதாய சுகாதார நிலையம்',       'chc',  4.1,  'Near Bus Stand',                    'பேருந்து நிலையம் அருகில்',           '0000000002', ['09:00 AM','05:00 PM'], ['pharm','lab'],            ['gp','peds','derm','ent']],
  ['h_rural', 'Rural Care Hospital',        'கிராமப்புற சுகாதார மருத்துவமனை', 'gov',  7.2,  'Village Road, near Government School', 'கிராம சாலை, அரசு பள்ளி அருகில்',     '0000000003', ['08:00 AM','08:00 PM'], ['amb','pharm','lab'],      ['gp','ortho','gyn']],
  ['h_priv',  'Sri Lakshmi Private Hospital','ஸ்ரீ லட்சுமி தனியார் மருத்துவமனை', 'priv', 9.6,  'Temple Street, Town',              'கோயில் தெரு, நகரம்',                  '0000000004', null,                    ['er','amb','pharm','lab'], ['cardio','gyn','peds','oph']],
  ['h_taluk', 'Government Taluk Hospital',  'அரசு தாலுகா மருத்துவமனை',      'gov',  12.3, 'Taluk Office Road',                 'தாலுகா அலுவலகச் சாலை',               '0000000005', null,                    ['er','amb','pharm','lab'], ['gp','ortho','neuro','ent']],
  ['h_city',  'City District Hospital',     'நகர மாவட்ட மருத்துவமனை',       'gov',  18.5, 'Main Road, District HQ',            'பிரதான சாலை, மாவட்ட தலைமையகம்',      '0000000006', null,                    ['er','amb','pharm','lab'], ['gp','cardio','derm','peds','gyn','ortho','ent','oph','neuro']],
];

// name, Tamil name, email local part, specialty, rating, reviews, years, hospital, fee
const DOCTORS = [
  ['Dr. Anjali Mehta',  'டாக்டர் அஞ்சலி மேத்தா',   'anjali.mehta',  'cardio', 4.8, 130, 10, 'h_city',  300],
  ['Dr. Rajesh Kumar',  'டாக்டர் ராஜேஷ் குமார்',   'rajesh.kumar',  'ortho',  4.8, 119, 12, 'h_rural', 300],
  ['Dr. Priya Nair',    'டாக்டர் பிரியா நாயர்',    'priya.nair',    'derm',   4.8,  76,  8, 'h_chc',   300],
  ['Dr. Suresh Patil',  'டாக்டர் சுரேஷ் பாட்டீல்', 'suresh.patil',  'gp',     4.6, 210, 15, 'h_phc',   150],
  ['Dr. Meena Iyer',    'டாக்டர் மீனா ஐயர்',       'meena.iyer',    'peds',   4.9,  88,  9, 'h_city',  250],
  ['Dr. Kavita Rao',    'டாக்டர் கவிதா ராவ்',      'kavita.rao',    'gyn',    4.7, 142, 14, 'h_rural', 300],
  ['Dr. Arun Das',      'டாக்டர் அருண் தாஸ்',      'arun.das',      'ent',    4.5,  64,  7, 'h_chc',   250],
  ['Dr. Neha Joshi',    'டாக்டர் நேஹா ஜோஷி',      'neha.joshi',    'oph',    4.8,  97, 11, 'h_city',  300],
  ['Dr. Vikram Shah',   'டாக்டர் விக்ரம் ஷா',      'vikram.shah',   'neuro',  4.7,  73, 16, 'h_city',  400],
];

// Medical history of the demo patient. Text values that match the front end's translation keys
// (r_fever, dg_viral, ...) show in Tamil too; text typed by a real doctor is shown as written.
const RECORDS = [
  ['Dr. Suresh Patil', '2025-01-10', 'consult', { reason: 'r_fever', diagnosis: 'dg_viral', advice: 'ad_fever', vitals: { bp: '120/80 mmHg', temp: '99.8 °F', wt: '62 kg' } }],
  ['Dr. Suresh Patil', '2025-01-10', 'rx', { meds: [{ n: 'Paracetamol 500 mg', f: 'f_tds', d: 3 }, { n: 'Cough syrup 10 ml', f: 'f_tds', d: 5 }] }],
  [null,               '2024-11-12', 'lab', { name: 'lab_cbc', status: 'normal', items: [
      { p: 'Hemoglobin', v: '13.2 g/dL', r: '12.0 - 15.5 g/dL', s: 'normal' }, { p: 'RBC count', v: '4.6 million/µL', r: '4.2 - 5.4 million/µL', s: 'normal' },
      { p: 'WBC count', v: '7,200 /µL', r: '4,000 - 11,000 /µL', s: 'normal' }, { p: 'Platelets', v: '245,000 /µL', r: '150,000 - 450,000 /µL', s: 'normal' }] }, 'h_city'],
  ['Dr. Priya Nair',   '2024-09-05', 'consult', { reason: 'r_skin', diagnosis: 'dg_skin', advice: 'ad_skin', vitals: { bp: '118/76 mmHg', temp: '98.4 °F', wt: '61 kg' } }],
  ['Dr. Priya Nair',   '2024-09-05', 'rx', { meds: [{ n: 'Cetirizine 10 mg', f: 'f_od', d: 5 }, { n: 'Hydrocortisone cream 1%', f: 'f_bd', d: 7 }] }],
  ['Dr. Rajesh Kumar', '2024-06-15', 'consult', { reason: 'r_knee', diagnosis: 'dg_knee', advice: 'ad_knee', vitals: { bp: '122/80 mmHg', temp: '98.6 °F', wt: '62 kg' } }],
  [null,               '2024-03-18', 'lab', { name: 'lab_lipid', status: 'border', items: [
      { p: 'Total cholesterol', v: '212 mg/dL', r: 'Below 200 mg/dL', s: 'border' }, { p: 'LDL cholesterol', v: '128 mg/dL', r: 'Below 100 mg/dL', s: 'border' },
      { p: 'HDL cholesterol', v: '52 mg/dL', r: 'Above 40 mg/dL', s: 'normal' }, { p: 'Triglycerides', v: '140 mg/dL', r: 'Below 150 mg/dL', s: 'normal' }] }, 'h_city'],
  [null,               '2024-02-02', 'lab', { name: 'lab_sugar', status: 'normal', items: [
      { p: 'Fasting glucose', v: '92 mg/dL', r: '70 - 99 mg/dL', s: 'normal' }, { p: 'HbA1c', v: '5.4 %', r: 'Below 5.7 %', s: 'normal' }] }, 'h_phc'],
  ['Dr. Anjali Mehta', '2023-12-08', 'consult', { reason: 'r_heart', diagnosis: 'dg_heart', advice: 'ad_heart', vitals: { bp: '124/82 mmHg', temp: '98.2 °F', wt: '63 kg' } }],
];

function seed() {
  const ins = {
    user: db.prepare(`INSERT INTO users (role, name, email, phone, password_hash, dob, gender, blood, village, district, state, pin, allergy, cond, em_name, em_phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    hosp: db.prepare(`INSERT INTO hospitals (id, name, name_ta, type, km, address, address_ta, phone, open_start, open_end, services, specs)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
    doc: db.prepare(`INSERT INTO doctors (user_id, name_ta, spec, rating, reviews, years, hospital_id, fee) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`),
    appt: db.prepare(`INSERT INTO appointments (patient_id, doctor_id, date, time, status, reason) VALUES (?, ?, ?, ?, ?, ?)`),
    rec: db.prepare(`INSERT INTO records (patient_id, doctor_id, hospital_id, type, date, data) VALUES (?, ?, ?, ?, ?, ?)`),
  };
  db.tx(() => {
    HOSPITALS.forEach(([id, name, ta, type, km, addr, addrTa, phone, open, svc, specs]) =>
      ins.hosp.run(id, name, ta, type, km, addr, addrTa, phone, open ? open[0] : null, open ? open[1] : null, JSON.stringify(svc), JSON.stringify(specs)));

    ins.user.run('admin', 'Hospital Admin', 'admin@ruralcare.test', '9000000099', hashPassword('admin123'), null, null, null, null, null, null, null, '', '', '', '');

    const docId = {};
    DOCTORS.forEach(([name, ta, mail, spec, rating, reviews, years, hosp, fee], i) => {
      const u = ins.user.run('doctor', name, mail + '@ruralcare.test', String(9000000100 + i), hashPassword('doctor123'), null, null, null, null, null, null, null, '', '', '', '');
      docId[name] = ins.doc.run(u.lastInsertRowid, ta, spec, rating, reviews, years, hosp, fee).lastInsertRowid;
    });
    const hospOf = Object.fromEntries(DOCTORS.map(d => [d[0], d[7]]));

    const p = ins.user.run('patient', 'Pratiksha Sharma', 'pratiksha@example.com', '9000000000', hashPassword('patient123'),
      '1996-08-14', 'F', 'B+', 'Kuppam', 'Salem', 'Tamil Nadu', '636001', 'Penicillin', '', 'Ramesh Sharma', '9000000001').lastInsertRowid;

    RECORDS.forEach(([doc, date, type, data, hosp]) =>
      ins.rec.run(p, doc ? docId[doc] : null, doc ? hospOf[doc] : hosp, type, date, JSON.stringify(data)));

    // past visits (match the consultations above), one cancelled, two upcoming
    [['Dr. Suresh Patil', '2025-01-10', '02:00 PM', 'Fever and cold'], ['Dr. Priya Nair', '2024-09-05', '09:00 AM', 'Skin allergy'],
     ['Dr. Rajesh Kumar', '2024-06-15', '11:00 AM', 'Knee pain'], ['Dr. Anjali Mehta', '2023-12-08', '10:30 AM', 'Routine heart check-up']]
      .forEach(([d, date, time, why]) => ins.appt.run(p, docId[d], date, time, 'completed', why));
    const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dateStr(d); };
    ins.appt.run(p, docId['Dr. Meena Iyer'], inDays(-12), '10:00 AM', 'cancelled', '');
    ins.appt.run(p, docId['Dr. Anjali Mehta'], inDays(2), '10:30 AM', 'confirmed', 'Routine heart check-up');
    ins.appt.run(p, docId['Dr. Suresh Patil'], inDays(5), '02:00 PM', 'pending', '');
  });
}

const isEmpty = () => db.prepare('SELECT COUNT(*) n FROM hospitals').get().n === 0;

function seedIfEmpty() {
  if (!isEmpty()) return false;
  seed();
  return true;
}

function resetAndSeed() {
  db.tx(() => ['records', 'appointments', 'doctors', 'hospitals', 'users'].forEach(t => db.exec(`DELETE FROM ${t}`)));
  db.exec(`DELETE FROM sqlite_sequence`);
  seed();
}

module.exports = { seedIfEmpty, resetAndSeed };

if (require.main === module) {
  if (process.argv.includes('--reset')) { resetAndSeed(); console.log('Database reset and demo data loaded.'); }
  else console.log(seedIfEmpty() ? 'Demo data loaded.' : 'Database already has data (use --reset to start over).');
}
