# Design.md — E-Tamu PT Greentech Indonesia

Sumber: gambar Stitch (4 layar) untuk visual; PRD untuk fungsi (NFR-01..03).
Gaya: **Corporate Professional** — formal, bersih, elegan, mudah dipahami.

> Nilai warna/font di bawah adalah **perkiraan dari gambar Stitch**, bukan brand resmi PT Greentech Indonesia (D-01). Semua diimplementasikan sebagai token agar mudah diganti.

---

## 1. Prinsip Desain

1. **Hijau tua** sebagai warna aksi utama; permukaan kartu putih / lavender sangat muda; aksen mint untuk badge positif.
2. Hierarki jelas: judul besar tebal, label kecil huruf kapital (eyebrow), isi teks ringan.
3. Data teknis (jam, kode, URL) memakai font monospace.
4. Status **selalu** berupa badge bertuliskan teks + titik warna, tidak hanya warna (NFR-03).
5. Formulir: mobile-first. Dashboard: desktop-first yang tetap nyaman di tablet.
6. UI tidak boleh menampilkan klaim yang tidak benar secara teknis (lihat §7).

---

## 2. Design Tokens (placeholder, ganti saat aset brand tiba)

### 2.1 Warna (CSS variables → dipetakan ke Tailwind)

| Token | Perkiraan nilai | Pemakaian |
|---|---|---|
| `--color-primary` | `#0B3D26` | Tombol utama, item nav aktif, header tiket |
| `--color-primary-hover` | `#0F5132` | Hover tombol utama |
| `--color-accent` | `#A7F3C6` | Badge/chip positif, penanda baru |
| `--color-accent-fg` | `#06603A` | Teks di atas accent, link hijau |
| `--color-bg` | `#F8F9FF` | Latar halaman |
| `--color-surface` | `#FFFFFF` | Kartu |
| `--color-surface-muted` | `#EEF2FF` | Panel info, header tabel, input radio-card |
| `--color-border` | `#D9DEEE` | Garis dan border |
| `--color-text` | `#0F172A` | Teks utama |
| `--color-text-muted` | `#475569` | Teks sekunder |
| `--color-danger` | `#B42318` | Error, tombol hapus |

### 2.2 Warna status (badge)

| Status | Latar | Teks | Titik |
|---|---|---|---|
| Menunggu | `#FDEFC8` | `#8A4B00` | amber |
| Diterima | `#B8F2D0` | `#06603A` | hijau |
| Selesai | `#E3E8F8` | `#334155` | abu-biru |
| Ditolak | `#FDE0E0` | `#B42318` | merah |

Rasio kontras teks ≥ 4.5:1 (WCAG AA). Verifikasi saat implementasi; sesuaikan nilai jika kurang.

### 2.3 Tipografi (terbaca dari Stitch; konfirmasi)
- Body/UI: **Inter**
- Judul besar login/hero: **Plus Jakarta Sans** (atau Inter bold bila ingin satu keluarga font)
- Kode/jam/URL: font monospace (**JetBrains Mono** / `ui-monospace`)
- Skala: eyebrow 11–12px kapital + tracking lebar · body 14–16px · h1 36–48px (mobile 28–32px)
- Self-host atau fallback sistem; sediakan fallback stack agar tidak bergantung CDN.

### 2.4 Bentuk dan jarak
Radius kartu 8–12px, tombol 6–8px, badge pill/6px. Bayangan lembut. Kisi jarak kelipatan 4px. Lebar konten maksimum dashboard ~1280px, formulir ~1200px dua kolom (kolom kanan turun ke bawah di mobile).

### 2.5 Brand placeholder
Komponen `BrandLogo` membaca `VITE_BRAND_LOGO_URL`; jika kosong atau gagal dimuat, tampilkan teks "PT Greentech Indonesia" (bukan ikon gambar rusak seperti di Stitch). Jangan membuat logo.

---

## 3. Komponen Inti

