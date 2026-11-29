  // =====================================================
  //  LOGOUT -> back to login
  // =====================================================
  document.addEventListener('click', e => {
    if (e.target.closest('[data-logout]')) {
      const oc = bootstrap.Offcanvas.getInstance(document.getElementById('menu'));
      if (oc) oc.hide();
      logout();
    }
  });

  // start
  setLang('en');

