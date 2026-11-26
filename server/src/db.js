// SQLite database (built into Node 22+, no native install needed).
// DB_FILE=:memory: is used by the tests; otherwise data lives in server/data/ruralcare.db
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(process.env.DB_FILE || path.join(dataDir, 'ruralcare.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  role          TEXT NOT NULL CHECK (role IN ('patient','doctor','admin')),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE,
  phone         TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  dob TEXT, gender TEXT, blood TEXT,
  village TEXT, district TEXT, state TEXT, pin TEXT,
  allergy TEXT NOT NULL DEFAULT '', cond TEXT NOT NULL DEFAULT '',
  em_name TEXT NOT NULL DEFAULT '', em_phone TEXT NOT NULL DEFAULT '',
  active        INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS hospitals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL, name_ta TEXT,
  type TEXT NOT NULL CHECK (type IN ('gov','chc','phc','priv')),
  km REAL, address TEXT, address_ta TEXT, phone TEXT,
  open_start TEXT, open_end TEXT,              -- NULL = open 24 hours
  services TEXT NOT NULL DEFAULT '[]',         -- JSON array: er, amb, pharm, lab
  specs    TEXT NOT NULL DEFAULT '[]',         -- JSON array of specialty ids
  active   INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS doctors (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL UNIQUE REFERENCES users(id),
  name_ta     TEXT,
  spec        TEXT NOT NULL,
  rating      REAL NOT NULL DEFAULT 4.5,
  reviews     INTEGER NOT NULL DEFAULT 0,
  years       INTEGER NOT NULL DEFAULT 1,
  hospital_id TEXT NOT NULL REFERENCES hospitals(id),
  fee         INTEGER NOT NULL DEFAULT 200
);

CREATE TABLE IF NOT EXISTS appointments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES users(id),
  doctor_id  INTEGER NOT NULL REFERENCES doctors(id),
  date       TEXT NOT NULL,                    -- YYYY-MM-DD
  time       TEXT NOT NULL,                    -- e.g. 10:30 AM
  status     TEXT NOT NULL CHECK (status IN ('pending','confirmed','completed','cancelled','declined')),
  reason     TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- A doctor's slot can be held by only one live appointment: this makes double-booking impossible
CREATE UNIQUE INDEX IF NOT EXISTS ux_live_slot ON appointments (doctor_id, date, time)
  WHERE status IN ('pending','confirmed');
CREATE INDEX IF NOT EXISTS ix_appt_patient ON appointments (patient_id, date);
CREATE INDEX IF NOT EXISTS ix_appt_doctor  ON appointments (doctor_id, date);

CREATE TABLE IF NOT EXISTS records (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id     INTEGER NOT NULL REFERENCES users(id),
  doctor_id      INTEGER REFERENCES doctors(id),
  appointment_id INTEGER REFERENCES appointments(id),
  hospital_id    TEXT REFERENCES hospitals(id),
  type           TEXT NOT NULL CHECK (type IN ('consult','rx','lab')),
  date           TEXT NOT NULL,
  data           TEXT NOT NULL,                -- JSON, shape depends on type
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS ix_rec_patient ON records (patient_id, date);
`);

// run fn inside a transaction (node:sqlite is synchronous, so this is safe)
db.tx = fn => {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
};
db.dataDir = dataDir;

module.exports = db;
