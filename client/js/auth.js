  // =====================================================
  //  LOGIN  ->  Book Appointment (main page)
  // =====================================================
  const pass = document.getElementById('password');
  const user = document.getElementById('username');
  document.getElementById('toggle').addEventListener('click', () => {
    const show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    document.getElementById('eye').className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
  });
  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const okUser = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.value.trim()) || /^\d{10}$/.test(user.value.trim());
    const okPass = pass.value.length >= 6;
    user.classList.toggle('is-invalid', !okUser);
    pass.classList.toggle('is-invalid', !okPass);
    if (okUser && okPass) loginUser(user.value.trim(), pass.value);
  });

  // =====================================================
  //  REGISTER
  // =====================================================
  const form = document.getElementById('regForm');
  const pw = document.getElementById('pw'), pw2 = document.getElementById('pw2');
  form.addEventListener('submit', e => {
    e.preventDefault();
    pw2.setCustomValidity(pw.value === pw2.value ? '' : 'mismatch');
    if (!form.checkValidity()) { form.classList.add('was-validated'); return; }
    registerUser({
      name: fullName.value.trim(), dob: dob.value, gender: gender.value, blood: blood.value,
      phone: phone.value, email: email.value.trim(),
      village: village.value.trim(), district: district.value.trim(), state: state.value, pin: pin.value,
      password: pw.value
    });
  });
  pw.addEventListener('input', () => pw2.setCustomValidity(''));
  pw2.addEventListener('input', () => pw2.setCustomValidity(pw.value === pw2.value ? '' : 'mismatch'));

  // =====================================================
  //  ROLE SELECTION (screen kept; login does not go through it)
  // =====================================================
  const cards = document.querySelectorAll('.role-card');
  let selectedRole = 'patient';
  function choose(card){
    cards.forEach(c => c.classList.remove('active'));
    card.classList.add('active');
    selectedRole = card.dataset.role;
    soonKey = null;
    document.getElementById('soonMsg').classList.add('d-none');
  }
  cards.forEach(card => {
    card.addEventListener('click', () => choose(card));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(card); } });
  });

  document.getElementById('continueBtn').addEventListener('click', () => {
    localStorage.setItem('rc_role', selectedRole);
    if (selectedRole === 'patient') {
      bookReset();
      enterApp('book');
    } else {
      soonKey = selectedRole === 'doctor' ? 'soonDoctor' : 'soonAdmin';   // pages not built yet
      const box = document.getElementById('soonMsg');
      box.textContent = T[document.documentElement.lang][soonKey];
      box.classList.remove('d-none');
    }
  });

