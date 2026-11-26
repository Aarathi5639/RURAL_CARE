// Everything a logged-in patient does with their own data. Every query is scoped to req.user.id.
const router = require('express').Router();
const db = require('../db');
const A = require('../appointments');
const { HttpError, bad, checkBookable, isUniqueError, cleanProfile, shapeUser, shapeRecord, str } = require('../lib');
const { requireAuth } = require('../auth');

// ----- profile -----
router.get('/me', requireAuth(), (req, res) => {
  const out = { user: shapeUser(req.user) };
  if (req.user.role === 'doctor') out.doctor = A.doctorOfUser(req.user.id);
  res.json(out);
});

router.put('/me', requireAuth('patient'), (req, res) => {
  const p = cleanProfile(req.body);
  try {
    db.prepare(`UPDATE users SET name=?, email=?, phone=?, dob=?, gender=?, blood=?, village=?, district=?, state=?, pin=?,
      allergy=?, cond=?, em_name=?, em_phone=? WHERE id=?`)
      .run(p.name, p.email || null, p.phone, p.dob, p.gender, p.blood, p.village, p.district, p.state, p.pin,
           p.allergy, p.cond, p.emName, p.emPhone, req.user.id);
  } catch (e) {
    if (isUniqueError(e)) throw new HttpError(409, 'That phone number or email is already used by another account.');
    throw e;
  }
  res.json({ user: shapeUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
});

// ----- appointments -----
router.get('/appointments', requireAuth('patient'), (req, res) => {
  res.json(A.list('WHERE a.patient_id = ?', [req.user.id]));
});

router.post('/appointments', requireAuth('patient'), (req, res) => {
  const doctorId = +req.body.doctorId, date = str(req.body.date, 10), time = str(req.body.time, 8);
  const reason = str(req.body.reason, 500);
  const doctor = db.prepare(`SELECT d.id FROM doctors d JOIN users u ON u.id = d.user_id WHERE d.id = ? AND u.active = 1`).get(doctorId);
  if (!doctor) throw new HttpError(404, 'Doctor not found.');
  checkBookable(date, time);
  return db.tx(() => {
    const clash = db.prepare(`SELECT id FROM appointments WHERE patient_id = ? AND date = ? AND time = ? AND status IN ('pending','confirmed')`)
      .get(req.user.id, date, time);
    if (clash) throw new HttpError(409, 'You already have an appointment at this time.');
    try {
      const info = db.prepare(`INSERT INTO appointments (patient_id, doctor_id, date, time, status, reason) VALUES (?, ?, ?, ?, 'pending', ?)`)
        .run(req.user.id, doctorId, date, time, reason);
      res.status(201).json(A.get(info.lastInsertRowid));
    } catch (e) {
      if (isUniqueError(e)) throw new HttpError(409, 'That time slot is no longer available. Please pick another.');
      throw e;
    }
  });
});

// body: { action: 'cancel' } or { action: 'reschedule', date, time }
router.patch('/appointments/:id', requireAuth('patient'), (req, res) => {
  const appt = db.prepare('SELECT * FROM appointments WHERE id = ? AND patient_id = ?').get(+req.params.id, req.user.id);
  if (!appt) throw new HttpError(404, 'Appointment not found.');
  if (!['pending', 'confirmed'].includes(appt.status)) throw new HttpError(409, 'This appointment can no longer be changed.');
  const action = req.body.action;

  if (action === 'cancel') {
    db.prepare(`UPDATE appointments SET status='cancelled', updated_at=datetime('now') WHERE id=?`).run(appt.id);
  } else if (action === 'reschedule') {
    const date = str(req.body.date, 10), time = str(req.body.time, 8);
    checkBookable(date, time);
    try {
      // a changed time has to be confirmed by the doctor again
      db.prepare(`UPDATE appointments SET date=?, time=?, status='pending', updated_at=datetime('now') WHERE id=?`).run(date, time, appt.id);
    } catch (e) {
      if (isUniqueError(e)) throw new HttpError(409, 'That time slot is no longer available. Please pick another.');
      throw e;
    }
  } else throw bad("action must be 'cancel' or 'reschedule'.");
  res.json(A.get(appt.id));
});

// ----- medical history (consultations, prescriptions, lab reports) -----
router.get('/records', requireAuth('patient'), (req, res) => {
  const rows = db.prepare(`
    SELECT r.*, u.name AS d_name, d.name_ta AS d_name_ta, d.spec AS d_spec
    FROM records r LEFT JOIN doctors d ON d.id = r.doctor_id LEFT JOIN users u ON u.id = d.user_id
    WHERE r.patient_id = ? ORDER BY r.date DESC, r.id DESC`).all(req.user.id);
  res.json(rows.map(shapeRecord));
});

module.exports = router;
