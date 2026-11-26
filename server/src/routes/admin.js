// Hospital admin workspace: overview numbers, doctors, hospitals, all appointments, account control.
const router = require('express').Router();
const db = require('../db');
const A = require('../appointments');
const { HttpError, bad, RE, str, isUniqueError, shapeUser, shapeHospital, dateStr, todayStr } = require('../lib');
const { requireAuth, hashPassword } = require('../auth');

router.use(requireAuth('admin'));

const SPECS = ['gp','cardio','derm','peds','gyn','ortho','ent','oph','neuro'];
const one = (sql, ...p) => db.prepare(sql).get(...p);

router.get('/stats', (req, res) => {
  const count = sql => one(sql).n;
  const byStatus = Object.fromEntries(db.prepare('SELECT status, COUNT(*) n FROM appointments GROUP BY status').all().map(r => [r.status, r.n]));
  const perHospital = db.prepare(`SELECT h.id, h.name, h.name_ta AS nameTa, COUNT(a.id) AS appointments
    FROM hospitals h LEFT JOIN doctors d ON d.hospital_id = h.id LEFT JOIN appointments a ON a.doctor_id = d.id
    WHERE h.active = 1 GROUP BY h.id ORDER BY appointments DESC`).all();
  const perSpec = db.prepare(`SELECT d.spec, COUNT(a.id) AS appointments FROM doctors d LEFT JOIN appointments a ON a.doctor_id = d.id
    GROUP BY d.spec ORDER BY appointments DESC`).all();
  // appointments booked for each of the next 7 days
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return dateStr(d); });
  const upcoming = days.map(day => ({ date: day,
    count: one(`SELECT COUNT(*) n FROM appointments WHERE date = ? AND status IN ('pending','confirmed')`, day).n }));
  res.json({
    patients: count(`SELECT COUNT(*) n FROM users WHERE role='patient' AND active=1`),
    doctors: count(`SELECT COUNT(*) n FROM doctors d JOIN users u ON u.id=d.user_id WHERE u.active=1`),
    hospitals: count('SELECT COUNT(*) n FROM hospitals WHERE active=1'),
    appointmentsTotal: count('SELECT COUNT(*) n FROM appointments'),
    appointmentsToday: one('SELECT COUNT(*) n FROM appointments WHERE date = ?', todayStr()).n,
    byStatus, perHospital, perSpec, upcoming,
  });
});

router.get('/users', (req, res) => {
  const role = req.query.role;
  const rows = role ? db.prepare('SELECT * FROM users WHERE role = ? ORDER BY id DESC').all(String(role))
                    : db.prepare('SELECT * FROM users ORDER BY id DESC').all();
  res.json(rows.map(shapeUser));
});

// Switch an account on/off (a deactivated user can no longer log in). Admins cannot lock themselves out.
router.patch('/users/:id', (req, res) => {
  const id = +req.params.id;
  if (id === req.user.id) throw new HttpError(409, 'You cannot deactivate your own account.');
  if (typeof req.body.active !== 'boolean') throw bad('active must be true or false.');
  const info = db.prepare('UPDATE users SET active = ? WHERE id = ?').run(req.body.active ? 1 : 0, id);
  if (!info.changes) throw new HttpError(404, 'User not found.');
  res.json(shapeUser(one('SELECT * FROM users WHERE id = ?', id)));
});

// ----- doctors -----
const DOCTORS_SQL = `SELECT d.*, u.name, u.email, u.phone, u.active FROM doctors d JOIN users u ON u.id = d.user_id`;
const shapeDoc = d => ({ id: d.id, userId: d.user_id, name: d.name, nameTa: d.name_ta || d.name, email: d.email, phone: d.phone,
  spec: d.spec, hospitalId: d.hospital_id, fee: d.fee, years: d.years, rating: d.rating, reviews: d.reviews, active: !!d.active });

router.get('/doctors', (req, res) => res.json(db.prepare(DOCTORS_SQL + ' ORDER BY d.id').all().map(shapeDoc)));

router.post('/doctors', (req, res) => {
  const b = req.body || {};
  const name = str(b.name, 100), email = str(b.email, 120).toLowerCase(), phone = str(b.phone, 10);
  const spec = str(b.spec, 20), hospitalId = str(b.hospitalId, 60), password = typeof b.password === 'string' ? b.password : '';
  const fee = parseInt(b.fee, 10), years = parseInt(b.years, 10) || 1;
  if (!name) throw bad('Doctor name is required.');
  if (!RE.email.test(email)) throw bad('Enter a valid email address.');
  if (!RE.phone.test(phone)) throw bad('Enter a valid 10-digit phone number.');
  if (!SPECS.includes(spec)) throw bad('Choose a valid specialty.');
  if (!one('SELECT 1 x FROM hospitals WHERE id = ?', hospitalId)) throw bad('Choose a valid hospital.');
  if (!(fee >= 0 && fee <= 10000)) throw bad('Enter a valid consultation fee.');
  if (password.length < 6) throw bad('Password must be at least 6 characters.');
  try {
    const id = db.tx(() => {
      const u = db.prepare(`INSERT INTO users (role, name, email, phone, password_hash) VALUES ('doctor', ?, ?, ?, ?)`)
        .run(name, email, phone, hashPassword(password));
      return db.prepare(`INSERT INTO doctors (user_id, name_ta, spec, years, hospital_id, fee) VALUES (?, ?, ?, ?, ?, ?)`)
        .run(u.lastInsertRowid, str(b.nameTa, 100) || null, spec, years, hospitalId, fee).lastInsertRowid;
    });
    res.status(201).json(shapeDoc(one(DOCTORS_SQL + ' WHERE d.id = ?', id)));
  } catch (e) {
    if (isUniqueError(e)) throw new HttpError(409, 'A user with this email or phone already exists.');
    throw e;
  }
});

