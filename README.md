# RuralCare Connect

Rural healthcare web app (front end only): patients find doctors and hospitals, book appointments and view their health records. English and Tamil.

There is **no backend and no database**. All data lives in plain JavaScript lists (`client/js/store.js`) inside the browser tab. It is temporary: refresh the page and everything goes back to the demo data.

## Folder structure

```
SDP PROJECT/
├── client/
│   ├── index.html     page shell (loads the views and scripts)
│   ├── views/         login, register, role, patient screens + modals (HTML)
│   ├── css/style.css
│   └── js/
│       ├── loader.js  loads views, then the scripts below in order
│       ├── i18n.js    English + Tamil text
│       ├── data.js    helpers and lists used by the screens
│       ├── store.js   TEMPORARY DATA STORE (hospitals, doctors, users, appointments, records)
│       ├── api.js     login / logout / book / cancel / reschedule / save profile
│       └── dashboard, find, book, shell, auth, history, hospitals,
│           appointments, tips, profile, main   one file per screen
├── docs/              old-login-prototype.html (not used)
├── package.json
└── README.md
```

## Run it

The screens in `views/` are loaded with `fetch`, so open the site through a small web server (not by double-clicking `index.html`):

- **VS Code:** install the *Live Server* extension, right-click `client/index.html` → *Open with Live Server*, or
- **Terminal:** `npm start` (needs Node.js; it runs `serve` on **http://localhost:3000**).

## Demo login

| Login | Password |
|---|---|
| `pratiksha@example.com` (or phone `9000000000`) | `patient123` |

You can also register a new account; it exists until you refresh the page.

## How the data works

- `DB.hospitals`, `DB.doctors`, `DB.users`, `DB.appointments`, `DB.records` in `store.js` are the lists. Edit them to change the demo data.
- `api(method, path, body)` in `store.js` reads and writes those lists and checks the rules: valid slot, not in the past, within 60 days, no double booking, cancelling and rescheduling (a rescheduled visit goes back to *pending*).
- Nothing is saved in the browser (no localStorage, no cookies): language, saved tips and all data are in memory only.
- Doctor and admin workspaces are not built; those roles show "coming soon".
