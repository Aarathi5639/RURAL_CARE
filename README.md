# RuralCare Connect

Rural healthcare platform: patients book doctors and keep their health records, doctors confirm visits and write prescriptions, admins run the hospitals. English and Tamil.

## Folder structure

```
SDP PROJECT/
├── client/            the website (what the browser loads)
│   ├── index.html     page shell (loads the views and scripts)
│   ├── views/         login, register, role, patient screens + modals (HTML)
│   ├── css/style.css
│   └── js/            loader.js, then i18n, data, dashboard, find, book, shell, api,
│                      auth, history, hospitals, appointments, tips, profile, main
├── server/            the backend
│   ├── src/           index.js, db.js, auth.js, lib.js, seed.js, routes/
│   ├── test/          API tests
│   └── data/          database + secret (created on first start, private)
├── docs/              old-login-prototype.html (not used)
├── package.json
└── README.md
```

## Run it

Needs **Node.js 22.13 or newer** (the database, SQLite, is built into Node; nothing else to install).

```
npm install
npm start
```

Open **http://localhost:3000**. On the first start an empty database is created in `server/data/` and filled with demo data.

**Keep the terminal window open while you use the app: the server stops when you close it.**

Troubleshooting:
- *"Cannot reach the server" bar at the top of the page*: the server is not running. Run `npm start` in this folder, then click the refresh button in the bar.
- Open the page through the server (http://localhost:3000). Opening `client/index.html` as a file no longer works because the screens in `views/` are loaded with fetch.
- `npm start` fails with *Cannot find module*: run `npm install` first.
- *Port already in use*: another program uses port 3000. Run with another port, e.g. `set PORT=3001 && npm start` (then open `http://localhost:3001`; a page opened as a file only looks on port 3000, so use the address in the browser).

| Command | What it does |
|---|---|
| `npm start` | Runs the website and the API together |
| `npm test` | Runs the API tests (14 tests, uses a temporary in-memory database) |
| `npm run seed:reset` | Wipes the database and reloads the demo data |

Set `PORT=8080` to use another port.

## Demo logins (demo data only: change or delete before real use)

| Role | Login | Password |
|---|---|---|
| Patient | `pratiksha@example.com` (or phone `9000000000`) | `patient123` |
| Doctor | `suresh.patil@ruralcare.test` (all 9 doctors use `firstname.lastname@ruralcare.test`) | `doctor123` |
| Admin | `admin@ruralcare.test` | `admin123` |

## How the data is stored

```
 Browser (client/)  --HTTPS/JSON-->  Express server (server/src)  -->  SQLite file (server/data/ruralcare.db)
```

- **Everything lives in the database on the server**: accounts, appointments, doctors, hospitals and medical records. The web page keeps no data of its own; it asks the server each time.
- **Passwords** are never stored: only a salted bcrypt hash.
- **Login** gives the browser a signed token (valid 8 hours) that is sent with every request. Tokens are signed with a secret generated on first start (`server/data/jwt.secret`) or taken from the `JWT_SECRET` environment variable.
- **Browser storage** keeps only the login token, the language, and the health tips a user saved.

Tables: `users` (patient, doctor, admin), `doctors`, `hospitals`, `appointments`, `records` (consultation, prescription, lab report).

## Rules the server enforces (not just the screens)

- A doctor's time slot can be held by one live appointment only (a database index makes double-booking impossible, even with two people clicking at once).
- Bookings must be real slots, not in the past, within 60 days; a patient cannot be in two places at the same time.
- Patients only see their own appointments and records. Doctors only see their own appointments and the patients who booked them. Admin routes need the admin role.
- A rescheduled appointment goes back to *pending* so the doctor confirms the new time.
- A doctor can finish a visit only after confirming it, and must give a diagnosis; this creates the consultation (and prescription) in the patient's history.
- Cross-origin access (needed only when the page is opened as a file) is limited to local addresses and is switched off when `NODE_ENV=production`.
- Admins can switch accounts off (the user is logged out at once) but cannot lock themselves out.

## API overview

| Who | Endpoints |
|---|---|
| Anyone | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/hospitals`, `GET /api/doctors`, `GET /api/doctors/:id/slots?date=` |
| Patient | `GET/PUT /api/me`, `GET/POST /api/appointments`, `PATCH /api/appointments/:id` (cancel / reschedule), `GET /api/records` |
| Doctor | `GET /api/doctor/appointments`, `PATCH /api/doctor/appointments/:id` (confirm / decline), `POST /api/doctor/appointments/:id/complete`, `GET /api/doctor/patients`, `GET /api/doctor/patients/:id/records`, `POST /api/doctor/patients/:id/lab` |
| Admin | `GET /api/admin/stats`, `GET/POST/PATCH /api/admin/doctors`, `GET/POST/PATCH /api/admin/hospitals`, `GET /api/admin/appointments`, `GET /api/admin/users`, `PATCH /api/admin/users/:id` |

## Status

| Part | State |
|---|---|
| Backend: accounts, roles, booking, records, admin (API + tests) | Done |
| Patient screens connected to the backend | Done |
| Doctor screens (queue, confirm, write prescription) | API done, **screens next** |
| Admin screens (dashboard, manage doctors and hospitals) | API done, **screens next** |

## Before real-world use

This is a working prototype. For real patient data you would still need: HTTPS in front of the server, a stronger password rule and password reset, SMS/email verification, regular database backups, an audit log of who viewed which record, and a review against India's data-protection law (DPDP Act 2023). Change or delete the demo accounts and keep `server/data/` private.
