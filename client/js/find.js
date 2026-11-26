  // ---------- Find Specialists page ----------
  function renderFind(l){
    const t = T[l];
    // specialties list + dropdown
    document.getElementById('specList').innerHTML =
      `<div class="spec-item ${findSpec === 'all' ? 'active' : ''}" data-spec="all"><span class="spec-ic c-green"><i class="bi bi-grid-fill"></i></span>${t.fAll}</div>`
      + specs.map(s => `<div class="spec-item ${findSpec === s.id ? 'active' : ''}" data-spec="${s.id}">
          <span class="spec-ic ${s.color}"><i class="bi ${s.icon}"></i></span>${t['sp_' + s.id]}</div>`).join('');
    document.getElementById('fSpecSel').innerHTML =
      `<option value="all">${t.fAll}</option>` + specs.map(s => `<option value="${s.id}">${t['sp_' + s.id]}</option>`).join('');
    document.getElementById('fSpecSel').value = findSpec;

    // doctor cards (filtered)
    const q = findQuery.trim().toLowerCase();
    const list = doctors.filter(d => {
      if (findSpec !== 'all' && d.spec !== findSpec) return false;
      if (!q) return true;
      const hay = [d.name, d.ta, T.en['sp_' + d.spec], T.ta['sp_' + d.spec], T.en[titleKey[d.spec]], T.ta[titleKey[d.spec]],
                   hn(d.hosp, 'en'), hn(d.hosp, 'ta')].join(' ').toLowerCase();
      return hay.includes(q);
    });
    const sIcon = id => specs.find(s => s.id === id);
    document.getElementById('docList').innerHTML = list.length ? list.map(d => {
      const s = sIcon(d.spec);
      return `<div class="doc-card">
        <div class="doc-ic ${s.color}"><i class="bi ${s.icon}"></i></div>
        <div class="doc-info">
          <div class="dn">${dn(d, l)}</div>
          <div>${t[titleKey[d.spec]]}</div>
          <div class="meta"><span class="stars"><i class="bi bi-star-fill"></i></span> <b>${d.rating}</b> (${d.reviews} ${t.reviews})</div>
          <div class="meta"><i class="bi bi-briefcase"></i> ${d.years}+ ${t.yrs}</div>
          <div class="meta"><i class="bi bi-geo-alt-fill"></i> ${hn(d.hosp, l)}</div>
        </div>
        <div class="doc-side">
          <div class="d-flex justify-content-between align-items-start">
            <div><div class="small text-secondary">${t.fee}</div><div class="fee">₹${d.fee}</div></div>
            <button class="fav ${favs.has(d.name) ? 'on' : ''}" data-fav="${d.name}" aria-label="Favourite">
              <i class="bi ${favs.has(d.name) ? 'bi-heart-fill' : 'bi-heart'}"></i></button>
          </div>
          <div class="small text-secondary mt-2">${t.next}</div>
          <div class="fw-bold mb-2">${nextTxt(d, l)}</div>
          <button class="btn btn-book" data-book="${d.name}">${t.book}</button>
        </div>
      </div>`;
    }).join('') : `<div class="card-x p-4 text-center text-secondary">${t.noDocs}</div>`;
  }

