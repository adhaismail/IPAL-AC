# SIM Industrial — Sistem Monitoring Industri Terpadu
**Formulir Web Modern untuk Monitoring IPAL & Maintenance AC**

---

## 📁 Struktur Folder Project

```
ipal-monitoring/
├── index.html              ← Halaman Login
├── css/
│   ├── login.css           ← Styling halaman login
│   └── dashboard.css       ← Styling shared dashboard & form
├── js/
│   ├── auth.js             ← Logika login & role-based redirect
│   ├── dashboard.js        ← Utility bersama (toast, sidebar, clock, dll)
│   ├── ipal.js             ← Logika form IPAL + submit ke GAS
│   └── ac.js               ← Logika form AC + submit ke GAS
├── pages/
│   ├── ipal.html           ← Halaman form Monitoring IPAL
│   └── ac.html             ← Halaman form Maintenance AC
└── gas/
    ├── ipal-script.gs      ← Google Apps Script backend IPAL
    └── ac-script.gs        ← Google Apps Script backend AC
```

---

## 🚀 PANDUAN DEPLOYMENT LENGKAP

### TAHAP 1 — Siapkan Google Spreadsheet

1. Buka [Google Sheets](https://sheets.google.com)
2. Buat **2 spreadsheet terpisah**:
   - `SIM_IPAL_Monitoring` → untuk data IPAL
   - `SIM_AC_Maintenance` → untuk data AC
3. Catat **ID spreadsheet** dari URL masing-masing:
   - URL: `https://docs.google.com/spreadsheets/d/**ID_INI**/edit`
   - Contoh: `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms`

---

### TAHAP 2 — Deploy Google Apps Script (IPAL)

1. Buka spreadsheet IPAL yang sudah dibuat
2. Klik menu **Extensions → Apps Script**
3. **Hapus** semua kode default yang ada
4. **Salin seluruh isi** file `gas/ipal-script.gs`
5. Tempel ke editor Apps Script
6. Ganti baris berikut dengan ID spreadsheet Anda:
   ```javascript
   const SPREADSHEET_ID_IPAL = 'GANTI_DENGAN_ID_SPREADSHEET_ANDA';
   ```
7. Klik **Save** (Ctrl+S)
8. Di panel kiri, pilih function `setupSpreadsheet` → klik **Run**
   - Izinkan akses jika diminta
9. Klik **Deploy → New Deployment**
10. Pilih **Web App**
11. Isi konfigurasi:
    - Description: `SIM IPAL v1`
    - Execute as: `Me`
    - Who has access: **Anyone**
12. Klik **Deploy** → **Authorize Access**
13. **Salin URL Web App** yang muncul, contoh:
    ```
    https://script.google.com/macros/s/AKfycbxXXXXXXXXXX/exec
    ```

---

### TAHAP 3 — Deploy Google Apps Script (AC)

Ulangi langkah TAHAP 2 untuk spreadsheet AC menggunakan file `gas/ac-script.gs`.

---

### TAHAP 4 — Hubungkan Frontend dengan Apps Script

1. Buka file `js/ipal.js`
2. Ganti baris berikut:
   ```javascript
   const GAS_IPAL_URL = 'https://script.google.com/macros/s/YOUR_IPAL_SCRIPT_ID/exec';
   ```
   Dengan URL dari deployment IPAL Anda.

3. Buka file `js/ac.js`
4. Ganti baris berikut:
   ```javascript
   const GAS_AC_URL = 'https://script.google.com/macros/s/YOUR_AC_SCRIPT_ID/exec';
   ```
   Dengan URL dari deployment AC Anda.

---

### TAHAP 5 — Hosting Gratis

#### Opsi A: GitHub Pages (Direkomendasikan)

1. Buat akun [GitHub](https://github.com) jika belum punya
2. Buat repository baru, contoh: `sim-industrial`
3. Upload semua file project ke repository
4. Buka **Settings → Pages**
5. Source: **Deploy from a branch** → Branch: `main` → Folder: `/(root)`
6. Klik **Save**
7. Website Anda akan tersedia di:
   ```
   https://username-anda.github.io/sim-industrial/
   ```

#### Opsi B: Netlify (Drag & Drop)

1. Buka [netlify.com](https://netlify.com) → Sign up gratis
2. Di dashboard, drag folder `ipal-monitoring/` ke area deploy
3. Netlify otomatis deploy dan memberi URL
4. Anda bisa set custom domain juga

#### Opsi C: Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Di terminal, masuk ke folder project: `cd ipal-monitoring`
3. Jalankan: `vercel`
4. Ikuti instruksi → URL otomatis diberikan

---

## 👥 Akun Demo (Hardcoded)

| NIK  | Password | Role         | Akses               |
|------|----------|--------------|---------------------|
| 1001 | ipal123  | Teknisi IPAL | Monitoring IPAL     |
| 1002 | ipal456  | Teknisi IPAL | Monitoring IPAL     |
| 2001 | ac123    | Teknisi AC   | Maintenance AC      |
| 2002 | ac456    | Teknisi AC   | Maintenance AC      |

> **Untuk produksi:** Ganti sistem auth dengan Google Sheets + Apps Script atau Firebase Auth.

---

## 📊 Menghubungkan Spreadsheet ke Dashboard

### Opsi A: Looker Studio (Google — Gratis)

1. Buka [lookerstudio.google.com](https://lookerstudio.google.com)
2. Klik **Create → Report**
3. Pilih **Google Sheets** sebagai data source
4. Pilih spreadsheet IPAL atau AC Anda
5. Buat chart, grafik tren, dan KPI cards
6. Share dashboard ke stakeholder

### Opsi B: Grafana (Self-hosted / Cloud)

1. Gunakan plugin **Google Sheets** untuk Grafana
2. Hubungkan ke spreadsheet via Sheets API
3. Buat dashboard monitoring real-time

### Opsi C: Power BI (Microsoft)

1. Di Power BI Desktop: **Get Data → Google Sheets**
2. Masukkan URL spreadsheet (publish to web dulu)
3. Buat visualisasi dan publish ke Power BI Service

---

## ⚙️ Kustomisasi

### Menambah User

Edit file `js/auth.js`, tambahkan entry ke array `USERS`:
```javascript
{
  nik: '3001', password: 'pass123',
  name: 'Nama Karyawan', role: 'IPAL', // atau 'AC'
  title: 'Jabatan',
  dept: 'Departemen',
  redirect: 'pages/ipal.html'
}
```

### Mengubah Warna Theme

Edit file `css/dashboard.css`, bagian `:root`:
```css
:root {
  --accent-blue: #0EA5E9;   /* warna aksen utama */
  --accent-ipal: #22C55E;   /* warna IPAL (hijau) */
  --accent-ac: #3B82F6;     /* warna AC (biru) */
}
```

### Menambah Field Form

1. Tambahkan field HTML di `pages/ipal.html` atau `pages/ac.html`
2. Tambahkan nama field ke array `REQUIRED_FIELDS` di file JS yang sesuai
3. Tambahkan key ke array `row` di file `.gs` yang sesuai
4. Tambahkan header ke `IPAL_HEADERS` / `AC_HEADERS`

---

## 🔒 Catatan Keamanan

- Sistem ini menggunakan **session storage** (bersih saat tab ditutup)
- Untuk produksi, gunakan backend autentikasi yang proper (Firebase Auth, Supabase, dll.)
- Apps Script URL bersifat publik — tambahkan token verifikasi jika diperlukan
- Jangan commit API keys atau credentials ke repository publik

---

## 📱 Fitur yang Sudah Tersedia

- ✅ Login page modern dengan role-based redirect
- ✅ Sidebar navigation dengan info user
- ✅ Live clock dan auto-timestamp
- ✅ Form Monitoring IPAL lengkap
- ✅ Form Maintenance AC lengkap dengan file upload
- ✅ Form validation real-time
- ✅ Submit loading overlay
- ✅ Toast notification sukses/gagal
- ✅ Demo mode (log ke konsol jika GAS belum terhubung)
- ✅ Responsive mobile/tablet/desktop
- ✅ Dark mode industrial UI

---

*SIM Industrial v1.0 — © 2025*
