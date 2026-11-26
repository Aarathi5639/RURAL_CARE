// Passwords (bcrypt), login tokens (JWT) and the role guard used by every protected route.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const db = require('./db');
const { HttpError } = require('./lib');

// Signing key: from JWT_SECRET, or generated once and kept in server/data/jwt.secret
function loadSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const file = path.join(db.dataDir, 'jwt.secret');
  try { return fs.readFileSync(file, 'utf8').trim(); }
  catch {
    const s = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(file, s, { mode: 0o600 });
    return s;
  }
}
const SECRET = loadSecret();

const hashPassword = pw => bcrypt.hashSync(pw, 10);
const checkPassword = (pw, hash) => bcrypt.compareSync(pw, hash);
const signToken = u => jwt.sign({ sub: u.id, role: u.role }, SECRET, { expiresIn: '8h' });

// requireAuth()          -> any logged-in user
// requireAuth('doctor')  -> only that role (403 for everyone else)
const requireAuth = (...roles) => (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return next(new HttpError(401, 'Please log in to continue.'));
  let payload;
  try { payload = jwt.verify(token, SECRET); }
  catch { return next(new HttpError(401, 'Your session has expired. Please log in again.')); }
  const user = db.prepare('SELECT * FROM users WHERE id = ? AND active = 1').get(payload.sub);
  if (!user) return next(new HttpError(401, 'This account is not available.'));
  if (roles.length && !roles.includes(user.role)) return next(new HttpError(403, 'You do not have access to this.'));
  req.user = user;
  next();
};

// Very small in-memory limiter against password guessing (per IP + login id)
const attempts = new Map();
function loginLimiter(req, res, next) {
  const key = req.ip + '|' + String((req.body && req.body.identifier) || '').toLowerCase();
  const now = Date.now(), WINDOW = 15 * 60 * 1000, MAX = 10;
  const rec = (attempts.get(key) || []).filter(t => now - t < WINDOW);
  if (rec.length >= MAX) return next(new HttpError(429, 'Too many attempts. Please try again in a few minutes.'));
  rec.push(now); attempts.set(key, rec);
  req.loginKey = key;
  next();
}
const clearAttempts = key => attempts.delete(key);

module.exports = { hashPassword, checkPassword, signToken, requireAuth, loginLimiter, clearAttempts };
