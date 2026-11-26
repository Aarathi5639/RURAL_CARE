// Reference data anyone can read (no personal information): hospitals, doctors, free/taken slots.
const router = require('express').Router();
const db = require('../db');
const { bad, isDate, shapeHospital, SLOTS, slotMin, dateStr } = require('../lib');

router.get('/hospitals', (req, res) => {
  res.json(db.prepare('SELECT * FROM hospitals WHERE active = 1 ORDER BY km').all().map(shapeHospital));
});

const DOCTORS_SQL = `SELECT d.*, u.name FROM doctors d JOIN users u ON u.id = d.user_id WHERE u.active = 1`;

// First free slot in the next 7 days (skips slots already held and times already passed today)
function nextFree(doctorId) {
  const now = new Date(), days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return dateStr(d); });
  const held = new Set(db.prepare(`SELECT date || ' ' || time AS k FROM appointments
    WHERE doctor_id = ? AND date BETWEEN ? AND ? AND status IN ('pending','confirmed')`).all(doctorId, days[0], days[6]).map(r => r.k));
  for (const date of days) for (const time of SLOTS) {
    if (date === days[0] && slotMin(time) <= now.getHours() * 60 + now.getMinutes()) continue;
    if (!held.has(date + ' ' + time)) return { date, time };
  }
  return null;
}
const shapeDoctor = d => ({ id: d.id, name: d.name, nameTa: d.name_ta || d.name, spec: d.spec, rating: d.rating,
  reviews: d.reviews, years: d.years, hospitalId: d.hospital_id, fee: d.fee, next: nextFree(d.id) });

router.get('/doctors', (req, res) => {
  res.json(db.prepare(DOCTORS_SQL + ' ORDER BY d.id').all().map(shapeDoctor));
});

// Which of the day's slots are already held for this doctor
router.get('/doctors/:id/slots', (req, res) => {
  const date = req.query.date;
  if (!isDate(date)) throw bad('Provide ?date=YYYY-MM-DD');
  const taken = db.prepare(`SELECT time FROM appointments WHERE doctor_id = ? AND date = ? AND status IN ('pending','confirmed')`)
    .all(+req.params.id, date).map(r => r.time);
  res.json({ date, slots: SLOTS, taken });
});

module.exports = router;
