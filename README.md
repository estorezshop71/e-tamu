# E-Tamu PT Greentech Indonesia — Buku Tamu Digital

Aplikasi web pengganti buku tamu konvensional untuk mencatat dan memantau kedatangan pengunjung di kantor PT Greentech Indonesia secara terstruktur dan terdigitalisasi.

> **Pernyataan Batas Keamanan & Lingkup MVP:**\
> Aplikasi ini adalah versi **Minimum Viable Product (MVP)** yang beroperasi penuh di sisi klien (*client-side*) menggunakan **Browser LocalStorage**. Tidak ada backend server, database Supabase, ataupun sinkronisasi lintas perangkat pada tahap ini. Fitur autentikasi admin adalah **simulasi demonstrasi** alur antarmuka pengguna dan bukan kontrol keamanan produksi tingkat *server-side*.

---

## 1. Fitur Utama

### Pengunjung (Publik)
* **Formulir Pendaftaran Tamu:** Input ringkas (Nama Lengkap, Instansi/Perusahaan, dan 5 pilihan baku Tujuan Kunjungan).
* **Validasi & Sanitasi:** Pembersihan spasi berlebih, pembatasan panjang karakter, dan validasi *real-time*.
* **Pencatatan Waktu Otomatis (WIB):** Timestamp akurat menggunakan zona waktu Asia/Jakarta (WIB) yang bersifat permanen (*immutable*).
* **Tiket Konfirmasi Sukses:** Nomor referensi kunjungan unik, ringkasan data pendaftaran, dan instruksi lapor ke front desk.
* **Scan QR Code:** Komponen QR Code yang dapat di-scan langsung melalui ponsel tamu, dilengkapi fitur salin tautan dan unduh gambar QR.

### Resepsionis & Petugas Front Desk (Admin)
* **Portal Login Admin Demo:** Akses terlindungi menggunakan kredensial yang dapat dikonfigurasi via file `.env`.
* **Route Guard:** Memproteksi dashboard dari akses tanpa otentikasi sesi aktif (masa berlaku sesi 8 jam).
* **4 Kartu Statistik Real-Time (WIB):** Menghitung total kunjungan, status Menunggu, Diterima, dan Selesai/Ditolak berdasarkan tanggal hari ini di WIB. Kartu juga berfungsi sebagai filter cepat tabel.
* **Indikator Pendaftaran Baru:** Notifikasi visual saat terdeteksi pengunjung baru yang mendaftar sejak resepsionis terakhir membuka dashboard.
* **Pencarian Real-Time:** Memfilter data tamu secara instan berdasarkan nama atau instansi (*case-insensitive*).
* **Modal Rincian Pengunjung:** Menampilkan detail data, status kunjungan, dan riwayat pembaruan.
* **Ubah Status Kunjungan:** Pengelolaan 4 status resmi (`Menunggu`, `Diterima`, `Selesai`, `Ditolak`).
* **Edit Data Tamu:** Memperbarui data nama, instansi, atau tujuan kunjungan tanpa mengubah timestamp pendaftaran asli.
* **Hapus dengan Alasan Wajib:** Dialog konfirmasi yang mewajibkan input alasan penghapusan (alasan kosong otomatis memblokir tombol hapus).
* **Riwayat Log Penghapusan (*Audit Log*):** Catatan seluruh data tamu yang dihapus beserta alasannya.
* **Ekspor Rekapitulasi PDF:** Mengunduh berkas laporan resmi berformat tabel profesional (A4 landscape) lengkap dengan kop dokumen PT Greentech Indonesia.

---

## 2. Tech Stack

* **Framework & Bahasa:** React 18, Vite 6, TypeScript 5 (Strict Mode)
* **Styling & UI Tokens:** Tailwind CSS v3, Lucide React (Icons), Font Inter & Plus Jakarta Sans
* **Routing:** React Router DOM v6 (dengan SPA fallback Cloudflare Pages)
* **Penyimpanan Data:** Browser LocalStorage via Abstraksi Repository (`VisitorRepository`)
* **Dokumen & QR:** jsPDF, jspdf-autotable, qrcode
* **Target Deployment:** Cloudflare Pages

---

## 3. Struktur Direktori

