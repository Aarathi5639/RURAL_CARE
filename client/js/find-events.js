  // =====================================================
  //  FIND SPECIALISTS: search, filter, favourite, book
  // =====================================================
  const fQuery = document.getElementById('fQuery'), fSpecSel = document.getElementById('fSpecSel');
  function runSearch(){ findQuery = fQuery.value; findSpec = fSpecSel.value; renderFind(document.documentElement.lang); }
  document.getElementById('fSearchBtn').addEventListener('click', runSearch);
  fQuery.addEventListener('keydown', e => { if (e.key === 'Enter') runSearch(); });
  fSpecSel.addEventListener('change', runSearch);

  document.addEventListener('click', e => {
    const sp = e.target.closest('[data-spec]');
    if (sp) { findSpec = sp.dataset.spec; findQuery = fQuery.value; renderFind(document.documentElement.lang); return; }
    const fav = e.target.closest('[data-fav]');
    if (fav) { const n = fav.dataset.fav; favs.has(n) ? favs.delete(n) : favs.add(n); renderFind(document.documentElement.lang); return; }
    const bk = e.target.closest('[data-book]');
    if (bk) { startBooking(bk.dataset.book); return; }
    const pn = e.target.closest('[data-pane]');
    if (pn) {                                            // sidebar: Dashboard / Book Appointment / Find Specialists
      if (pn.dataset.pane === 'book' && bs.done) bookReset();
      if (pn.dataset.tab) histTab = pn.dataset.tab;      // Medical History / Prescriptions / Lab Reports shortcuts
      const oc = bootstrap.Offcanvas.getInstance(document.getElementById('menu'));
      if (oc) oc.hide();
      switchPane(pn.dataset.pane);
    }
  });