router.patch('/doctors/:id', (req, res) => {
  const d = one('SELECT * FROM doctors WHERE id = ?', +req.params.id);
  if (!d) throw new HttpError(404, 'Doctor not found.');
  const b = req.body || {};
  const fee = b.fee === undefined ? d.fee : parseInt(b.fee, 10);
  const hospitalId = b.hospitalId === undefined ? d.hospital_id : str(b.hospitalId, 60);
  const spec = b.spec === undefined ? d.spec : str(b.spec, 20);
  if (!(fee >= 0 && fee <= 10000)) throw bad('Enter a valid consultation fee.');
  if (!one('SELECT 1 x FROM hospitals WHERE id = ?', hospitalId)) throw bad('Choose a valid hospital.');
  if (!SPECS.includes(spec)) throw bad('Choose a valid specialty.');
  db.prepare('UPDATE doctors SET fee = ?, hospital_id = ?, spec = ? WHERE id = ?').run(fee, hospitalId, spec, d.id);
  res.json(shapeDoc(one(DOCTORS_SQL + ' WHERE d.id = ?', d.id)));
});

// ----- hospitals -----
router.get('/hospitals', (req, res) => res.json(db.prepare('SELECT * FROM hospitals ORDER BY km').all().map(shapeHospital)));

const cleanHospital = (b, cur = {}) => {
  const name = b.name === undefined ? cur.name : str(b.name, 120);
  const type = b.type === undefined ? cur.type : str(b.type, 10);
  if (!name) throw bad('Hospital name is required.');
  if (!['gov', 'chc', 'phc', 'priv'].includes(type)) throw bad('Choose a valid hospital type.');
  const km = b.km === undefined ? cur.km : Number(b.km);
  if (!(km >= 0 && km < 1000)) throw bad('Enter a valid distance in km.');
  // optional text fields: keep the current value on update, default to '' on create (never undefined)
  const text = (v, curVal, max) => v === undefined ? (curVal ?? '') : str(v, max);
  const phone = text(b.phone, cur.phone, 15);
  const list = (v, allowed, curVal) => v === undefined ? curVal
    : JSON.stringify((Array.isArray(v) ? v : []).filter(x => allowed.includes(x)));
  return {
    name, type, km, phone,
    name_ta: text(b.nameTa, cur.name_ta, 120),
    address: text(b.address, cur.address, 200),
    address_ta: text(b.addressTa, cur.address_ta, 200),
    open_start: b.open === undefined ? (cur.open_start ?? null) : (b.open ? str(b.open[0], 8) : null),
    open_end: b.open === undefined ? (cur.open_end ?? null) : (b.open ? str(b.open[1], 8) : null),
    services: list(b.services, ['er', 'amb', 'pharm', 'lab'], cur.services || '[]'),
    specs: list(b.specs, SPECS, cur.specs || '[]'),
    active: b.active === undefined ? (cur.active ?? 1) : (b.active ? 1 : 0),
  };
};

router.post('/hospitals', (req, res) => {
  const h = cleanHospital(req.body || {});
  const base = 'h_' + (h.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'hospital');
  let id = base, n = 1;
  while (one('SELECT 1 x FROM hospitals WHERE id = ?', id)) id = base + '_' + (++n);
  db.prepare(`INSERT INTO hospitals (id, name, name_ta, type, km, address, address_ta, phone, open_start, open_end, services, specs, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(id, h.name, h.name_ta, h.type, h.km, h.address, h.address_ta, h.phone, h.open_start, h.open_end, h.services, h.specs, h.active);
  res.status(201).json(shapeHospital(one('SELECT * FROM hospitals WHERE id = ?', id)));
});

router.patch('/hospitals/:id', (req, res) => {
  const cur = one('SELECT * FROM hospitals WHERE id = ?', req.params.id);
  if (!cur) throw new HttpError(404, 'Hospital not found.');
  const h = cleanHospital(req.body || {}, cur);
  db.prepare(`UPDATE hospitals SET name=?, name_ta=?, type=?, km=?, address=?, address_ta=?, phone=?, open_start=?, open_end=?,
    services=?, specs=?, active=? WHERE id=?`)
    .run(h.name, h.name_ta, h.type, h.km, h.address, h.address_ta, h.phone, h.open_start, h.open_end, h.services, h.specs, h.active, cur.id);
  res.json(shapeHospital(one('SELECT * FROM hospitals WHERE id = ?', cur.id)));
});

// ----- all appointments (?hospitalId= &status= &date=) -----
router.get('/appointments', (req, res) => {
  const where = []; const params = [];
  if (req.query.hospitalId) { where.push('d.hospital_id = ?'); params.push(String(req.query.hospitalId)); }
  if (req.query.status)     { where.push('a.status = ?');      params.push(String(req.query.status)); }
  if (req.query.date)       { where.push('a.date = ?');        params.push(String(req.query.date)); }
  res.json(A.list(where.length ? 'WHERE ' + where.join(' AND ') : '', params, true));
});

module.exports = router;