```text
/
├── public/
│   ├── _headers              # Hardening Security Headers (CSP, HSTS, X-Frame-Options)
│   └── _redirects            # SPA 200 rewrite fallback untuk Cloudflare Pages
├── src/
│   ├── app/
│   │   ├── guards/           # AdminAuthGuard (route protection)
│   │   ├── layout/           # PublicLayout & AdminLayout
│   │   └── router.tsx        # Konfigurasi routing react-router-dom
│   ├── components/
│   │   ├── feature/          # QRCodeCard, StatsCards, VisitorTable, Modals CRUD & Log
│   │   └── ui/               # Button, Badge, Card, Modal (accessible primitives)
│   ├── data/                 # VisitorRepository interface & localStorageVisitorRepository
│   ├── domain/               # Konstanta (Status, Purpose), Tipe TypeScript, Validator, Stats
│   ├── lib/                  # Helper waktu WIB (Asia/Jakarta), Auth demo, Modul PDF
│   ├── pages/
│   │   ├── admin/            # DashboardPage, LoginPage
│   │   └── public/           # GuestFormPage, SuccessPage
│   ├── styles/               # CSS Tokens & Tailwind entrypoint
│   ├── App.tsx
│   └── main.tsx
├── tests/                    # Test suite otomatis (Tahap 2, 3, 4, 5)
├── AGENTS.md                 # Pedoman kerja AI coding agent & batasan mutlak
├── PRD.md                    # Product Requirements Document v1.0
├── Design.md                 # Design tokens & spesifikasi UI Stitch
├── Schema.md                 # Skema entitas LocalStorage & antarmuka repository
├── Security.md               # Pedoman batasan keamanan & sanitasi data
└── changelog.md              # Log perubahan versi berstandar Keep a Changelog
```

---

## 4. Panduan Menjalankan Proyek

