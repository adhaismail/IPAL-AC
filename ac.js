/* ============================================
   SIM INDUSTRIAL — AC MAINTENANCE FORM LOGIC
   ============================================ */

// ── Google Apps Script URL (ganti dengan URL Anda setelah deploy) ──
const GAS_AC_URL = 'https://script.google.com/macros/s/YOUR_AC_SCRIPT_ID/exec';

// ── Jenis Gangguan ──
const JENIS_GANGGUAN = [
  { value: 'AC Tidak Dingin', icon: '🌡️' },
  { value: 'AC Bocor', icon: '💧' },
  { value: 'AC Mati Total', icon: '⚡' },
  { value: 'AC Berisik', icon: '🔊' },
  { value: 'Remote Tidak Berfungsi', icon: '📱' },
  { value: 'AC Mengeluarkan Bau', icon: '💨' },
  { value: 'Indikator Berkedip', icon: '🔴' },
  { value: 'Listrik Trip', icon: '⚠️' }
];

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth();
  if (!user) return;
  if (user.role !== 'AC') {
    alert('Akses ditolak. Halaman ini hanya untuk Teknisi AC.');
    sessionStorage.clear();
    window.location.href = '../index.html';
    return;
  }

  populateSidebarUser(user);
  document.getElementById('teknisi').value = `${user.name} (${user.nik})`;
  setAutoTimestamp();
  startClock('liveClock');
  initSidebar();
  populateACSelect();
  populateGangguanGrid();
});

// ── Populate AC Dropdown (AC 1–126) ──
function populateACSelect() {
  const sel = document.getElementById('unitAC');
  for (let i = 1; i <= 126; i++) {
    const opt = document.createElement('option');
    opt.value = `AC ${i}`;
    opt.textContent = `AC ${i}`;
    sel.appendChild(opt);
  }
}

// ── Populate Gangguan Radio Grid ──
function populateGangguanGrid() {
  const grid = document.getElementById('gangguanGrid');
  JENIS_GANGGUAN.forEach(g => {
    const label = document.createElement('label');
    label.className = 'gangguan-option';
    label.innerHTML = `
      <input type="radio" name="jenis_gangguan" value="${g.value}" />
      <span style="font-size:16px;line-height:1">${g.icon}</span>
      <span>${g.value}</span>
    `;
    grid.appendChild(label);
  });
}

// ── File Upload Handler ──
function handleFile(input, uploadId, previewId) {
  const file = input.files[0];
  const uploadEl = document.getElementById(uploadId);
  const previewEl = document.getElementById(previewId);
  if (!file) return;
  const maxSize = 10 * 1024 * 1024; // 10 MB
  if (file.size > maxSize) {
    showToast('error', 'File Terlalu Besar', 'Ukuran file maksimal 10 MB.');
    input.value = '';
    return;
  }
  uploadEl.classList.add('has-file');
  previewEl.style.display = 'flex';
  previewEl.querySelector('span').textContent = `${file.name} (${(file.size / 1024).toFixed(0)} KB)`;
}

// ── Validate Form ──
function validateForm() {
  const form = document.getElementById('acForm');
  let valid = true;

  // Standard required fields
  const requiredFields = [
    { name: 'tanggal' },
    { name: 'waktu' },
    { name: 'unit_ac', msg: 'Pilih unit AC.' },
    { name: 'waktu_mulai_kerusakan' },
    { name: 'deskripsi_kerusakan' },
    { name: 'tindakan_perbaikan', msg: 'Pilih tindakan perbaikan.' }
  ];

  requiredFields.forEach(({ name, msg }) => {
    const el = form.querySelector(`[name="${name}"]`);
    if (!el) return;
    const val = el.value.trim();
    const field = el.closest('.field');
    const errEl = field ? field.querySelector('.field-error') : null;
    if (!val) {
      if (errEl) errEl.textContent = msg || 'Wajib diisi.';
      if (field) field.classList.add('has-error');
      valid = false;
    } else {
      if (errEl) errEl.textContent = '';
      if (field) field.classList.remove('has-error');
    }
  });

  // Jenis gangguan
  const gangguanChecked = form.querySelector('[name="jenis_gangguan"]:checked');
  const gangguanErr = document.getElementById('gangguanError');
  if (!gangguanChecked) {
    if (gangguanErr) gangguanErr.textContent = 'Pilih jenis gangguan.';
    valid = false;
  } else {
    if (gangguanErr) gangguanErr.textContent = '';
  }

  // Gangguan berulang
  const berulangChecked = form.querySelector('[name="gangguan_berulang"]:checked');
  const berulangErr = document.getElementById('berulangError');
  if (!berulangChecked) {
    if (berulangErr) berulangErr.textContent = 'Wajib dipilih.';
    valid = false;
  } else {
    if (berulangErr) berulangErr.textContent = '';
  }

  return valid;
}

