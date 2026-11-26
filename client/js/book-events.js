  // =====================================================
  //  BOOK APPOINTMENT wizard events
  // =====================================================
  document.addEventListener('input', e => {
    if (e.target.id === 'bkQ') { bs.q = e.target.value; fillDeptGrid(document.documentElement.lang); }
  });
  document.addEventListener('click', e => {
    const L = () => document.documentElement.lang, go = () => { renderBook(L()); window.scrollTo(0, 0); };
    let el;
    if ((el = e.target.closest('[data-dept]'))) { bs.dept = el.dataset.dept; bs.doc = null; bs.date = null; bs.slot = null; renderBook(L()); }
    else if ((el = e.target.closest('[data-pickdoc]'))) { bs.doc = el.dataset.pickdoc; bs.date = null; bs.slot = null; bs.step = 3; go(); }
    else if ((el = e.target.closest('[data-day]'))) { bs.date = dayList()[+el.dataset.day]; bs.slot = null; renderBook(L()); fetchTaken(bs.doc, bs.date).then(() => renderBook(L())); }
    else if ((el = e.target.closest('[data-slot]'))) { bs.slot = el.dataset.slot; renderBook(L()); }
    else if ((el = e.target.closest('[data-goto]'))) { bs.step = +el.dataset.goto; go(); }
    else if (e.target.closest('[data-bnext]')) {
      const ok = bs.step === 1 ? bs.dept : bs.step === 3 ? (bs.date && bs.slot) : true;   // cannot skip an unfinished step
      if (ok) { bs.step = Math.min(4, bs.step + 1); go(); }
    }
    else if (e.target.closest('[data-bback]')) { bs.step = Math.max(1, bs.step - 1); go(); }
    else if (e.target.closest('[data-bnew]')) { bookReset(); go(); }
    else if ((el = e.target.closest('[data-confirm]'))) { confirmBooking(el); }
  });

