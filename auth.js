/* ============================================
   SIM INDUSTRIAL — AUTHENTICATION
   ============================================ */

// ── Dummy User Database ──
const USERS = [
  {
    nik: '1001', password: 'ipal123',
    name: 'Ahmad Fauzi', role: 'IPAL',
    title: 'Teknisi IPAL Senior',
    dept: 'Divisi Pengelolaan Limbah',
    redirect: 'pages/ipal.html'
  },
  {
    nik: '1002', password: 'ipal456',
    name: 'Siti Rahayu', role: 'IPAL',
    title: 'Teknisi IPAL',
    dept: 'Divisi Pengelolaan Limbah',
    redirect: 'pages/ipal.html'
  },
  {
    nik: '2001', password: 'ac123',
    name: 'Budi Santoso', role: 'AC',
    title: 'Teknisi AC Senior',
    dept: 'Divisi Fasilitas & Infrastruktur',
    redirect: 'pages/ac.html'
  },
  {
    nik: '2002', password: 'ac456',
    name: 'Dewi Lestari', role: 'AC',
    title: 'Teknisi AC',
    dept: 'Divisi Fasilitas & Infrastruktur',
    redirect: 'pages/ac.html'
  }
];

// ── DOM References ──
const loginForm = document.getElementById('loginForm');
const nikInput = document.getElementById('nik');
const passInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const loginAlert = document.getElementById('loginAlert');

// ── Toggle Password Visibility ──
function togglePassword() {
  const type = passInput.type === 'password' ? 'text' : 'password';
  passInput.type = type;
  document.getElementById('eyeIcon').innerHTML = type === 'password'
    ? '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'
    : '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
}

// ── Fill Demo Credentials ──
function fillDemo(role) {
  if (role === 'IPAL') {
    nikInput.value = '1001';
    passInput.value = 'ipal123';
  } else {
    nikInput.value = '2001';
    passInput.value = 'ac123';
  }
  clearErrors();
  nikInput.focus();
}

// ── Validation Helpers ──
function clearErrors() {
  document.getElementById('nikError').textContent = '';
  document.getElementById('passError').textContent = '';
  document.getElementById('nikGroup').classList.remove('has-error');
  document.getElementById('passGroup').classList.remove('has-error');
  loginAlert.style.display = 'none';
}

function showFieldError(field, message) {
  document.getElementById(field + 'Error').textContent = message;
  document.getElementById(field + 'Group').classList.add('has-error');
}

function showAlert(message) {
  loginAlert.textContent = message;
  loginAlert.style.display = 'block';
  loginAlert.style.animation = 'none';
  loginAlert.offsetHeight; // reflow
  loginAlert.style.animation = 'fadeSlide 0.3s ease both';
}

// ── Loading State ──
function setLoading(state) {
  loginBtn.disabled = state;
  document.querySelector('.btn-login__text').style.display = state ? 'none' : 'block';
  document.querySelector('.btn-login__loader').style.display = state ? 'flex' : 'none';
}

// ── Form Submit Handler ──
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const nik = nikInput.value.trim();
  const password = passInput.value;

  let isValid = true;

  if (!nik) {
    showFieldError('nik', 'NIK tidak boleh kosong.');
    isValid = false;
  } else if (!/^\d{4,10}$/.test(nik)) {
    showFieldError('nik', 'NIK harus berupa angka (4-10 digit).');
    isValid = false;
  }

  if (!password) {
    showFieldError('pass', 'Password tidak boleh kosong.');
    isValid = false;
  } else if (password.length < 4) {
    showFieldError('pass', 'Password minimal 4 karakter.');
    isValid = false;
  }

  if (!isValid) return;

  setLoading(true);

  // Simulate network delay (replace with real auth later)
  await new Promise(r => setTimeout(r, 1200));

  const user = USERS.find(u => u.nik === nik && u.password === password);

  if (!user) {
    setLoading(false);
    showAlert('NIK atau password salah. Silakan coba lagi.');
    passInput.value = '';
    passInput.focus();
    return;
  }

  // Store session
  sessionStorage.setItem('simUser', JSON.stringify({
    nik: user.nik,
    name: user.name,
    role: user.role,
    title: user.title,
    dept: user.dept
  }));

  // Redirect
  window.location.href = user.redirect;
});

// ── Auto-fill if already logged in ──
const existingUser = sessionStorage.getItem('simUser');
if (existingUser) {
  try {
    const u = JSON.parse(existingUser);
    const found = USERS.find(x => x.nik === u.nik);
    if (found) window.location.href = found.redirect;
  } catch { sessionStorage.clear(); }
}
