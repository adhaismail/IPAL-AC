/* ============================================
   SIM INDUSTRIAL — IPAL FORM LOGIC
   ============================================ */

// ── Google Apps Script URL (ganti dengan URL Anda setelah deploy) ──
const GAS_IPAL_URL = 'https://script.google.com/macros/s/YOUR_IPAL_SCRIPT_ID/exec';

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  const user = requireAuth();
  if (!user) return;
  if (user.role !== 'IPAL') {
    alert('Akses ditolak. Halaman ini hanya untuk Teknisi IPAL.');
    sessionStorage.clear();
    window.location.href = '../index.html';
    return;
  }

  populateSidebarUser(user);
  document.getElementById('teknisi').value = `${user.name} (${user.nik})`;
  setAutoTimestamp();
  startClock('liveClock');
  initSidebar();
});

// ── Required Fields ──
const REQUIRED_FIELDS = [
  'tanggal', 'waktu',
  'inlet_flowmeter', 'inlet_debit',
  'outlet_flowmeter', 'outlet_debit',
  'ras_flowmeter', 'ras_debit',
  'recycle_flowmeter', 'recycle_debit',
  'ekualisasi2_ph', 'ekualisasi2_suhu',
  'anaerob_ph', 'anaerob_suhu',
  'aerasi1_ph', 'aerasi1_svi30',
  'aerasi2_ph', 'aerasi2_svi30',
  'aerasi4_ph', 'aerasi4_svi30',
  'outlet_ph', 'outlet_suhu'
];

// ── Validate Form ──
function validateForm() {
  const form = document.getElementById('ipalForm');
  let valid = true;

  REQUIRED_FIELDS.forEach(name => {
    const el = form.querySelector(`[name="${name}"]`);
    if (!el) return;
    const val = el.value.trim();
    const field = el.closest('.field');
    const errEl = field ? field.querySelector('.field-error') : null;
    let err = '';

    if (!val) {
      err = 'Wajib diisi.';
      valid = false;
    } else if (name.includes('ph') && (isNaN(val) || Number(val) < 0 || Number(val) > 14)) {
      err = 'pH harus 0–14.';
      valid = false;
    } else if (!isNaN(Number(val)) && Number(val) < 0) {
      err = 'Nilai tidak boleh negatif.';
      valid = false;
    }

    if (errEl) errEl.textContent = err;
    if (field) field.classList.toggle('has-error', !!err);
  });

  return valid;
}

// ── Collect Form Data ──
function collectData() {
  const form = document.getElementById('ipalForm');
  const user = JSON.parse(sessionStorage.getItem('simUser'));
  const ts = document.getElementById('timestamp').textContent;

  const data = { timestamp_sistem: ts, nik: user.nik };
  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(el => {
    if (el.name) data[el.name] = el.value;
  });
  return data;
}

// ── Handle Submit ──
async function handleSubmit() {
  if (!validateForm()) {
    showToast('error', 'Validasi Gagal', 'Lengkapi semua field yang wajib diisi sebelum mengirim.');
    // Scroll to first error
    const firstError = document.querySelector('.field.has-error');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  showOverlay('Mengirim data monitoring IPAL...');

  const payload = collectData();

  // Check if GAS URL is configured
  const isConfigured = !GAS_IPAL_URL.includes('YOUR_IPAL_SCRIPT_ID');

  try {
    if (isConfigured) {
      await submitToGAS(GAS_IPAL_URL, payload);
    } else {
      // Demo mode: simulate delay
      await new Promise(r => setTimeout(r, 1800));
      console.log('DEMO MODE — Data yang akan dikirim:', payload);
    }

    hideOverlay();
    showToast('success', 'Data Berhasil Dikirim!',
      isConfigured
        ? 'Data monitoring IPAL telah tersimpan ke Google Spreadsheet.'
        : 'Demo mode: Data dicatat di konsol. Hubungkan Google Apps Script untuk menyimpan ke Spreadsheet.'
    );
    resetForm();

  } catch (err) {
    hideOverlay();
    console.error(err);
    showToast('error', 'Gagal Mengirim', 'Terjadi kesalahan koneksi. Periksa jaringan atau URL Apps Script.');
  }
}

// ── Reset Form ──
function resetForm() {
  document.getElementById('ipalForm').reset();
  // Clear all errors
  document.querySelectorAll('.field.has-error').forEach(f => f.classList.remove('has-error'));
  document.querySelectorAll('.field-error').forEach(e => e.textContent = '');
  // Re-fill auto fields
  const user = JSON.parse(sessionStorage.getItem('simUser') || '{}');
  if (user.name) document.getElementById('teknisi').value = `${user.name} (${user.nik})`;
  setAutoTimestamp();
}
