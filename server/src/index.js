// RuralCare Connect server: serves the web app and the /api.   Start with:  npm start
const express = require('express');
const path = require('path');
const { seedIfEmpty } = require('./seed');
const { HttpError } = require('./lib');

const CLIENT_DIR = path.join(__dirname, '..', '..', 'client');   // the website (HTML, CSS, JS); nothing outside this folder is served

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
    if (req.path.startsWith('/api')) res.set('Cache-Control', 'no-store');   // never cache personal data
    next();
  });

  // Development convenience: let the page talk to this server even when it was opened as a file (double-click)
  // or from another local tool (e.g. VS Code Live Server). Only local origins are allowed, and never in production.
  const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  app.use('/api', (req, res, next) => {
    const o = req.headers.origin;
    if (process.env.NODE_ENV !== 'production' && o && (o === 'null' || LOCAL_ORIGIN.test(o))) {
      res.set({ 'Access-Control-Allow-Origin': o, Vary: 'Origin', 'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, OPTIONS' });
      if (req.method === 'OPTIONS') return res.sendStatus(204);
    }
    next();
  });

  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api', require('./routes/public'));
  app.use('/api/doctor', require('./routes/doctor'));
  app.use('/api/admin', require('./routes/admin'));
  app.use('/api', require('./routes/patient'));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  app.use(express.static(CLIENT_DIR));   // index.html, css/, js/

  // one place that turns errors into JSON
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' });
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  });
  return app;
}

module.exports = { createApp };

if (require.main === module) {
  if (seedIfEmpty()) console.log('Empty database: loaded demo data (see server/src/seed.js for the demo logins).');
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log(`RuralCare Connect running at http://localhost:${port}`));
}