// ── Collect Data ──
function collectData() {
  const form = document.getElementById('acForm');
  const user = JSON.parse(sessionStorage.getItem('simUser'));
  const ts = document.getElementById('timestamp').textContent;

  const data = { timestamp_sistem: ts, nik: user.nik };

  // All text/select inputs
  form.querySelectorAll('input:not([type=radio]):not([type=file]), select, textarea').forEach(el => {
    if (el.name) data[el.name] = el.value;
  });

  // Radio buttons
  const radioChecked = form.querySelectorAll('input[type=radio]:checked');
  radioChecked.forEach(r => { data[r.name] = r.value; });

  // Files — store filename only (for GAS; actual file via FormData)
  form.querySelectorAll('input[type=file]').forEach(f => {
    if (f.files[0]) data[f.name + '_filename'] = f.files[0].name;
  });

  return data;
}

// ── Handle Submit ──
async function handleSubmit() {
  if (!validateForm()) {
    showToast('error', 'Validasi Gagal', 'Lengkapi semua field yang wajib diisi.');
    const firstError = document.querySelector('.field.has-error');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  showOverlay('Mengirim laporan maintenance AC...');

  const payload = collectData();
  const isConfigured = !GAS_AC_URL.includes('YOUR_AC_SCRIPT_ID');

  try {
    if (isConfigured) {
      // Build FormData including files
      const form = document.getElementById('acForm');
      const formData = new FormData();
      Object.entries(payload).forEach(([k, v]) => formData.append(k, v ?? ''));
      form.querySelectorAll('input[type=file]').forEach(f => {
        if (f.files[0]) formData.append(f.name, f.files[0]);
      });

      await fetch(GAS_AC_URL, { method: 'POST', body: formData, mode: 'no-cors' });
    } else {
      await new Promise(r => setTimeout(r, 2000));
      console.log('DEMO MODE — Data Maintenance AC:', payload);
    }

    hideOverlay();
    showToast('success', 'Laporan Berhasil Dikirim!',
      isConfigured
        ? 'Data maintenance AC telah tersimpan ke Google Spreadsheet.'
        : 'Demo mode: Data dicatat di konsol. Hubungkan Google Apps Script untuk menyimpan ke Spreadsheet.'
    );
    resetForm();

  } catch (err) {
    hideOverlay();
    console.error(err);
    showToast('error', 'Gagal Mengirim', 'Terjadi kesalahan. Periksa koneksi atau URL Apps Script.');
  }
}

// ── Reset Form ──
function resetForm() {
  document.getElementById('acForm').reset();
  document.querySelectorAll('.field.has-error').forEach(f => f.classList.remove('has-error'));
  document.querySelectorAll('.field-error').forEach(e => e.textContent = '');
  document.querySelectorAll('.file-upload').forEach(el => el.classList.remove('has-file'));
  document.querySelectorAll('.file-preview').forEach(el => el.style.display = 'none');
  const user = JSON.parse(sessionStorage.getItem('simUser') || '{}');
  if (user.name) document.getElementById('teknisi').value = `${user.name} (${user.nik})`;
  setAutoTimestamp();
}
