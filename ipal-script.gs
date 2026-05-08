// ============================================================
// GOOGLE APPS SCRIPT — IPAL MONITORING
// File: Code.gs
// Deploy sebagai: Web App (Anyone can access)
// ============================================================

// ── Konfigurasi ──
const SPREADSHEET_ID_IPAL = 'GANTI_DENGAN_ID_SPREADSHEET_ANDA';
const SHEET_NAME_IPAL = 'Monitoring IPAL';

// ── Header kolom spreadsheet ──
const IPAL_HEADERS = [
  'Timestamp Sistem',
  'NIK Teknisi',
  'Tanggal Monitoring',
  'Waktu Monitoring',
  'Teknisi',
  // Inlet
  'Flowmeter Inlet',
  'Debit Inlet (m³)',
  // Outlet
  'Flowmeter Outlet',
  'Debit Outlet (m³)',
  // RAS
  'Flowmeter RAS',
  'Debit RAS (m³)',
  // Recycle
  'Flowmeter Recycle',
  'Debit Recycle (m³)',
  // Ekualisasi 2
  'pH Ekualisasi 2',
  'Suhu Ekualisasi 2 (°C)',
  // Anaerob
  'pH Anaerob',
  'Suhu Anaerob (°C)',
  // Aerasi
  'pH Aerasi 1',
  'SVI30 Aerasi 1',
  'pH Aerasi 2',
  'SVI30 Aerasi 2',
  'pH Aerasi 4',
  'SVI30 Aerasi 4',
  // Outlet
  'pH Outlet',
  'Suhu Outlet (°C)'
];

// ── Handler GET (untuk tes koneksi) ──
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'IPAL API aktif' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Handler POST ──
function doPost(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID_IPAL);
    let sheet = ss.getSheetByName(SHEET_NAME_IPAL);

    // Buat sheet jika belum ada
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME_IPAL);
      initSheetHeader(sheet);
    }

    // Pastikan header ada
    if (sheet.getLastRow() === 0) {
      initSheetHeader(sheet);
    }

    const params = e.parameter;

    const row = [
      params.timestamp_sistem || new Date().toISOString(),
      params.nik || '',
      params.tanggal || '',
      params.waktu || '',
      params.teknisi || '',
      params.inlet_flowmeter || '',
      params.inlet_debit || '',
      params.outlet_flowmeter || '',
      params.outlet_debit || '',
      params.ras_flowmeter || '',
      params.ras_debit || '',
      params.recycle_flowmeter || '',
      params.recycle_debit || '',
      params.ekualisasi2_ph || '',
      params.ekualisasi2_suhu || '',
      params.anaerob_ph || '',
      params.anaerob_suhu || '',
      params.aerasi1_ph || '',
      params.aerasi1_svi30 || '',
      params.aerasi2_ph || '',
      params.aerasi2_svi30 || '',
      params.aerasi4_ph || '',
      params.aerasi4_svi30 || '',
      params.outlet_ph || '',
      params.outlet_suhu || ''
    ];

    sheet.appendRow(row);

    // Format kolom angka
    const lastRow = sheet.getLastRow();
    formatRow(sheet, lastRow);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', row: lastRow }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error(error);
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ── Inisialisasi Header Sheet ──
function initSheetHeader(sheet) {
  sheet.appendRow(IPAL_HEADERS);

  // Style header
  const headerRange = sheet.getRange(1, 1, 1, IPAL_HEADERS.length);
  headerRange.setBackground('#1a3a5c');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment('center');

  // Freeze header
  sheet.setFrozenRows(1);

  // Auto-resize columns
  sheet.autoResizeColumns(1, IPAL_HEADERS.length);
}

// ── Format baris data ──
function formatRow(sheet, rowIndex) {
  const range = sheet.getRange(rowIndex, 1, 1, IPAL_HEADERS.length);
  // Alternating row color
  const bg = rowIndex % 2 === 0 ? '#f8fafb' : '#ffffff';
  range.setBackground(bg);
  range.setFontSize(10);
  range.setBorder(false, false, true, false, false, false, '#e2e8f0', SpreadsheetApp.BorderStyle.SOLID);
}

// ── Setup awal (jalankan satu kali manual) ──
function setupSpreadsheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID_IPAL);
  let sheet = ss.getSheetByName(SHEET_NAME_IPAL);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME_IPAL);
  initSheetHeader(sheet);
  Logger.log('Setup selesai!');
}
