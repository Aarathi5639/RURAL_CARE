// End-to-end API tests: run with `npm test`. Uses an in-memory database, so your real data is never touched.
process.env.DB_FILE = ':memory:';
process.env.JWT_SECRET = 'test-secret-not-for-production';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { seedIfEmpty } = require('../src/seed');
const { createApp } = require('../src/index');
const { dateStr } = require('../src/lib');

let server, base;
before(async () => {
  seedIfEmpty();
  server = createApp().listen(0);
  await new Promise(r => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

async function call(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null; try { json = await res.json(); } catch {}
  return { status: res.status, body: json };
}
const login = async (identifier, password) => {
  const r = await call('POST', '/api/auth/login', { identifier, password });
  assert.equal(r.status, 200, `login ${identifier}: ${JSON.stringify(r.body)}`);
  return r.body.token;
};
const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dateStr(d); };
const newPatient = (phone, email) => ({ name: 'Test Patient', dob: '1990-01-01', gender: 'M', phone, email,
  village: 'Kuppam', district: 'Salem', state: 'Tamil Nadu', pin: '636001', password: 'secret1' });

test('health check and seeded reference data', async () => {
  assert.equal((await call('GET', '/api/health')).body.ok, true);
  const h = await call('GET', '/api/hospitals'); assert.equal(h.body.length, 6);
  const d = await call('GET', '/api/doctors'); assert.equal(d.body.length, 9);
  assert.ok(!('email' in d.body[0]) && !('phone' in d.body[0]), 'doctor list must not leak contact details');
});

test('doctor list includes the next free slot, and it moves on once that slot is booked', async () => {
  const before = (await call('GET', '/api/doctors')).body.find(d => d.name === 'Dr. Kavita Rao');
  assert.ok(before.next && /^\d{4}-\d{2}-\d{2}$/.test(before.next.date) && before.next.time, 'has a next slot');
  const token = await login('pratiksha@example.com', 'patient123');
  const r = await call('POST', '/api/appointments', { doctorId: before.id, date: before.next.date, time: before.next.time }, token);
  assert.equal(r.status, 201, 'the advertised next slot can really be booked');
  const after = (await call('GET', '/api/doctors')).body.find(d => d.id === before.id);
  assert.notDeepEqual(after.next, before.next, 'next slot moves on after it is taken');
});

test('login: right password works, wrong password and unknown user are rejected the same way', async () => {
  assert.ok(await login('pratiksha@example.com', 'patient123'));
  assert.ok(await login('9000000000', 'patient123'), 'phone number login');
  const wrong = await call('POST', '/api/auth/login', { identifier: 'pratiksha@example.com', password: 'nope' });
  const ghost = await call('POST', '/api/auth/login', { identifier: 'ghost@example.com', password: 'nope' });
  assert.equal(wrong.status, 401); assert.equal(ghost.status, 401);
  assert.equal(wrong.body.error, ghost.body.error);
});

test('register: validation, duplicates, and auto-login token', async () => {
  const badReg = await call('POST', '/api/auth/register', { ...newPatient('123', 'a@b.co') });
  assert.equal(badReg.status, 400);
  const ok = await call('POST', '/api/auth/register', newPatient('9111111111', 'newbie@example.com'));
  assert.equal(ok.status, 201); assert.ok(ok.body.token); assert.equal(ok.body.user.role, 'patient');
  assert.ok(!JSON.stringify(ok.body).includes('password'), 'no password in response');
  const dup = await call('POST', '/api/auth/register', newPatient('9111111111', 'other@example.com'));
  assert.equal(dup.status, 409);
});

test('access control: no token, wrong role', async () => {
  assert.equal((await call('GET', '/api/appointments')).status, 401);
  const patient = await login('pratiksha@example.com', 'patient123');
  assert.equal((await call('GET', '/api/doctor/appointments', null, patient)).status, 403);
  assert.equal((await call('GET', '/api/admin/stats', null, patient)).status, 403);
  assert.equal((await call('GET', '/api/appointments', null, 'garbage.token.here')).status, 401);
});

test('booking rules: pending on create, no double-booking, no past dates, slots endpoint', async () => {
  const p1 = await login('pratiksha@example.com', 'patient123');
  const p2 = (await call('POST', '/api/auth/register', newPatient('9222222222', 'p2@example.com'))).body.token;
  const docs = (await call('GET', '/api/doctors')).body;
  const suresh = docs.find(d => d.name === 'Dr. Suresh Patil'), meena = docs.find(d => d.name === 'Dr. Meena Iyer');
  const date = inDays(1);

  const a = await call('POST', '/api/appointments', { doctorId: suresh.id, date, time: '10:00 AM', reason: 'Cough' }, p1);
  assert.equal(a.status, 201); assert.equal(a.body.status, 'pending');

  const clash = await call('POST', '/api/appointments', { doctorId: suresh.id, date, time: '10:00 AM' }, p2);
  assert.equal(clash.status, 409, 'second patient cannot take the same slot');
  const same = await call('POST', '/api/appointments', { doctorId: meena.id, date, time: '10:00 AM' }, p1);
  assert.equal(same.status, 409, 'one patient cannot be in two places at once');
  assert.equal((await call('POST', '/api/appointments', { doctorId: suresh.id, date: inDays(-1), time: '10:00 AM' }, p1)).status, 400);
  assert.equal((await call('POST', '/api/appointments', { doctorId: suresh.id, date, time: '10:07 AM' }, p1)).status, 400);
  assert.equal((await call('POST', '/api/appointments', { doctorId: 9999, date, time: '10:30 AM' }, p1)).status, 404);

  const slots = await call('GET', `/api/doctors/${suresh.id}/slots?date=${date}`);
  assert.deepEqual(slots.body.taken, ['10:00 AM']);
});

test('patient can only change their own appointments; cancel frees the slot; reschedule goes back to pending', async () => {
  const p1 = await login('pratiksha@example.com', 'patient123');
  const p2 = await login('9222222222', 'secret1');
  const docs = (await call('GET', '/api/doctors')).body;
  const arun = docs.find(d => d.name === 'Dr. Arun Das');
  const date = inDays(3);
  const a = (await call('POST', '/api/appointments', { doctorId: arun.id, date, time: '11:00 AM' }, p1)).body;

  assert.equal((await call('PATCH', `/api/appointments/${a.id}`, { action: 'cancel' }, p2)).status, 404, "cannot touch someone else's appointment");
  const moved = await call('PATCH', `/api/appointments/${a.id}`, { action: 'reschedule', date, time: '11:30 AM' }, p1);
  assert.equal(moved.status, 200); assert.equal(moved.body.time, '11:30 AM'); assert.equal(moved.body.status, 'pending');
  const cancel = await call('PATCH', `/api/appointments/${a.id}`, { action: 'cancel' }, p1);
  assert.equal(cancel.body.status, 'cancelled');
  assert.equal((await call('PATCH', `/api/appointments/${a.id}`, { action: 'cancel' }, p1)).status, 409, 'cannot cancel twice');
  // slot is free again for the other patient
  assert.equal((await call('POST', '/api/appointments', { doctorId: arun.id, date, time: '11:30 AM' }, p2)).status, 201);
});

test('full flow: patient books -> doctor confirms -> doctor completes with prescription -> patient sees it in history', async () => {
  const patient = await login('pratiksha@example.com', 'patient123');
  const doctor = await login('suresh.patil@ruralcare.test', 'doctor123');
  const other = await login('anjali.mehta@ruralcare.test', 'doctor123');
  const suresh = (await call('GET', '/api/doctors')).body.find(d => d.name === 'Dr. Suresh Patil');
  const date = inDays(6);
  const a = (await call('POST', '/api/appointments', { doctorId: suresh.id, date, time: '09:30 AM', reason: 'Headache' }, patient)).body;

  // doctor sees it, with patient details; another doctor does not
  const queue = (await call('GET', '/api/doctor/appointments?status=pending', null, doctor)).body;
  const mine = queue.find(x => x.id === a.id);
  assert.ok(mine, 'doctor sees the request'); assert.equal(mine.patient.name, 'Pratiksha Sharma');
  assert.ok(!(await call('GET', '/api/doctor/appointments', null, other)).body.some(x => x.id === a.id), 'other doctor must not see it');
  assert.equal((await call('PATCH', `/api/doctor/appointments/${a.id}`, { action: 'confirm' }, other)).status, 404);

  // cannot complete before confirming
  assert.equal((await call('POST', `/api/doctor/appointments/${a.id}/complete`, { diagnosis: 'x' }, doctor)).status, 409);
  assert.equal((await call('PATCH', `/api/doctor/appointments/${a.id}`, { action: 'confirm' }, doctor)).body.status, 'confirmed');
  const seen = (await call('GET', '/api/appointments', null, patient)).body.find(x => x.id === a.id);
  assert.equal(seen.status, 'confirmed', 'patient sees the confirmation');

  // diagnosis is required
  assert.equal((await call('POST', `/api/doctor/appointments/${a.id}/complete`, { advice: 'rest' }, doctor)).status, 400);
  const done = await call('POST', `/api/doctor/appointments/${a.id}/complete`, {
    diagnosis: 'Tension headache', advice: 'Rest and drink water', vitals: { bp: '118/78', temp: '98.4 F', wt: '62 kg' },
    medicines: [{ n: 'Paracetamol 500 mg', f: 'Twice daily', d: 3 }],
  }, doctor);
  assert.equal(done.status, 200); assert.equal(done.body.status, 'completed');

  const recs = (await call('GET', '/api/records', null, patient)).body;
  const consult = recs.find(r => r.appointmentId === a.id && r.type === 'consult');
  const rx = recs.find(r => r.appointmentId === a.id && r.type === 'rx');
  assert.equal(consult.diagnosis, 'Tension headache'); assert.equal(consult.doctorName, 'Dr. Suresh Patil');
  assert.equal(rx.meds[0].n, 'Paracetamol 500 mg');
  assert.equal((await call('PATCH', `/api/appointments/${a.id}`, { action: 'cancel' }, patient)).status, 409, 'completed visit cannot be cancelled');
});

test('doctor decline frees the slot', async () => {
  const patient = await login('pratiksha@example.com', 'patient123');
  const doctor = await login('neha.joshi@ruralcare.test', 'doctor123');
  const neha = (await call('GET', '/api/doctors')).body.find(d => d.name === 'Dr. Neha Joshi');
  const date = inDays(4);
  const a = (await call('POST', '/api/appointments', { doctorId: neha.id, date, time: '03:00 PM' }, patient)).body;
  assert.equal((await call('PATCH', `/api/doctor/appointments/${a.id}`, { action: 'decline' }, doctor)).body.status, 'declined');
  assert.deepEqual((await call('GET', `/api/doctors/${neha.id}/slots?date=${date}`)).body.taken, []);
});

test('privacy: records are private to the patient; doctors only see their own patients', async () => {
  const pratiksha = await login('pratiksha@example.com', 'patient123');
  const p2 = await login('9222222222', 'secret1');
  assert.ok((await call('GET', '/api/records', null, pratiksha)).body.length >= 9);
  assert.equal((await call('GET', '/api/records', null, p2)).body.length, 0, "new patient sees none of Pratiksha's records");
  const vikram = await login('vikram.shah@ruralcare.test', 'doctor123');
  const pid = (await call('GET', '/api/me', null, pratiksha)).body.user.id;
  assert.equal((await call('GET', `/api/doctor/patients/${pid}/records`, null, vikram)).status, 403, 'doctor with no relationship is refused');
  const suresh = await login('suresh.patil@ruralcare.test', 'doctor123');
  const ok = await call('GET', `/api/doctor/patients/${pid}/records`, null, suresh);
  assert.equal(ok.status, 200); assert.ok(ok.body.records.length >= 9);
  assert.equal((await call('POST', `/api/doctor/patients/${pid}/lab`, { name: 'Urine test', items: [{ p: 'pH', v: '6.0', r: '4.5-8', s: 'normal' }] }, suresh)).status, 201);
  assert.equal((await call('POST', `/api/doctor/patients/${pid}/lab`, { name: 'x', items: [{ p: 'a', v: 'b' }] }, vikram)).status, 403);
});

test('profile update validates and saves; email/phone clash is refused', async () => {
  const t = await login('9111111111', 'secret1');
  const me = (await call('GET', '/api/me', null, t)).body.user;
  const upd = await call('PUT', '/api/me', { ...me, name: 'Newbie Updated', allergy: 'Dust', village: 'Ooty' }, t);
  assert.equal(upd.status, 200); assert.equal(upd.body.user.name, 'Newbie Updated'); assert.equal(upd.body.user.allergy, 'Dust');
  assert.equal((await call('PUT', '/api/me', { ...me, phone: 'abc' }, t)).status, 400);
  assert.equal((await call('PUT', '/api/me', { ...me, phone: '9000000000' }, t)).status, 409, "cannot take another account's phone");
});

test('admin: stats, create doctor (who can then log in), deactivate account, self-lock protection', async () => {
  const admin = await login('admin@ruralcare.test', 'admin123');
  const stats = (await call('GET', '/api/admin/stats', null, admin)).body;
  assert.equal(stats.doctors, 9); assert.ok(stats.patients >= 3); assert.ok(stats.appointmentsTotal >= 8);
  assert.equal(stats.upcoming.length, 7); assert.ok(stats.perHospital.length === 6);

  const bad = await call('POST', '/api/admin/doctors', { name: 'Dr. X', email: 'bad', phone: '1', spec: 'gp', hospitalId: 'h_phc', fee: 100, password: 'secret1' }, admin);
  assert.equal(bad.status, 400);
  const created = await call('POST', '/api/admin/doctors', { name: 'Dr. Lakshmi Devi', nameTa: 'டாக்டர் லட்சுமி தேவி', email: 'lakshmi@ruralcare.test',
    phone: '9333333333', spec: 'gp', hospitalId: 'h_phc', fee: 120, years: 5, password: 'secret1' }, admin);
  assert.equal(created.status, 201);
  assert.equal((await call('GET', '/api/doctors')).body.length, 10, 'new doctor appears for patients');
  const docToken = await login('lakshmi@ruralcare.test', 'secret1');
  assert.equal((await call('GET', '/api/doctor/me', null, docToken)).status, 200);

  assert.equal((await call('PATCH', `/api/admin/doctors/${created.body.id}`, { fee: 180 }, admin)).body.fee, 180);
  const off = await call('PATCH', `/api/admin/users/${created.body.userId}`, { active: false }, admin);
  assert.equal(off.body.active, false);
  assert.equal((await call('POST', '/api/auth/login', { identifier: 'lakshmi@ruralcare.test', password: 'secret1' })).status, 401, 'deactivated user cannot log in');
  assert.equal((await call('GET', '/api/doctor/me', null, docToken)).status, 401, 'existing session is cut too');
  const adminId = (await call('GET', '/api/me', null, admin)).body.user.id;
  assert.equal((await call('PATCH', `/api/admin/users/${adminId}`, { active: false }, admin)).status, 409);

  const h = await call('POST', '/api/admin/hospitals', { name: 'New Village Clinic', type: 'phc', km: 3.5, services: ['pharm', 'bogus'], specs: ['gp'] }, admin);
  assert.equal(h.status, 201); assert.deepEqual(h.body.services, ['pharm']);
  assert.equal((await call('GET', '/api/hospitals')).body.length, 7);
  const filtered = await call('GET', '/api/admin/appointments?hospitalId=h_phc', null, admin);
  assert.ok(filtered.body.length > 0 && filtered.body.every(a => a.doctor.hospitalId === 'h_phc'));
});

test('cross-origin: a page opened as a file or on localhost may use the API; other websites may not', async () => {
  const pre = origin => fetch(base + '/api/auth/login', { method: 'OPTIONS',
    headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,authorization' } });
  for (const o of ['null', 'http://localhost:5500', 'http://127.0.0.1:5500']) {
    const r = await pre(o);
    assert.equal(r.status, 204, o); assert.equal(r.headers.get('access-control-allow-origin'), o);
  }
  for (const o of ['https://evil.example', 'http://localhost.evil.example', 'http://evil.example:3000']) {
    const r = await pre(o);
    assert.equal(r.headers.get('access-control-allow-origin'), null, 'must not allow ' + o);
  }
});

test('bad input: invalid JSON, unknown route', async () => {
  const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops' });
  assert.equal(res.status, 400);
  assert.equal((await call('GET', '/api/nope')).status, 404);
});
