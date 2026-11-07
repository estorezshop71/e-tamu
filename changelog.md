# Changelog — E-Tamu PT Greentech Indonesia

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/) dan [Semantic Versioning](https://semver.org/lang/id/).
Zona waktu tanggal: Asia/Jakarta (WIB).

## Aturan Pengisian (untuk manusia dan AI agent)

1. Setiap perubahan bermakna (kode, dokumen, konfigurasi, keputusan) **wajib** dicatat di `[Belum Dirilis]` pada sesi yang sama.
2. Kategori: `Ditambahkan`, `Diubah`, `Diperbaiki`, `Dihapus`, `Keamanan`, `Keputusan`, `Catatan`.
3. Tulis ringkas, satu baris per perubahan, awali dengan cakupan (mis. `[Formulir]`, `[Dashboard]`, `[Schema]`).
4. Rujuk ID PRD (FR-xx, NFR-xx) atau ID keputusan (D-xx) bila relevan.
5. Perubahan yang menyimpang dari PRD/Stitch **harus** memuat alasan dan siapa yang menyetujui.
6. Jangan mencatat rahasia, kredensial, atau data pribadi.
7. Gate (`GATE-1`, `GATE-2`) hanya dicatat sebagai disetujui jika pemilik menulisnya secara eksplisit; catat tanggal dan kutipan singkatnya.
8. Saat rilis, pindahkan isi `[Belum Dirilis]` ke versi bertanggal.

## Status Gerbang

| Gate | Arti | Status | Tanggal | Penyetuju |
|---|---|---|---|---|
| GATE-1 | Mulai Tahap 1 (kode aplikasi) | **Disetujui** | 2026-11-06 | Pemilik proyek ("Gate 1 disetujui") |
| GATE-2 | Mulai Supabase (Tahap 6) | **Disetujui** | 2026-11-07 | Pemilik proyek ("GATE-2 DISETUJUI: mulai Supabase") |

---

## [Belum Dirilis]

### Ditambahkan
- [Tahap 6] Pemasangan dependensi resmi `@supabase/supabase-js`.
- [Tahap 6] Konfigurasi environment Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_STORAGE_PROVIDER`) pada `.env` dan `.env.example`.
- [Tahap 6] Modul client Supabase type-safe (`src/lib/supabase.ts`) dengan inisialisasi singleton.
- [Tahap 6] Pembaruan antarmuka `VisitorRepository.ts` dengan penambahan metode manajemen timestamp dashboard dan hook langganan perubahan (*realtime subscription*).
- [Tahap 6] Implementasi `SupabaseVisitorRepository` (`src/data/supabaseVisitorRepository.ts`) dengan pemetaan `snake_case` database, dukungan RPC `delete_visitor`, dan koneksi WebSocket Supabase Realtime channel.
- [Tahap 6] Repositori terpusat (`src/data/index.ts`) dengan fitur pemilihan provider penyimpanan dinamis (`supabase` vs `local`).
- [Tahap 6] Modul repositori admin `SupabaseAdminRepository` (`src/data/adminRepository.ts`) untuk query, penambahan akun, toggle status, dan penghapusan petugas front desk.
- [Tahap 6] Sistem Autentikasi Pengguna Petugas Front Desk berbasis Supabase (`admin_users`) dengan enkripsi password standar industri bcrypt (`pgcrypto`).
- [Tahap 6] Komponen Modal Manajemen Petugas (`src/components/feature/ManagePetugasModal.tsx`) di Dashboard Admin dengan fitur daftar petugas, form tambah petugas baru, toggle aktif/nonaktif, dan hapus akun.
- [Tahap 6] Tampilan identitas petugas di header `AdminLayout.tsx` mencakup avatar inisial, nama lengkap, dan jabatan petugas aktif, serta tombol aksi cepat "Kelola Petugas".
- [Tahap 6] Indikator status badge `Cloud Realtime (Supabase)` pada judul Dashboard Tamu.
- [Tahap 6] Skrip DDL database PostgreSQL lengkap dan terverifikasi pada `supabase_schema.sql` (tabel `visitors`, `deletion_logs`, `admin_users`, trigger `updated_at`, RPC `delete_visitor`, RPC `authenticate_admin`, RPC `create_admin_user`, RLS policies, dan publikasi realtime).

### Diubah
- [Tahap 6] Modul autentikasi `src/lib/auth.ts`: Fungsi `loginAdmin` ditingkatkan menjadi *asynchronous* yang memanggil RPC `authenticate_admin` ke Supabase, menyimpan profil lengkap sesi petugas (username, fullName, role), serta tetap mendukung fallback offline untuk lingkungan pengujian unit.
- [Tahap 6] Halaman login `src/pages/admin/LoginPage.tsx`: Form login kini memanggil fungsi autentikasi Supabase secara asinkron dengan status tombol *loading*.
- [Tahap 6] Catatan keamanan dan teks footer pada `AdminLayout.tsx` dan `DashboardPage.tsx` diubah dinamis: menampilkan *"Cloud Database Supabase (Realtime Synchronized)"* saat mode Supabase aktif.
- [Tahap 6] Tipe data domain `src/domain/types.ts`: Menambahkan antarmuka `AdminUser` dan memperkaya `AdminSession` dengan properti `fullName` dan `role`.
- [Tahap 6] Suite pengujian `tests/test_tahap_3.ts`: Diperbarui agar mendukung panggilan `await loginAdmin(...)` dalam fungsi async runner.

### Dihapus
- [Tahap 6] Kotak bantuan akun demo pengujian cepat ("Akun Demo Pengujian Cepat") dan tombol "Gunakan Akun Ini Otomatis" pada `src/pages/admin/LoginPage.tsx` dihapus total sesuai permintaan pengguna.
- [Tahap 6] Catatan peringatan "Batas Keamanan Versi Demo MVP" pada halaman login dihapus dan digantikan dengan keterangan "Akses Terotentikasi Supabase".

### Diperbaiki
- [Tahap 6] Penambahan nilai fallback default koneksi Supabase pada `src/lib/supabase.ts`, `src/data/index.ts`, dan `src/lib/auth.ts` agar aplikasi di Cloudflare Pages tetap terhubung secara otomatis ke database cloud meskipun environment variables belum dimasukkan manual di dashboard Cloudflare.
- [Tahap 6] Celah privasi PII pada `src/pages/public/SuccessPage.tsx` diperbaiki dengan menghapus fallback pengambilan data tamu lain saat URL sukses diakses langsung tanpa sesi pendaftaran baru.
- [Tahap 6] Akses langsung `localStorage` pada `src/pages/admin/DashboardPage.tsx` diperbaiki agar seluruh akses data melalui abstraksi repositori terpusat.
- [Tahap 6] Penanganan error PGRST205 (*schema cache not found*) dengan penyediaan file DDL migrasi SQL mandiri `supabase_schema.sql`.

### Keamanan
- [Tahap 6] Penyesuaian kebijakan Content Security Policy (CSP) pada `public/_headers` untuk mengizinkan koneksi aman ke Supabase API (`https://*.supabase.co`) dan Supabase Realtime WebSocket (`wss://*.supabase.co`).
- [Tahap 6] Enkripsi kata sandi menggunakan ekstensi PostgreSQL `pgcrypto` dengan algoritma **bcrypt** (salt 10 putaran); hash kata sandi tidak pernah dikirim ke browser klien.
- [Tahap 6] Akses data dibatasi oleh Row Level Security (RLS) di tabel `visitors`, `deletion_logs`, dan `admin_users`.
- [Tahap 6] Transaksi penghapusan tamu atomik (`delete_visitor`) memastikan audit log tercatat sebelum baris tamu dihapus dari tabel utama.

---

## [1.0.0-mvp] — 2026-11-06

Rilis final implementasi **Minimum Viable Product (MVP)** E-Tamu PT Greentech Indonesia (Tahap 1 s.d. Tahap 5).

### Ditambahkan
- [Tahap 5] Modul ekspor PDF rekapitulasi data tamu aktif (`src/lib/pdf.ts`) menggunakan `jspdf` dan `jspdf-autotable` dengan kop resmi PT Greentech Indonesia, format tanggal WIB, dan nomor halaman otomatis.
- [Tahap 5] Integrasi tombol interaktif "Ekspor PDF" pada Dashboard Admin dengan status *loading*.
- [Tahap 5] Suite pengujian ketahanan LocalStorage (`tests/test_tahap_5.ts`) mencakup penanganan data JSON korup, data non-array, filtering item rusak parsial, dan simulasi penanganan batas memori browser (*QuotaExceededError*).
- [Tahap 5] Dokumentasi proyek lengkap pada `README.md` mencakup sasaran bisnis, panduan instalasi, konfigurasi `.env`, batasan keamanan versi demo MVP, dan panduan deployment ke Cloudflare Pages.
- [Tahap 5] Verifikasi seluruh 22 butir Kriteria Penerimaan MVP pada PRD §10 dengan status 100% Lulus.
- [Tahap 4] Komponen modal dialog dapat diakses (`src/components/ui/Modal.tsx`) dengan backdrop blur, escape listener, dan animasi transisi.
- [Tahap 4] Pencarian data pengunjung (`src/pages/admin/DashboardPage.tsx`) berdasarkan nama atau instansi secara real-time, case-insensitive, dengan counter dan tombol reset.
- [Tahap 4] Modal detail pengunjung (`src/components/feature/VisitorDetailModal.tsx`) menampilkan ID, rincian identitas, tujuan, waktu WIB, dan aksi cepat.
- [Tahap 4] Modal ubah status kunjungan (`src/components/feature/ChangeStatusModal.tsx`) untuk 4 status (`WAITING`, `ACCEPTED`, `COMPLETED`, `REJECTED`) dengan deskripsi alur operasional.
- [Tahap 4] Modal edit data tamu (`src/components/feature/EditVisitorModal.tsx`) dengan validasi input ketat dan jaminan keaslian `registeredAt`.
- [Tahap 4] Modal konfirmasi hapus data dengan alasan wajib (`src/components/feature/DeleteVisitorModal.tsx`), memblokir penghapusan tanpa alasan sesuai aturan PRD §5.8 & AGENTS.md §3 Rule 7.
- [Tahap 4] Modal audit log penghapusan (`src/components/feature/DeletionLogsModal.tsx`) untuk melihat riwayat data tamu yang dihapus beserta alasannya.
- [Tahap 4] Suite pengujian PRD §11.2 CRUD (`tests/test_tahap_4.ts`) dengan 20 assertion (pencarian, update status, immutability edit, validasi hapus beralasan). Seluruh uji lulus 100%.
- [Tahap 3] Modul autentikasi demo admin (`src/lib/auth.ts`) dengan pembacaan kredensial dari environment, sesi 8 jam, dan penanganan kedaluwarsa otomatis.
- [Tahap 3] Route guard admin (`src/app/guards/AdminAuthGuard.tsx`) untuk memproteksi rute `/admin` dari akses tanpa login.
- [Tahap 3] Halaman login admin (`src/pages/admin/LoginPage.tsx`) dengan toggle sandi, penanganan error, serta panel bantuan "Akun Demo Cepat" saat mode development aktif.
- [Tahap 3] Selector perhitungan statistik kunjungan hari ini berbasis WIB (`src/domain/stats.ts`).
- [Tahap 3] Empat kartu statistik interaktif di dashboard (`src/components/feature/StatsCards.tsx`) dengan dukungan filter klik status.
- [Tahap 3] Indikator pendaftaran baru visual (`src/components/feature/NewVisitorNotification.tsx`) berbasis selisih timestamp `dashboard_last_seen`.
- [Tahap 3] Tabel daftar tamu terbaru (`src/components/feature/VisitorTable.tsx`) dengan status badge dan pembeda data demo (`isSample: true`).
- [Tahap 3] Integrasi penuh Dashboard Admin (`src/pages/admin/DashboardPage.tsx`) dengan tombol segarkan data real-time.
- [Tahap 3] Suite pengujian PRD §11.2 (`tests/test_tahap_3.ts`) dengan 19 assertion (login valid/invalid, sesi kedaluwarsa, dan akurasi statistik WIB). Seluruh uji lulus 100%.
- [Tahap 2] Validasi & sanitasi input pengunjung (`src/domain/validators.ts`) dengan penanganan trim, spasi ganda, batas karakter, dan validasi enum.
- [Tahap 2] Implementasi `LocalStorageVisitorRepository` (`src/data/localStorageVisitorRepository.ts`) dengan proteksi korupsi data, kuota browser, dan jaminan immutability `registeredAt`.
- [Tahap 2] Formulir pendaftaran tamu interaktif (`src/pages/public/GuestFormPage.tsx`) dengan 3 input wajib, radio card tujuan kunjungan, pencegahan double submit, dan layout responsif dua kolom.
- [Tahap 2] Komponen QR Code (`src/components/feature/QRCodeCard.tsx`) untuk scan tautan pendaftaran via smartphone tamu (dengan fitur salin link dan unduh gambar QR).
- [Tahap 2] Halaman konfirmasi sukses (`src/pages/public/SuccessPage.tsx`) menampilkan tiket pendaftaran, kode referensi (D-09), status badge `Menunggu`, dan instruksi lapor resepsionis.
- [Tahap 2] Suite pengujian PRD §11.1 (`tests/test_tahap_2.ts`) dengan 31 assertion (validasi field kosong, data valid, format waktu WIB, operasi repository, dan penghapusan). Seluruh uji lulus 100%.
- [Tahap 1] Setup project frontend: Vite + React 18 + TypeScript strict + Tailwind CSS.
- [Tahap 1] Pemetaan design token CSS variables di `src/styles/index.css` sesuai `Design.md`.
- [Tahap 1] Routing `react-router-dom`: `/`, `/daftar-tamu`, `/success`, `/admin/login`, `/admin`.
- [Tahap 1] Layout shell: `PublicLayout.tsx` dan `AdminLayout.tsx` dengan placeholder brand PT Greentech Indonesia.
- [Tahap 1] Kerangka halaman: `GuestFormPage.tsx`, `SuccessPage.tsx`, `LoginPage.tsx`, `DashboardPage.tsx`.
- [Tahap 1] Entitas domain dan konstanta: `src/domain/constants.ts` dan `src/domain/types.ts` sesuai `Schema.md`.
- [Tahap 1] Antarmuka repository `VisitorRepository.ts` di `src/data/`.
- [Tahap 1] Modul helper tanggal & waktu WIB di `src/lib/datetime.ts`.
- [Tahap 1] Konfigurasi Cloudflare Pages: `public/_redirects` (SPA fallback) dan `public/_headers` (Security Headers CSP).
- [Tahap 1] Build produksi dan typecheck TypeScript lulus 100% tanpa error.

---

## [0.0.1-docs] — 2026-11-06

Rilis dokumentasi awal. **Tidak ada kode aplikasi. Tidak ada proyek Supabase.**

### Ditambahkan
- `AGENTS.md` — aturan kerja AI agent (Antigravity Desktop, Opencode Desktop), gerbang fase, hierarki sumber, tahapan, daftar keputusan terbuka.
- `Design.md` — design token (placeholder), komponen, spesifikasi 4 layar Stitch, responsif, aksesibilitas, tabel rekonsiliasi Stitch ↔ PRD.
- `Schema.md` — skema LocalStorage MVP (Visitor, DeletionLog, AdminSession), antarmuka repository, aturan operasi; draft Supabase untuk Tahap 6 (tidak dieksekusi).
- `Security.md` — batas keamanan MVP, aturan kredensial demo, XSS/privasi, header Cloudflare, aturan keamanan agent, syarat produksi.
- `changelog.md` — dokumen ini.

### Keputusan
- [Sumber] PRD menjadi kebenaran fungsi; gambar Stitch menjadi kebenaran visual. Jika bertentangan: PRD untuk fungsi, Stitch untuk tampilan.
- [Gerbang] Kode aplikasi dan project Supabase dilarang sampai persetujuan eksplisit pemilik (GATE-1 / GATE-2).
- [Scope] Elemen Stitch di luar PRD (host/tuan rumah, filter tanggal & status, cetak pass fisik, E-Pass, notifikasi WhatsApp/email, verifikasi KTP, kiosk/lencana, peta & jam layanan, Wi-Fi tamu, "Lupa Sandi") ditandai **keluar ruang lingkup** (D-11).
- [Schema] Kode enum bahasa Inggris (`WAITING`, `MEETING`, dst.) dengan label UI sesuai PRD; properti tambahan hanya `isSample`; key pendukung `schema_version` dan `dashboard_last_seen`.
- [Security] Kredensial demo dibaca dari env dan tidak ditulis di repo (D-02); hint "Akun Demo Cepat" disembunyikan di build produksi.

### Catatan
- Gambar Stitch memuat klaim yang tidak benar untuk MVP (mis. "sinkronisasi seketika", "enkripsi SSL 256-bit", "terverifikasi KTP"); seluruhnya diganti atau dihapus (Design.md §7, Security.md §2).
- Gambar Stitch menampilkan kata sandi Wi-Fi tamu dan akun demo; tidak disalin ke dokumen mana pun.
- Logo pada Stitch berupa gambar rusak; brand asset belum diterima (D-01).
- Keputusan terbuka: D-01 s.d. D-13 (lihat `AGENTS.md` §10).
