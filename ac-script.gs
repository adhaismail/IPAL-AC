// ============================================================
// GOOGLE APPS SCRIPT — MAINTENANCE AC
// File: Code.gs
// Deploy sebagai: Web App (Anyone can access)
// ============================================================

// ── Konfigurasi ──
const SPREADSHEET_ID_AC = 'GANTI_DENGAN_ID_SPREADSHEET_AC_ANDA';
const SHEET_NAME_AC = 'Maintenance AC';

// ── Header kolom ──
const AC_HEADERS = [
  'Timestamp Sistem',
  'NIK Teknisi',
  'Tanggal Pelaporan',
  'Waktu Pelaporan',
  'Teknisi',
  'Unit AC',
  'Jenis Gangguan',
  'Waktu Mulai Kerusakan',
  'Deskripsi Kerusakan',
  'Foto Sebelum (Filename)',
  'Tindakan Perbaikan',
  'Foto Sesudah (Filename)',
  'Gangguan Berulang (15 mnt)'
];

// ── Handler GET ──
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'AC Maintenance API aktif' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ── Handler POST ──
function doPost(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID_AC);
    let sheet = ss.getSheetByName(SHEET_NAME_AC);

    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME_AC);
      initACHeader(sheet);
    }
    if (sheet.getLastRow() === 0) {
      initACHeader(sheet);
    }

    const params = e.parameter;

    // Handle file upload jika ada
    // Untuk file upload ke Drive, uncomment blok berikut:
    // const folderId = 'FOLDER_ID_GOOGLE_DRIVE_ANDA';
    // const folder = DriveApp.getFolderById(folderId);
    // if (e.parameters.foto_sebelum) {
    //   const blob = e.parameters.foto_sebelum[0];
    //   folder.createFile(blob);
    // }

    const row = [
      params.timestamp_sistem || new Date().toISOString(),
      params.nik || '',
      params.tanggal || '',
      params.waktu || '',
      params.teknisi || '',
      params.unit_ac || '',
      params.jenis_gangguan || '',
      params.waktu_mulai_kerusakan || '',
      params.deskripsi_kerusakan || '',
      params.foto_sebelum_filename || '',
      params.tindakan_perbaikan || '',
      params.foto_sesudah_filename || '',
      params.gangguan_berulang || ''
    ];

    sheet.appendRow(row);

    const lastRow = sheet.getLastRow();
    formatACRow(sheet, lastRow, params.gangguan_berulang);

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

// ── Inisialisasi Header ──
function initACHeader(sheet) {
  sheet.appendRow(AC_HEADERS);

  const headerRange = sheet.getRange(1, 1, 1, AC_HEADERS.length);
  headerRange.setBackground('#1e3a5f');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(10);
  headerRange.setHorizontalAlignment('center');

  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, AC_HEADERS.length);
}

// ── Format baris ──
function formatACRow(sheet, rowIndex, gangguanBerulang) {
  const range = sheet.getRange(rowIndex, 1, 1, AC_HEADERS.length);
  const bg = rowIndex % 2 === 0 ? '#f8fafb' : '#ffffff';
  range.setBackground(bg);
  range.setFontSize(10);
  range.setBorder(false, false, true, false, false, false, '#e2e8f0', SpreadsheetApp.BorderStyle.SOLID);

  // Warnai kolom "Gangguan Berulang" merah jika "Ya"
  if (gangguanBerulang === 'Ya') {
    sheet.getRange(rowIndex, AC_HEADERS.length).setBackground('#fee2e2').setFontColor('#dc2626');
  }
}

// ── Setup Awal ──
function setupSpreadsheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID_AC);
  let sheet = ss.getSheetByName(SHEET_NAME_AC);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME_AC);
  initACHeader(sheet);
  Logger.log('Setup AC selesai!');
}
