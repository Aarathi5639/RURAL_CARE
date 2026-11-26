// Appointment queries shared by the patient, doctor and admin routes.
const db = require('./db');
const { slotMin } = require('./lib');

const BASE = `
  SELECT a.*, d.name_ta AS d_name_ta, d.spec AS d_spec, d.hospital_id AS d_hospital, d.fee AS d_fee,
         du.name AS d_name, p.name AS p_name, p.phone AS p_phone, p.gender AS p_gender, p.dob AS p_dob, p.blood AS p_blood,
         p.allergy AS p_allergy, p.cond AS p_cond
  FROM appointments a
  JOIN doctors d ON d.id = a.doctor_id
  JOIN users du  ON du.id = d.user_id
  JOIN users p   ON p.id = a.patient_id`;

const shape = (r, withPatient) => ({
  id: r.id, status: r.status, date: r.date, time: r.time, reason: r.reason, createdAt: r.created_at,
  doctor: { id: r.doctor_id, name: r.d_name, nameTa: r.d_name_ta || r.d_name, spec: r.d_spec, hospitalId: r.d_hospital, fee: r.d_fee },
  ...(withPatient ? { patient: { id: r.patient_id, name: r.p_name, phone: r.p_phone, gender: r.p_gender, dob: r.p_dob,
                                  blood: r.p_blood, allergy: r.p_allergy, cond: r.p_cond } } : {}),
});

// where: SQL fragment starting with " WHERE ..."; params: bound values
const list = (where = '', params = [], withPatient = false) =>
  db.prepare(`${BASE} ${where} ORDER BY a.date, a.id`).all(...params)
    .sort((x, y) => x.date.localeCompare(y.date) || slotMin(x.time) - slotMin(y.time) || x.id - y.id)   // "02:00 PM" sorts after "09:00 AM"
    .map(r => shape(r, withPatient));

const get = (id, withPatient = false) => {
  const r = db.prepare(`${BASE} WHERE a.id = ?`).get(id);
  return r ? shape(r, withPatient) : null;
};

const doctorOfUser = userId => db.prepare('SELECT * FROM doctors WHERE user_id = ?').get(userId);

module.exports = { list, get, shape, doctorOfUser };