| Komponen | Spesifikasi |
|---|---|
| Button | Varian: primary (hijau tua, teks putih), secondary (putih + border), ghost, danger. Ikon di kiri/kanan opsional. Fokus: ring 2px. Tinggi ≥ 44px pada formulir publik. |
| Input | Ikon di kiri, label di atas, tanda `*` merah untuk wajib, hint kecil rata kanan, pesan error di bawah field (`role="alert"`). |
| RadioCard | Kartu pilihan tujuan: ikon + judul bernomor + deskripsi satu baris; seluruh kartu dapat diklik; terpilih = latar `surface-muted` + radio terisi + border primary. |
| StatusBadge | Titik + teks kapital kecil (lihat §2.2). |
| StatCard | Label kapital, ikon kecil di kotak berwarna, angka besar, caption kecil. |
| DataTable | Header latar `surface-muted`, baris dengan avatar inisial, kolom aksi, pagination. Di mobile: berubah jadi daftar kartu. |
| Dialog | Konfirmasi hapus: judul, ringkasan data, textarea alasan (wajib), tombol Batal + Hapus (danger, nonaktif sampai alasan terisi). Fokus terkunci, ESC menutup. |
| Banner/Alert | Banner "pendaftaran baru" dengan tombol tutup. |
| EmptyState | Teks + ikon untuk daftar kosong dan hasil pencarian kosong. |
| Toast/Inline error | Untuk kegagalan penyimpanan LocalStorage. |

---

## 4. Layar dan Rute

| # | Layar Stitch | Rute | Akses |
|---|---|---|---|
| A | Formulir Tamu ("Selamat Datang di PT Greentech Indonesia") | `/`, `/daftar-tamu` | Publik |
| B | Konfirmasi ("Pendaftaran Tamu Berhasil Dicatat!") | `/success` | Publik (hanya setelah submit) |
| C | Login ("Portal Resepsionis & Administrator") | `/admin/login` | Publik |
| D | Dashboard ("Dashboard Manajemen Tamu") | `/admin` | Admin (sesi demo) |
| E | Detail & edit pengunjung | modal di D (atau `/admin/visitors/:id[/edit]`) | Admin |
| F | Dialog hapus | modal di D | Admin |

Akses langsung ke `/success` tanpa data sukses → arahkan ke `/`.

---

## 5. Spesifikasi per Layar

### 5.1 Layar A — Formulir Tamu
Ikuti Stitch: header → hero kartu → bagian "1 Data Identitas Tamu" → "2 Tujuan Kunjungan" → tombol kirim; kolom kanan: QR + bantuan.

- **Header publik:** logo + nama "E-Tamu Enterprise"; navigasi hanya yang relevan untuk publik (lihat §7: hapus identitas staf dari halaman publik).
- **Strip status:** "Sistem pendaftaran aktif", jam WIB berjalan (monospace), zona "Asia/Jakarta (WIB)". Ganti "Enkripsi SSL 256-Bit" → "Koneksi HTTPS" atau hapus.
- **Hero:** eyebrow "PORTAL MANDIRI RESEPSIONIS", judul, paragraf, kotak info "Pencatatan otomatis: tanggal dan waktu check-in dicatat otomatis (WIB)". Hapus klaim "terhubung langsung dengan meja resepsionis" (tidak benar di MVP).
- **Field:** Nama Lengkap* (ikon kartu ID, placeholder "cth. Budi Santoso"), Nama Instansi / Perusahaan* (placeholder "cth. PT Sinar Energi Nusantara", hint: ketik "Pribadi" jika perseorangan).
- **Tujuan Kunjungan*:** lima RadioCard (2 kolom desktop, 1 kolom mobile), label "PILIH SATU KATEGORI". Tidak ada pilihan terpilih secara default (di Stitch opsi 1 sudah terpilih; PRD mewajibkan pengunjung memilih → default kosong agar validasi bermakna).
- **Persetujuan:** teks pemberitahuan (D-08), bukan field.
- **Footer form:** tombol "Kirim Formulir Kedatangan →". Ganti teks kiri "Sinkronisasi seketika ke Meja Front Desk" → "Data disimpan di perangkat ini (mode demo)".
- **Validasi:** error inline per field; fokus pindah ke field pertama yang error; tombol menampilkan loading saat menyimpan.
- **Kolom kanan:** kartu QR (FR-12, URL dari konfigurasi) dan kartu bantuan (konten statis D-10).

