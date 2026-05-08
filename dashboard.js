/* ============================================
   SIM INDUSTRIAL — SHARED DASHBOARD UTILITIES
   ============================================ */

// ── Auth Guard ──
function requireAuth() {
  const raw = sessionStorage.getItem('simUser');
  if (!raw) { window.location.href = '../index.html'; return null; }
  try { return JSON.parse(raw); }
  catch { sessionStorage.clear(); window.location.href = '../index.html'; return null; }
}

// ── Logout ──
function logout() {
  sessionStorage.clear();
  window.location.href = '../index.html';
}

// ── Live Clock ──
function startClock(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('id-ID', { hour12: false });
  }
  tick();
  setInterval(tick, 1000);
}

// ── Auto Timestamp ──
function setAutoTimestamp() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const yy = now.getFullYear();
  const mm = pad(now.getMonth() + 1);
  const dd = pad(now.getDate());
  const hh = pad(now.getHours());
  const min = pad(now.getMinutes());
  const ss = pad(now.getSeconds());

  const dateEl = document.getElementById('tanggal');
  const timeEl = document.getElementById('waktu');
  const tsEl = document.getElementById('timestamp');

  if (dateEl && !dateEl.value) dateEl.value = `${yy}/${mm}/${dd}`;
  if (timeEl && !timeEl.value) timeEl.value = `${hh}:${min}:${ss}`;
  if (tsEl) tsEl.textContent = `${yy}-${mm}-${dd}T${hh}:${min}:${ss}`;
}

// ── Toast Notification ──
function showToast(type, title, message, duration = 5000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
  };

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <div class="toast__icon">${icons[type]}</div>
    <div class="toast__body">
      <div class="toast__title">${title}</div>
      <div class="toast__msg">${message}</div>
    </div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast--hide');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ── Submit Overlay ──
function showOverlay(msg = 'Menyimpan data...') {
  let overlay = document.getElementById('submitOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'submitOverlay';
    overlay.className = 'submit-overlay';
    overlay.innerHTML = `
      <div class="submit-overlay__spinner"></div>
      <div class="submit-overlay__text">${msg}</div>
    `;
    document.body.appendChild(overlay);
  }
  overlay.querySelector('.submit-overlay__text').textContent = msg;
  overlay.classList.add('active');
}
function hideOverlay() {
  const overlay = document.getElementById('submitOverlay');
  if (overlay) overlay.classList.remove('active');
}

// ── Sidebar Toggle ──
function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  const hamburger = document.querySelector('.hamburger');
  if (!sidebar || !overlay || !hamburger) return;

  hamburger.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
  });
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });
}

// ── Field Validation ──
function validateField(el, rules = {}) {
  const parent = el.closest('.field');
  const errEl = parent ? parent.querySelector('.field-error') : null;
  const val = el.value.trim();
  let error = '';

  if (rules.required && !val) {
    error = rules.requiredMsg || 'Field ini wajib diisi.';
  } else if (rules.numeric && val && isNaN(Number(val))) {
    error = 'Harus berupa angka.';
  } else if (rules.min !== undefined && Number(val) < rules.min) {
    error = `Nilai minimum ${rules.min}.`;
  } else if (rules.max !== undefined && Number(val) > rules.max) {
    error = `Nilai maksimum ${rules.max}.`;
  }

  if (errEl) errEl.textContent = error;
  if (parent) parent.classList.toggle('has-error', !!error);
  return !error;
}

// ── Send to Google Apps Script ──
async function submitToGAS(url, payload) {
  const formData = new FormData();
  Object.entries(payload).forEach(([k, v]) => {
    if (v instanceof File) formData.append(k, v);
    else formData.append(k, v ?? '');
  });

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
    mode: 'no-cors'
  });
  // no-cors returns opaque, assume success if no throw
  return true;
}

// ── Populate User Info in Sidebar ──
function populateSidebarUser(user) {
  const nameEl = document.getElementById('sidebarUserName');
  const roleEl = document.getElementById('sidebarUserRole');
  const avatarEl = document.getElementById('sidebarAvatar');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = user.title;
  if (avatarEl) {
    const initials = user.name.split(' ').map(w => w[0]).slice(0, 2).join('');
    avatarEl.textContent = initials;
    avatarEl.style.background = user.role === 'IPAL'
      ? 'linear-gradient(135deg, #166534, #15803D)'
      : 'linear-gradient(135deg, #1D4ED8, #2563EB)';
  }
}
