  // =====================================================
  //  LANGUAGE
  // =====================================================
  const sel = document.getElementById('lang'), sel2 = document.getElementById('lang2');
  let soonKey = null;                       // message key shown on role screen (doctor/admin)

  function renderDashboard(l){
    const t = T[l], loc = l === 'ta' ? 'ta-IN' : 'en-GB';
    const navHtml = nav.map(n =>
      `<a class="nav-item-x ${n.pane === currentPane && (!n.tab || n.tab === histTab) ? 'active' : ''}" ${n.pane ? `data-pane="${n.pane}"` : ''} ${n.tab ? `data-tab="${n.tab}"` : ''}><i class="bi ${n.icon}"></i>${t[n.k]}</a>`).join('')
      + `<a class="nav-item-x logout" data-logout="1"><i class="bi bi-box-arrow-right"></i>${t.nOut}</a>`;
    document.getElementById('sideNav').innerHTML = navHtml;
    document.getElementById('mobNav').innerHTML = navHtml;

    document.getElementById('apptList').innerHTML = appts.filter(isUpcoming).map(a => `
      <div class="appt">
        <div class="date-chip"><b>${a.dt.getDate()}</b><span>${a.dt.toLocaleDateString(loc, {month:'short'})}</span></div>
        <div class="appt-info">
          <div class="dn">${dn(drByName(a.doctor), l)}</div>
          <div>${t[titleKey[a.spec]]}</div>
          <small><i class="bi bi-geo-alt-fill"></i> ${hn(a.place, l)}</small>
        </div>
        <div class="appt-time">${tm(a.time, l)}</div>
        <div>
          <span class="badge-x ${a.status === 'confirmed' ? 'b-ok' : 'b-pend'}">${t[a.status]}</span>
          <button class="btn btn-details w-100" data-aid="${a.id}">${t.details}</button>
        </div>
      </div>`).join('');

    document.getElementById('stUp').textContent = appts.filter(isUpcoming).length;
    document.getElementById('stPastN').textContent = appts.filter(a => a.status === 'completed').length;
    document.getElementById('userName').textContent = uname(l);
    document.getElementById('welcomeName').textContent = uname(l);
    const now = new Date();
    document.getElementById('dayName').textContent = now.toLocaleDateString(loc, {weekday:'long'});
    document.getElementById('fullDate').textContent = now.toLocaleDateString(loc, {day:'numeric', month:'short', year:'numeric'});
  }