### 5.2 Layar B — Konfirmasi
- Header sukses: ikon centang hijau, judul "Pendaftaran Tamu Berhasil Dicatat!", teks terima kasih (ganti "resepsionis sedang menginformasikan" → "Silakan menunggu; resepsionis akan memberi tahu personel yang dituju").
- **Tiket ringkasan** (header hijau tua "Tiket Kunjungan Tamu" + badge status **MENUNGGU**): nama lengkap, instansi, tujuan kunjungan, tanggal/waktu pendaftaran (WIB), status. Nomor referensi hanya jika D-09 disetujui.
- Tombol: "Daftar Tamu Baru Lainnya" (reset ke `/`). Tombol "Unduh E-Pass" **tidak** diimplementasikan (PDF PRD hanya rekap).
- Jika penyimpanan gagal: **jangan** tampil halaman ini; tampil pesan error + "Coba Lagi" di layar A.

### 5.3 Layar C — Login
- Logo placeholder, badge "SISTEM E-TAMU · PORTAL OTORITAS", judul "Portal Resepsionis & Administrator", sub-teks.
- Kartu dengan garis atas hijau. Panel info "Simulasi Demo MVP (FR-04 & NFR-05): autentikasi berbasis frontend/konfigurasi lokal, **bukan keamanan produksi**" — **wajib ada** (PRD FR-04).
- Field Username/ID Staf, Kata Sandi (+ tombol tampilkan/sembunyikan), tombol "Masuk ke Dashboard Resepsionis →". Error kredensial salah: pesan umum ("Username atau kata sandi salah").
- Kredensial demo **tidak** ditampilkan secara default (lihat Security.md §3). Hilangkan "Lupa Sandi?", "Node: LOBBY-GW-01", dan klaim "Enkripsi SSL/TLS 256-bit".
- Checkbox "Ingat sesi di perangkat ini": opsional; checked → sesi di LocalStorage dengan kedaluwarsa, unchecked → sessionStorage.
- Kontak IT Helpdesk: konten placeholder (D-10).

### 5.4 Layar D — Dashboard
Tata letak Stitch: sidebar kiri · header atas · banner · judul + aksi · 6 kartu statistik · panel pencarian + tabel · panel kanan.

- **Sidebar:** logo + "E-Tamu Admin Console". Menu yang dipertahankan: *Log Buku Tamu* (dashboard, aktif), *Kiosk Registrasi* (tautan ke formulir publik / tampilan QR), **Keluar** (menggantikan "Sesi Autentikasi"). *Verifikasi Lencana* dihapus. Bawah: indikator "Mode Demo · LocalStorage" menggantikan "Sistem Aktif v2.4"; identitas pengguna dari sesi (jangan hardcode nama orang).
- **Header atas:** breadcrumb "E-Tamu Enterprise / Dashboard". Chip "Gedung A - Lobby Utama" dihapus (tidak ada data lokasi).
- **Banner pendaftaran baru (FR-06):** muncul jika ada visitor yang `registeredAt` lebih baru dari "terakhir dilihat"; teks "Pendaftaran baru: {nama} dari {instansi}"; tombol "Tinjau" (menyorot baris) dan tutup. Tambahkan badge "BARU" pada baris. Catatan keterbatasan LocalStorage tampil di README/halaman bantuan, bukan klaim real-time.
- **Judul & aksi:** "Dashboard Manajemen Tamu"; tombol "Perbarui Data" (baca ulang repository), "Ekspor Rekap (PDF)" (FR-11), "Tampilkan QR Formulir" (FR-12).
- **6 StatCard (dihitung dari data):** Total Tamu (caption "Seluruh riwayat aktif"), Hari Ini (WIB), Menunggu, Diterima, Selesai, Ditolak. Caption "+14% vs kemarin" hanya boleh bila dihitung dari data; jika tidak, hapus. Caption lain: "Di Area Lobby", "Sedang Bertemu", "Check-out Selesai" — ganti dengan netral ("Perlu ditangani", dll.) karena tidak ada data lokasi.
- **Pencarian:** satu kolom, placeholder "Cari nama pengunjung atau nama instansi/perusahaan…" (FR-08). **Hapus** "Filter Tanggal" dan chip filter status (PRD melarang filter; lihat §7).
- **Tabel "Buku Tamu Resepsionis Hari Ini" → "Daftar Tamu Terbaru":** kolom Waktu (WIB) · Pengunjung & Instansi (avatar inisial) · Tujuan Kunjungan · Status · **Aksi** (Detail, Ubah Status, Edit, Hapus; ditambahkan karena Stitch tidak memilikinya tetapi PRD mewajibkan). Hapus baris "Lantai…" dan "Host…". Pagination tampil jika > 10 baris. Urut terbaru di atas.
- **Panel kanan 1 — "Detail Pengunjung"** (menggantikan "Pratayang Lencana Tamu"): untuk baris terpilih: nama, instansi, tujuan, waktu pendaftaran, status, tombol Ubah Status / Edit / Hapus. Tanpa foto, tanpa host, tanpa "Cetak Pass Fisik".
- **Panel kanan 2 — "QR Formulir Tamu"** (FR-12): QR ke URL formulir; URL teks; tombol "Buka Layar Penuh". Hapus "Otorisasi Auto-Redirect SSID" dan "Cetak Stand" (belum disetujui).
- Footer tabel: ganti "Data tersinkronisasi otomatis dengan E-Tamu Cloud Gateway" → "Data tersimpan lokal di browser ini".

