// Loads the screens (views/*.html) into the page, then the app scripts in order.
// The scripts share one scope (no modules), so the ORDER below matters.
(function () {
  const VIEWS = ['login', 'register', 'role', 'patient'];     // -> #views
  const MODALS = ['modals'];                                  // -> #modals
  const SCRIPTS = ['i18n', 'data', 'store', 'dashboard', 'find', 'book', 'shell', 'api', 'auth', 'find-events',
                   'book-events', 'history', 'hospitals', 'appointments', 'tips', 'profile', 'main'];

  const get = name => fetch(`views/${name}.html`).then(r => { if (!r.ok) throw new Error(name); return r.text(); });
  const loadScript = name => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = `js/${name}.js`; s.onload = ok; s.onerror = () => fail(new Error(name));
    document.body.appendChild(s);
  });

  Promise.all([...VIEWS, ...MODALS].map(get)).then(html => {
    document.getElementById('views').innerHTML = html.slice(0, VIEWS.length).join('');
    document.getElementById('modals').innerHTML = html.slice(VIEWS.length).join('');
    return SCRIPTS.reduce((p, n) => p.then(() => loadScript(n)), Promise.resolve());
  }).catch(err => {
    document.body.insertAdjacentHTML('afterbegin', '<p style="padding:2rem;font:16px sans-serif">Could not load the page (' + err.message +
      '). Open this folder with VS Code <b>Live Server</b> (or run <b>npm start</b>) instead of double-clicking the file.</p>');
  });
})();