### Prasyarat
* [Node.js](https://nodejs.org/) v18.0.0 atau yang lebih baru (direkomendasikan LTS v20 atau v24).
* npm v9+.

### 1. Klon dan Pasang Dependensi
```bash
# Masuk ke direktori proyek
cd "Etamu GT"

# Pasang paket dependensi
npm install
```

### 2. Konfigurasi Environment (.env)
Salin contoh template `.env.example` ke `.env`:
```bash
cp .env.example .env
```
Isi konfigurasi pada file `.env`:
```env
# URL publik formulir pendaftaran (kosongkan untuk otomatis menggunakan URL domain lokal)
VITE_PUBLIC_FORM_URL=

# Nama aplikasi
VITE_APP_NAME=E-Tamu PT Greentech Indonesia

# Kredensial Demo Admin Front Desk
VITE_DEMO_ADMIN_USERNAME=admin
VITE_DEMO_ADMIN_PASSWORD=admin

# Tampilkan bantuan demo cepat di halaman login (opsional)
VITE_SHOW_DEMO_HINT=true
```

### 3. Menjalankan Server Pengembangan (Dev)
```bash
npm run dev
```
Buka browser di `http://localhost:5173`.
* Formulir Tamu: `http://localhost:5173/` atau `http://localhost:5173/daftar-tamu`
* Portal Admin: `http://localhost:5173/admin/login`

### 4. Menjalankan Pengujian Otomatis (Automated Tests)
Proyek dilengkapi 75 assertions uji otomatis mencakup seluruh kriteria penerimaan PRD §10, §11.1, dan §11.2:
```bash
npm test
```

### 5. Typecheck & Build Produksi
```bash
# Validasi tipe TypeScript
npm run lint

# Kompilasi build produksi untuk deployment
npm run build
```
Hasil build siap diunggah di direktori `dist/`.

---

## 5. Deployment ke Cloudflare Pages

Aplikasi telah dikonfigurasi untuk deployment langsung ke Cloudflare Pages:
1. Hubungkan repositori GitHub/GitLab ke **Cloudflare Pages**.
2. Pengaturan build:
   * **Framework preset:** `Vite`
   * **Build command:** `npm run build`
   * **Build output directory:** `dist`
3. Environment variables di Cloudflare Pages Dashboard:
   * Tambahkan `VITE_DEMO_ADMIN_USERNAME` dan `VITE_DEMO_ADMIN_PASSWORD`.
   * Set `VITE_SHOW_DEMO_HINT=false` untuk build publik.
4. Cloudflare Pages akan otomatis memproses:
   * `dist/_redirects` untuk penanganan Single Page Application (SPA) rewrite.
   * `dist/_headers` untuk penerapan Content Security Policy (CSP), anti-clickjacking (`X-Frame-Options: DENY`), dan perlindungan MIME sniffing.

---

## 6. Verifikasi Kriteria Penerimaan MVP (PRD §10)

| Kriteria Penerimaan PRD §10 | Status | Bukti / Catatan |
|---|---|---|
| Formulir publik dapat dibuka tanpa login | ✅ Lulus | Rute `/` dan `/daftar-tamu` dapat diakses langsung |
| QR Code mengarah ke formulir publik yang benar | ✅ Lulus | Terintegrasi via `QRCodeCard` dengan fallback URL & unduh |
| Formulir memiliki tiga input wajib sesuai spesifikasi | ✅ Lulus | `fullName`, `institution`, `visitPurpose` |
| Lima pilihan tujuan kunjungan tersedia (tepat satu dipilih) | ✅ Lulus | `MEETING`, `BUSINESS_VISIT`, `DELIVERY`, `ADMINISTRATION`, `INTERVIEW` |
| Validasi mencegah pengiriman jika field wajib kosong | ✅ Lulus | Diuji di `test_tahap_2.ts` |
| Timestamp otomatis menggunakan zona waktu Asia/Jakarta | ✅ Lulus | Modul `datetime.ts` format `Intl.DateTimeFormat` (WIB) |
| Halaman sukses menampilkan ringkasan & status Menunggu | ✅ Lulus | Halaman `/success` menampilkan tiket & badge Menunggu |
| Data tersimpan di LocalStorage & persisten setelah refresh | ✅ Lulus | Key `etamu_visitors_v1` via `localStorageVisitorRepository` |
| Login admin menerima kredensial demo dari konfigurasi | ✅ Lulus | Dibaca aman via `lib/auth.ts` dari environment |
| Halaman admin tidak dapat dibuka tanpa sesi login demo | ✅ Lulus | Diproteksi oleh `AdminAuthGuard.tsx` |
| Dashboard menampilkan seluruh statistik sesuai data | ✅ Lulus | 4 kartu statistik dihitung berbasis tanggal WIB hari ini |
| Daftar tamu terbaru menampilkan data dan status yang benar | ✅ Lulus | `VisitorTable` menampilkan status badge dan waktu WIB |
| Indikator pendaftaran baru bekerja dalam batas LocalStorage | ✅ Lulus | `NewVisitorNotification` berbasis `dashboard_last_seen` |
| Admin dapat mengubah status ke 4 status yang tersedia | ✅ Lulus | `ChangeStatusModal` (Menunggu, Diterima, Selesai, Ditolak) |
| Admin dapat mencari berdasarkan nama pengunjung & instansi | ✅ Lulus | Filter pencarian *case-insensitive* pada dashboard |
| Admin dapat melihat detail dan mengedit data pengunjung | ✅ Lulus | `VisitorDetailModal` & `EditVisitorModal` |
| Admin dapat menghapus data setelah mengisi alasan | ✅ Lulus | `DeleteVisitorModal` memblokir alasan kosong |
| Catatan penghapusan tersimpan pada log lokal | ✅ Lulus | Tersimpan di key `etamu_deletion_logs_v1` (`DeletionLog`) |
| PDF dapat dihasilkan dan memuat kolom data yang ditentukan | ✅ Lulus | `lib/pdf.ts` (kop resmi PT Greentech Indonesia) |
| UI berfungsi pada desktop, tablet, dan smartphone | ✅ Lulus | Layout responsif Tailwind CSS (grid, flex, touch target ≥44px) |
| Tidak ada integrasi Supabase atau backend pada MVP | ✅ Lulus | 100% lokal browser, mematuhi aturan gerbang GATE-2 |
| Build produksi berhasil dan siap dipublikasikan ke Cloudflare | ✅ Lulus | Build lulus dengan `dist/_redirects` & `dist/_headers` |

---

## 7. Catatan Audit Keamanan

Sesuai aturan kerja [Security.md §8 & §10](file:///c:/Users/hendro/Downloads/Etamu%20GT/Security.md):
* Hasil `npm audit`: Terdeteksi catatan ketergantungan moderat pada paket `react-router-dom@6` terkait validasi *open redirect backslash* dan fitur SSR hydration. Karena aplikasi E-Tamu dibangun murni sebagai Single Page Application (SPA) tanpa SSR hydration, hal ini tidak berdampak langsung pada operasional.
* Tidak ada kredensial, *private key*, atau PII nyata yang disimpan dalam repositori.

---

© 2026 PT Greentech Indonesia. Hak Cipta Dilindungi.