### 5.5 Detail, Edit, Hapus
- **Detail:** semua field + `registeredAt`, `updatedAt`, status, dan pemilih status.
- **Edit:** hanya `fullName`, `institution`, `visitPurpose`; validasi sama dengan formulir; `registeredAt` ditampilkan read-only.
- **Hapus:** dialog §3; setelah sukses, daftar dan statistik langsung diperbarui.

---

## 6. Responsif (NFR-01)

| Lebar | Perilaku |
|---|---|
| < 640px (HP) | Satu kolom; RadioCard menumpuk; kolom kanan formulir turun; dashboard: sidebar jadi drawer/hamburger, StatCard 2 kolom, tabel → kartu, panel kanan di bawah |
| 640–1023px (tablet) | Form 1–2 kolom; StatCard 3 kolom; sidebar ikon/drawer |
| ≥ 1024px | Layout Stitch penuh; StatCard 6 kolom (atau 3×2 jika sempit) |

Uji di ≥ 3 ukuran (PRD §11.4). Tidak ada scroll horizontal pada body.

---

## 7. Rekonsiliasi Stitch ↔ PRD (WAJIB DIPATUHI)

**Legenda:** ✅ ikuti · ✏️ ikuti dengan perubahan · ⛔ keluar ruang lingkup (jangan implementasikan, D-11).

