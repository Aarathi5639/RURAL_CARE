// Shared helpers: errors, validation, date/slot rules, JSON shaping.
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (msg) => new HttpError(400, msg);

// Time slots offered by the booking screen (same list as the front end)
const SLOTS = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM',
               '02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','05:00 PM','05:30 PM','06:00 PM'];
const slotMin = s => {
  const [hm, ap] = s.split(' '); let [h, m] = hm.split(':').map(Number);
  if (ap === 'PM' && h !== 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
  return h * 60 + m;
};

const pad = n => String(n).padStart(2, '0');
const dateStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => dateStr(new Date());
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && dateStr(new Date(s + 'T00:00:00')) === s;

// A booking must be for a real slot, not in the past, and within 60 days
function checkBookable(date, time) {
  if (!isDate(date)) throw bad('Enter a valid date (YYYY-MM-DD).');
  if (!SLOTS.includes(time)) throw bad('Choose one of the available time slots.');
  const now = new Date(), today = todayStr();
  if (date < today) throw bad('That date has already passed.');
  if (date === today && slotMin(time) <= now.getHours() * 60 + now.getMinutes()) throw bad('That time has already passed today.');
  const days = (new Date(date + 'T00:00:00') - new Date(today + 'T00:00:00')) / 86400000;
  if (days > 60) throw bad('Appointments can be booked up to 60 days ahead.');
}

const isUniqueError = e => /UNIQUE constraint/i.test(String(e && e.message));

// ---------- validation ----------
const RE = {
  phone: /^\d{10}$/, pin: /^\d{6}$/, email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};
const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Validates patient profile fields. Missing optional fields become ''.
function cleanProfile(b, { requirePassword = false } = {}) {
  b = b || {};
  const out = {
    name: str(b.name, 100), dob: str(b.dob, 10), gender: str(b.gender, 1), blood: str(b.blood, 3),
    phone: str(b.phone, 10), email: str(b.email, 120).toLowerCase(),
    village: str(b.village, 100), district: str(b.district, 100), state: str(b.state, 60), pin: str(b.pin, 6),
    allergy: str(b.allergy, 200), cond: str(b.cond, 200), emName: str(b.emName, 100), emPhone: str(b.emPhone, 10),
  };
  if (!out.name) throw bad('Full name is required.');
  if (!isDate(out.dob) || out.dob > todayStr()) throw bad('Enter a valid date of birth.');
  if (!['M', 'F', 'O'].includes(out.gender)) throw bad('Select a gender.');
  if (out.blood && !['A+','A-','B+','B-','AB+','AB-','O+','O-'].includes(out.blood)) throw bad('Invalid blood group.');
  if (!RE.phone.test(out.phone)) throw bad('Enter a valid 10-digit phone number.');
  if (out.email && !RE.email.test(out.email)) throw bad('Enter a valid email address.');
  if (!out.village || !out.district || !out.state) throw bad('Village, district and state are required.');
  if (!RE.pin.test(out.pin)) throw bad('Enter a valid 6-digit pincode.');
  if (out.emPhone && !RE.phone.test(out.emPhone)) throw bad('Enter a valid 10-digit emergency phone number.');
  if (requirePassword) {
    const pw = typeof b.password === 'string' ? b.password : '';
    if (pw.length < 6 || pw.length > 100) throw bad('Password must be at least 6 characters.');
    out.password = pw;
  }
  return out;
}

const parseJson = (s, fallback) => { try { return JSON.parse(s); } catch { return fallback; } };

// ---------- response shaping (DB row -> API object) ----------
const shapeUser = u => ({
  id: u.id, role: u.role, name: u.name, email: u.email || '', phone: u.phone || '',
  dob: u.dob || '', gender: u.gender || '', blood: u.blood || '',
  village: u.village || '', district: u.district || '', state: u.state || '', pin: u.pin || '',
  allergy: u.allergy || '', cond: u.cond || '', emName: u.em_name || '', emPhone: u.em_phone || '',
  active: !!u.active, createdAt: u.created_at,
});

const shapeHospital = h => ({
  id: h.id, name: h.name, nameTa: h.name_ta || h.name, type: h.type, km: h.km,
  address: h.address || '', addressTa: h.address_ta || h.address || '', phone: h.phone || '',
  open: h.open_start && h.open_end ? [h.open_start, h.open_end] : null,
  services: parseJson(h.services, []), specs: parseJson(h.specs, []), active: !!h.active,
});

const shapeRecord = r => ({
  id: r.id, type: r.type, date: r.date, hospitalId: r.hospital_id, doctorId: r.doctor_id,
  appointmentId: r.appointment_id, doctorName: r.d_name || null, doctorNameTa: r.d_name_ta || null, spec: r.d_spec || null,
  ...parseJson(r.data, {}),
});

module.exports = {
  HttpError, bad, SLOTS, slotMin, dateStr, todayStr, isDate, checkBookable, isUniqueError,
  RE, str, cleanProfile, parseJson, shapeUser, shapeHospital, shapeRecord,
};
