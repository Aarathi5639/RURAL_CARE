const router = require('express').Router();
const db = require('../db');
const { HttpError, bad, cleanProfile, shapeUser, str, isUniqueError } = require('../lib');
const { hashPassword, checkPassword, signToken, loginLimiter, clearAttempts } = require('../auth');

// Patients register themselves. Doctors are created by an admin; admins are seeded.
router.post('/register', (req, res) => {
  const p = cleanProfile(req.body, { requirePassword: true });
  try {
    const info = db.prepare(`INSERT INTO users
      (role, name, email, phone, password_hash, dob, gender, blood, village, district, state, pin, allergy, cond, em_name, em_phone)
      VALUES ('patient', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(p.name, p.email || null, p.phone, hashPassword(p.password), p.dob, p.gender, p.blood,
           p.village, p.district, p.state, p.pin, p.allergy, p.cond, p.emName, p.emPhone);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ token: signToken(user), user: shapeUser(user) });
  } catch (e) {
    if (isUniqueError(e)) throw new HttpError(409, 'An account with this phone number or email already exists.');
    throw e;
  }
});

// identifier = email or 10-digit phone
router.post('/login', loginLimiter, (req, res) => {
  const id = str(req.body && req.body.identifier, 120).toLowerCase();
  const pw = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!id || !pw) throw bad('Enter your email or phone and your password.');
  const user = db.prepare('SELECT * FROM users WHERE (lower(email) = ? OR phone = ?) AND active = 1').get(id, id);
  // same message for "no such user" and "wrong password" so accounts cannot be probed
  if (!user || !checkPassword(pw, user.password_hash)) throw new HttpError(401, 'Incorrect email/phone or password.');
  clearAttempts(req.loginKey);
  res.json({ token: signToken(user), user: shapeUser(user) });
});

module.exports = router;