| Layar | Elemen di Stitch | Keputusan | Alasan |
|---|---|---|---|
| Semua | Logo gambar rusak | ✏️ Placeholder teks/logo | PRD NFR-02, D-01 |
| Semua | Footer "Security Clearance: Level 2", badge "ENV: DEMO-STG", "AUTH: LEVEL-1-VISITOR", "ISO 14001:2015", "ZERO-WASTE COMPLIANT" | ⛔ | Klaim sertifikasi/level tak terverifikasi |
| A | Identitas staf (Dewi Lestari, Reception Desk 1) di header publik | ⛔ | Halaman publik tidak boleh menampilkan sesi staf |
| A | Opsi tujuan #1 terpilih default | ✏️ Kosong default | Validasi wajib pilih |
| A | Checkbox persetujuan K3 | ✏️ Teks pemberitahuan (D-08) | Bukan field PRD |
| A | "Sinkronisasi seketika ke Meja Front Desk" | ✏️ "Data disimpan di perangkat ini" | Tidak benar di LocalStorage (PRD §12.1) |
| A | Wi-Fi tamu + kata sandi `green2025` di kartu QR | ⛔ | Di luar PRD; rahasia jaringan tidak boleh di source |
| A | Kartu "Butuh Bantuan" (Meja 01, Ext. 101/104) | ✏️ Placeholder (D-10) | Kontak belum dikonfirmasi |
| A | Kartu "Net-Zero Energy / smart-chip biodegradable" | ⛔ | Klaim marketing, tidak ada di PRD |
| A | "Enkripsi Protokol SSL 256-Bit" | ✏️ "Koneksi HTTPS" atau hapus | Klaim teknis tidak benar-benar dikontrol aplikasi |
| B | Nama host/pihak yang dituju (Ir. Budi Santoso) | ⛔ | PRD: tidak ada field karyawan |
| B | "ID KTP Terverifikasi", subtitle instansi "Vendor & Strategic Partner", subtitle keperluan | ⛔ | Tidak ada datanya |
| B | "Estimasi respon host ~3–5 menit" | ⛔ | Tidak berdasar data |
| B | "Notifikasi via WhatsApp & Email diteruskan ke Sekretariat" | ⛔ | PRD: tanpa WhatsApp/email |
| B | QR Verifikasi Meja Depan + Scan Pass | ⛔ | Tidak ada di PRD |
| B | Unduh Bukti Kunjungan / E-Pass | ⛔ | PDF PRD hanya rekap admin |
| B | Kartu "Front Desk Services" + peta + jam layanan | ⛔ | Tidak ada di PRD; data belum ada |
| B | Panduan K3 (lencana, ramah lingkungan, Wi-Fi) | ✏️ Opsional, konten placeholder (D-10) | Konten belum disetujui |
| B | "Menghemat 12.480 lembar kertas" | ⛔ | Angka palsu |
| B | Nomor referensi `GT-VIS-…` | ✏️ Opsional (D-09) | Turunan dari id, tidak disimpan |
| C | "Akun Demo Cepat: admin / demo2026" + tombol salin | ✏️ Tersembunyi default (Security.md §3) | D-02; hindari kredensial di source |
| C | "Lupa Sandi?" | ⛔ | Tidak ada manajemen akun |
| C | "Node: LOBBY-GW-01", "Enkripsi Berkas Tamu SSL/TLS 256-bit" | ⛔ | Klaim teknis tak berdasar |
| C | Kontak IT Helpdesk (Ext 4102/4104, email) | ✏️ Placeholder (D-10) | Belum dikonfirmasi |
| D | Menu "Verifikasi Lencana", "Sesi Autentikasi" | ⛔ / ✏️ → "Keluar" | Tidak ada di PRD |
| D | Chip "Gedung A - Lobby Utama" | ⛔ | Tidak ada data lokasi |
| D | Filter Tanggal & chip filter status | ⛔ | PRD §3.2 melarang filter |
| D | Kolom/baris Lantai & Host | ⛔ | Tidak ada field |
| D | Panel "Pratayang Lencana Tamu", foto, "Cetak Pass Fisik" | ✏️ Jadi panel "Detail Pengunjung" | Tidak ada foto/badge fisik |
| D | "Otorisasi Auto-Redirect SSID", "Cetak Stand" | ⛔ | Di luar PRD |
| D | Pagination, tombol Perbarui Data, Ekspor PDF, QR | ✅ | Sesuai FR-05/FR-11/FR-12 |
| D | Angka & nama contoh (128, 18, Hendro, dst.) | ✏️ Hitung dari data; sample bertanda `isSample` | PRD FR-05, §14.10 |

Elemen ⛔ boleh dipertimbangkan kembali **hanya** dengan persetujuan tertulis pemilik dan pembaruan PRD.

---

## 8. Aksesibilitas (NFR-03)

- Semua input berlabel (`<label for>`); wajib bertanda `*` dan `aria-required`.
- Error: teks di dekat field, `aria-describedby`, `role="alert"`.
- Radio tujuan memakai `<fieldset><legend>`; dapat dioperasikan keyboard.
- Dialog: fokus terkunci, label jelas, ESC menutup, fokus kembali ke pemicu.
- Status: teks + warna. Ikon dekoratif `aria-hidden`.
- Hormati `prefers-reduced-motion`. Indikator fokus selalu terlihat.

## 9. Konten dan Bahasa

Seluruh teks UI dalam Bahasa Indonesia, nada formal-ramah. Format tanggal `06 Nov 2026, 09:45 WIB` (id-ID, Asia/Jakarta). Pesan error menjelaskan solusi ("Nama lengkap wajib diisi", "Pilih salah satu tujuan kunjungan", "Gagal menyimpan data. Periksa pengaturan browser Anda lalu coba lagi.").
