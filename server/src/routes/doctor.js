// Doctor workspace. A doctor only ever sees their own appointments and the patients who booked them.
const router = require('express').Router();
const db = require('../db');
const A = require('../appointments');
const { HttpError, bad, isDate, str, shapeRecord, shapeUser, parseJson } = require('../lib');
const { requireAuth } = require('../auth');

router.use(requireAuth('doctor'));
router.use((req, res, next) => {
  req.doc = A.doctorOfUser(req.user.id);
  if (!req.doc) return next(new HttpError(403, 'No doctor profile is linked to this account.'));
  next();
});

router.get('/me', (req, res) => {
  const h = db.prepare('SELECT name FROM hospitals WHERE id = ?').get(req.doc.hospital_id);
  res.json({ user: shapeUser(req.user), doctor: { id: req.doc.id, spec: req.doc.spec, hospitalId: req.doc.hospital_id,
    hospitalName: h && h.name, fee: req.doc.fee, years: req.doc.years } });
});

// ?status=pending|confirmed|...  &date=YYYY-MM-DD
router.get('/appointments', (req, res) => {
  let where = 'WHERE a.doctor_id = ?'; const params = [req.doc.id];
  if (req.query.status) { where += ' AND a.status = ?'; params.push(String(req.query.status)); }
  if (req.query.date) {
    if (!isDate(req.query.date)) throw bad('Invalid date.');
    where += ' AND a.date = ?'; params.push(req.query.date);
  }
  res.json(A.list(where, params, true));
});

const mine = (req) => {
  const a = db.prepare('SELECT * FROM appointments WHERE id = ? AND doctor_id = ?').get(+req.params.id, req.doc.id);
  if (!a) throw new HttpError(404, 'Appointment not found.');
  return a;
};

// body: { action: 'confirm' | 'decline' }
router.patch('/appointments/:id', (req, res) => {
  const a = mine(req), action = req.body.action;
  if (action === 'confirm') {
    if (a.status !== 'pending') throw new HttpError(409, 'Only a pending request can be confirmed.');
    db.prepare(`UPDATE appointments SET status='confirmed', updated_at=datetime('now') WHERE id=?`).run(a.id);
  } else if (action === 'decline') {
    if (!['pending', 'confirmed'].includes(a.status)) throw new HttpError(409, 'This appointment can no longer be declined.');
    db.prepare(`UPDATE appointments SET status='declined', updated_at=datetime('now') WHERE id=?`).run(a.id);
  } else throw bad("action must be 'confirm' or 'decline'.");
  res.json(A.get(a.id, true));
});

// Finish a visit: saves the consultation note (+ prescription if medicines are given) and marks it completed.
// body: { reason, diagnosis, advice, vitals:{bp,temp,wt}, medicines:[{n,f,d}] }
router.post('/appointments/:id/complete', (req, res) => {
  const a = mine(req), b = req.body || {};
  if (a.status !== 'confirmed') throw new HttpError(409, 'Confirm the appointment before completing it.');
  const diagnosis = str(b.diagnosis, 300);
  if (!diagnosis) throw bad('Please enter a diagnosis.');
  const v = b.vitals || {};
  const meds = (Array.isArray(b.medicines) ? b.medicines : []).slice(0, 20).map(m => ({
    n: str(m && m.n, 100), f: str(m && m.f, 60), d: Math.max(1, Math.min(365, parseInt(m && m.d, 10) || 1)),
  })).filter(m => m.n);

  db.tx(() => {
    const hosp = req.doc.hospital_id;
    const add = (type, data) => db.prepare(`INSERT INTO records (patient_id, doctor_id, appointment_id, hospital_id, type, date, data)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(a.patient_id, req.doc.id, a.id, hosp, type, a.date, JSON.stringify(data));
    add('consult', { reason: str(b.reason, 300) || a.reason || '', diagnosis, advice: str(b.advice, 600),
      vitals: { bp: str(v.bp, 20), temp: str(v.temp, 20), wt: str(v.wt, 20) } });
    if (meds.length) add('rx', { meds });
    db.prepare(`UPDATE appointments SET status='completed', updated_at=datetime('now') WHERE id=?`).run(a.id);
  });
  res.json(A.get(a.id, true));
});

// Patients this doctor has (or had) an appointment with
const sees = (doctorId, patientId) => !!db.prepare('SELECT 1 FROM appointments WHERE doctor_id = ? AND patient_id = ? LIMIT 1').get(doctorId, patientId);

router.get('/patients', (req, res) => {
  const rows = db.prepare(`SELECT u.*, COUNT(a.id) AS visits, MAX(a.date) AS last_date
    FROM users u JOIN appointments a ON a.patient_id = u.id WHERE a.doctor_id = ?
    GROUP BY u.id ORDER BY last_date DESC`).all(req.doc.id);
  res.json(rows.map(r => ({ ...shapeUser(r), visits: r.visits, lastVisit: r.last_date })));
});

router.get('/patients/:pid/records', (req, res) => {
  const pid = +req.params.pid;
  if (!sees(req.doc.id, pid)) throw new HttpError(403, 'You can only view records of your own patients.');
  const rows = db.prepare(`SELECT r.*, u.name AS d_name, d.name_ta AS d_name_ta, d.spec AS d_spec
    FROM records r LEFT JOIN doctors d ON d.id = r.doctor_id LEFT JOIN users u ON u.id = d.user_id
    WHERE r.patient_id = ? ORDER BY r.date DESC, r.id DESC`).all(pid);
  const patient = db.prepare('SELECT * FROM users WHERE id = ?').get(pid);
  res.json({ patient: shapeUser(patient), records: rows.map(shapeRecord) });
});

// Add a lab result to a patient's file. body: { name, status: normal|border|high, items:[{p,v,r,s}] }
router.post('/patients/:pid/lab', (req, res) => {
  const pid = +req.params.pid, b = req.body || {};
  if (!sees(req.doc.id, pid)) throw new HttpError(403, 'You can only add records for your own patients.');
  const name = str(b.name, 150);
  if (!name) throw bad('Enter the test name.');
  const status = ['normal', 'border', 'high'].includes(b.status) ? b.status : 'normal';
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 30).map(i => ({
    p: str(i && i.p, 80), v: str(i && i.v, 60), r: str(i && i.r, 60), s: ['normal', 'border', 'high'].includes(i && i.s) ? i.s : 'normal',
  })).filter(i => i.p && i.v);
  if (!items.length) throw bad('Add at least one result.');
  const date = isDate(b.date) ? b.date : new Date().toISOString().slice(0, 10);
  const info = db.prepare(`INSERT INTO records (patient_id, doctor_id, hospital_id, type, date, data) VALUES (?, ?, ?, 'lab', ?, ?)`)
    .run(pid, req.doc.id, req.doc.hospital_id, date, JSON.stringify({ name, status, items }));
  res.status(201).json({ id: info.lastInsertRowid });
});

module.exports = router;
