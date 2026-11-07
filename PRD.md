# Product Requirements Document (PRD)

## Aplikasi E-Tamu PT Greentech Indonesia

**Versi:** 1.0\
**Tanggal:** 6 November 2026\
**Status:** Draft untuk validasi dan implementasi MVP\
**Target deployment:** Cloudflare Pages\
**Tech stack:** React, Vite, Tailwind CSS\
**Penyimpanan MVP:** Browser LocalStorage\
**Database tahap berikutnya:** Supabase (belum diimplementasikan pada
MVP)

------------------------------------------------------------------------

## 1. Ringkasan Produk

E-Tamu PT Greentech Indonesia adalah aplikasi web untuk menggantikan
pencatatan tamu secara manual dengan formulir digital. Pengunjung
mengisi formulir melalui tautan publik atau QR Code. Data pendaftaran
ditampilkan pada dashboard resepsionis/admin agar kedatangan tamu dapat
dipantau dan dicatat secara terstruktur.

Aplikasi MVP berfokus pada: - Formulir pendaftaran tamu yang mudah
digunakan. - Dashboard admin untuk memantau dan mengelola data
kunjungan. - Pengubahan status kunjungan. - Pencarian data pengunjung. -
Ekspor rekap kunjungan ke PDF. - Tampilan corporate professional dan
responsif.

Karyawan tidak menggunakan aplikasi secara langsung pada MVP.
Resepsionis menyampaikan informasi kedatangan tamu kepada karyawan
secara langsung.

### 1.1 Tujuan bisnis

1.  Menggantikan buku tamu manual dengan pencatatan digital.
2.  Memudahkan resepsionis mencatat dan memantau kedatangan pengunjung.
3.  Membantu resepsionis menyampaikan informasi kedatangan tamu kepada
    karyawan.
4.  Menyediakan riwayat kunjungan untuk kebutuhan administrasi dan
    keamanan.

### 1.2 Sasaran MVP

Membuktikan alur dan pengalaman pengguna utama menggunakan data yang
disimpan di LocalStorage, tanpa backend dan tanpa integrasi Supabase.
Integrasi database baru dilakukan setelah MVP selesai dan lulus
pengujian.

------------------------------------------------------------------------

## 2. Pengguna dan Peran

  -----------------------------------------------------------------------
  Peran                   Cara menggunakan        Ruang lingkup MVP
                          aplikasi                
  ----------------------- ----------------------- -----------------------
  Pengunjung              Membuka formulir publik Aktif
                          melalui tautan atau QR  
                          Code dan mengirim data  
                          kunjungan               

  Resepsionis/Admin       Login, melihat          Aktif
                          dashboard, mencari,     
                          mengedit, menghapus,    
                          mengubah status, dan    
                          mengekspor data         

  Karyawan                Menerima informasi      Tidak memiliki akun
                          kedatangan dari         atau halaman aplikasi
                          resepsionis secara      
                          langsung                
  -----------------------------------------------------------------------

Tidak ada dashboard karyawan, akun karyawan, atau notifikasi
WhatsApp/email dalam MVP.

------------------------------------------------------------------------

## 3. Ruang Lingkup

### 3.1 Termasuk dalam MVP

-   Halaman formulir pengunjung yang dapat diakses publik.
-   Akses formulir melalui URL dan QR Code yang mengarah ke URL yang
    sama.
-   Validasi input wajib.
-   Pencatatan tanggal dan waktu secara otomatis menggunakan zona waktu
    Asia/Jakarta (WIB).
-   Halaman sukses yang menampilkan ringkasan pendaftaran.
-   Halaman login admin menggunakan username dan password demo yang
    dapat diubah melalui konfigurasi aplikasi.
-   Dashboard admin dengan kartu statistik dan daftar tamu terbaru.
-   Indikator/notifikasi visual untuk pendaftaran baru pada dashboard.
-   Pengelolaan status kunjungan.
-   Pencarian berdasarkan nama pengunjung dan nama instansi.
-   Detail, edit, dan hapus data pengunjung.
-   Alasan penghapusan wajib diisi.
-   Penyimpanan data dan sesi demo secara lokal di browser.
-   Ekspor rekap data ke PDF.
-   Desain corporate professional dan responsive.
-   Data uji dapat dibuat melalui alur formulir; dukungan data contoh
    boleh disediakan untuk demo, tetapi tidak menggantikan data yang
    dimasukkan pengguna.

### 3.2 Tidak termasuk dalam MVP

-   Supabase, database server, API backend, atau sinkronisasi lintas
    perangkat.
-   Notifikasi WhatsApp, email, SMS, atau push notification.
-   Dashboard atau login khusus karyawan.
-   Pemilihan nama karyawan yang dituju.
-   Pendaftaran atau manajemen akun admin dari dalam aplikasi.
-   Ekspor Excel.
-   Filter berdasarkan tanggal, status, atau tujuan kunjungan.
-   Integrasi sistem keamanan, kartu akses, atau perangkat eksternal.
-   Deployment database atau konfigurasi Supabase.

------------------------------------------------------------------------

## 4. Alur Pengguna Utama

### 4.1 Alur pengunjung

1.  Pengunjung membuka URL formulir publik atau memindai QR Code.
2.  Sistem menampilkan formulir pendaftaran.
3.  Pengunjung mengisi nama lengkap dan nama instansi.
4.  Pengunjung memilih satu tujuan kunjungan dari lima pilihan yang
    tersedia.
5.  Pengunjung menekan tombol **Kirim**.
6.  Sistem memvalidasi field wajib.
7.  Jika valid, sistem mencatat waktu pendaftaran secara otomatis dan
    menyimpan data.
8.  Sistem menampilkan halaman sukses berisi ringkasan data dan status
    awal **Menunggu**.
9.  Jika penyimpanan gagal, sistem menampilkan pesan kegagalan dan tidak
    menampilkan konfirmasi sukses.

### 4.2 Alur resepsionis/admin

1.  Admin membuka halaman login.
2.  Admin memasukkan username dan password demo.
3.  Jika kredensial benar, sistem menampilkan dashboard.
4.  Admin melihat statistik dan daftar tamu terbaru.
5.  Admin mencari pengunjung berdasarkan nama atau instansi.
6.  Admin membuka detail pengunjung.
7.  Admin dapat mengedit data, mengubah status, atau menghapus data
    dengan mengisi alasan.
8.  Admin dapat mengekspor rekap data kunjungan ke PDF.
9.  Admin logout untuk mengakhiri sesi demo.

### 4.3 Alur komunikasi dengan karyawan

1.  Admin melihat pendaftaran tamu baru di dashboard.
2.  Admin/resepsionis menghubungi atau memberi tahu karyawan secara
    langsung.
3.  Karyawan menerima informasi di luar aplikasi.

------------------------------------------------------------------------

## 5. Kebutuhan Fungsional

### FR-01 --- Formulir publik

Aplikasi harus menyediakan halaman formulir yang dapat diakses tanpa
login.

Field formulir: \| Field \| Tipe \| Wajib \| Ketentuan \|
\|---\|---\|---:\|---\| \| Nama lengkap \| Text \| Ya \| Tidak boleh
kosong setelah trim spasi \| \| Nama instansi/perusahaan \| Text \| Ya
\| Tidak boleh kosong setelah trim spasi \| \| Tujuan kunjungan \|
Pilihan tunggal \| Ya \| Pengunjung wajib memilih satu opsi \|

Pilihan tujuan kunjungan: 1. Meeting / Rapat 2. Kunjungan Bisnis 3.
Pengiriman Barang 4. Keperluan Administrasi 5. Wawancara / Rekrutmen

Tidak ada field nama karyawan yang dituju. Tanggal dan waktu tidak diisi
oleh pengunjung.

### FR-02 --- Timestamp otomatis

-   Sistem mencatat tanggal dan waktu saat formulir berhasil dikirim.
-   Zona waktu tampilan adalah Asia/Jakarta (WIB).
-   Timestamp disimpan dalam format yang konsisten dan ditampilkan dalam
    format lokal yang mudah dibaca.
-   Pengunjung tidak dapat mengubah timestamp melalui formulir.

### FR-03 --- Konfirmasi pengiriman

-   Setelah penyimpanan berhasil, tampilkan halaman sukses.
-   Ringkasan minimal: nama lengkap, instansi, tujuan kunjungan,
    tanggal/waktu pendaftaran, dan status.
-   Status awal setiap pendaftaran adalah **Menunggu**.
-   Jika gagal, tampilkan pesan error yang jelas dan opsi untuk mencoba
    kembali.

### FR-04 --- Login admin demo

-   Sediakan halaman login dengan username dan password.
-   Kredensial demo dapat diganti melalui konfigurasi aplikasi.
-   Halaman dashboard dan fungsi admin harus dilindungi oleh pemeriksaan
    sesi pada sisi frontend.
-   Sediakan fungsi logout.
-   Tegaskan di UI atau dokumentasi bahwa login ini hanya simulasi MVP
    dan bukan autentikasi aman untuk produksi.

### FR-05 --- Dashboard admin

Dashboard menampilkan: - Total seluruh pengunjung. - Jumlah pengunjung
hari ini. - Jumlah pengunjung berstatus Menunggu. - Jumlah pengunjung
berstatus Diterima. - Jumlah pengunjung berstatus Selesai. - Jumlah
pengunjung berstatus Ditolak. - Daftar tamu terbaru beserta informasi
utama dan status.

Angka statistik harus dihitung dari data yang tersimpan, bukan angka
statis.

### FR-06 --- Notifikasi pendaftaran baru

-   Dashboard menampilkan indikator visual ketika ada pendaftaran baru
    yang tersimpan dan terdeteksi oleh aplikasi.
-   Notifikasi dapat berupa badge, penanda, atau pesan pada daftar tamu
    terbaru.
-   Tidak ada pengiriman notifikasi ke WhatsApp, email, atau perangkat
    lain pada MVP.
-   Karena LocalStorage hanya tersedia pada browser/origin/perangkat
    yang sama, notifikasi lintas perangkat tidak dijamin. Keterbatasan
    ini harus dijelaskan pada dokumentasi dan pengujian.

### FR-07 --- Status kunjungan

Setiap data kunjungan memiliki satu status: - **Menunggu** --- status
awal setelah pendaftaran. - **Diterima** --- tamu telah diterima. -
**Selesai** --- kunjungan telah berakhir. - **Ditolak** --- kunjungan
tidak dapat dilanjutkan.

Admin dapat mengubah status melalui dashboard atau detail pengunjung.
Perubahan harus langsung tercermin pada statistik dan daftar.

### FR-08 --- Pencarian

Sediakan pencarian berdasarkan: - Nama pengunjung. - Nama
instansi/perusahaan.

Pencarian dapat mencocokkan sebagian teks dan tidak membedakan huruf
besar/kecil. Kedua kriteria dapat dicakup oleh satu kolom pencarian
dengan pencocokan pada nama dan instansi, atau dua input terpisah jika
lebih jelas bagi pengguna. Jangan menambahkan filter lain dalam MVP.

### FR-09 --- Detail dan edit data

-   Admin dapat membuka detail setiap data kunjungan.
-   Admin dapat mengedit nama lengkap, nama instansi, dan tujuan
    kunjungan.
-   Timestamp pendaftaran asli tidak boleh berubah saat data diedit.
-   Status dapat dikelola sesuai FR-07.
-   Perubahan disimpan ke LocalStorage dan diperbarui pada seluruh
    komponen UI yang relevan.

### FR-10 --- Hapus data dengan alasan

-   Admin dapat menghapus data pengunjung.
-   Sebelum penghapusan, tampilkan dialog konfirmasi.
-   Admin wajib memasukkan alasan/catatan penghapusan.
-   Jika alasan kosong, penghapusan tidak boleh dilanjutkan.
-   Simpan catatan penghapusan secara lokal sebagai log demo, setidaknya
    berisi identitas ringkas data yang dihapus, alasan, dan waktu
    penghapusan.
-   Data yang telah dihapus tidak lagi muncul dalam daftar aktif dan
    statistik aktif.
-   Log penghapusan bukan audit log produksi dan dapat hilang jika data
    browser dibersihkan.

### FR-11 --- Ekspor PDF

-   Admin dapat mengekspor rekap kunjungan ke PDF.
-   Judul dokumen: **Rekap Kunjungan Tamu PT Greentech Indonesia**.
-   Isi minimal: nama pengunjung, nama instansi, tujuan kunjungan,
    tanggal/waktu pendaftaran, dan status.
-   PDF mencantumkan waktu pembuatan laporan.
-   Gunakan tata letak yang rapi dan dapat dibaca saat dicetak.
-   Ekspor mengikuti data yang sedang ditampilkan/hasil pencarian jika
    perilaku tersebut ditetapkan secara konsisten; jika tidak, ekspor
    seluruh data aktif. Pilihan default MVP: ekspor seluruh data aktif
    agar cakupan laporan tidak membingungkan.

### FR-12 --- QR Code

-   Sediakan cara untuk menampilkan atau menghasilkan QR Code yang
    mengarah ke URL formulir publik.
-   QR Code hanya pintasan ke formulir yang sama, bukan formulir atau
    alur data yang berbeda.
-   URL harus dapat dikonfigurasi sesuai alamat deployment.
-   Untuk pengujian localhost, sediakan instruksi bahwa QR Code
    localhost hanya dapat dibuka dari perangkat yang memiliki akses
    jaringan ke host tersebut; QR publik final baru digunakan setelah
    deployment.

------------------------------------------------------------------------

## 6. Model Data MVP

### 6.1 Visitor

  -----------------------------------------------------------------------
  Properti                Tipe                    Keterangan
  ----------------------- ----------------------- -----------------------
  id                      string                  ID unik yang dibuat
                                                  aplikasi

  fullName                string                  Nama lengkap pengunjung

  institution             string                  Nama
                                                  instansi/perusahaan

  visitPurpose            enum/string             Salah satu dari lima
                                                  tujuan yang ditentukan

  registeredAt            ISO datetime            Waktu pendaftaran
                                                  otomatis

  status                  enum                    Menunggu, Diterima,
                                                  Selesai, Ditolak

  updatedAt               ISO datetime            Waktu perubahan data
                                                  terakhir
  -----------------------------------------------------------------------

### 6.2 DeletionLog

  Properti      Tipe           Keterangan
  ------------- -------------- -------------------------------------
  id            string         ID log unik
  visitorId     string         ID data pengunjung yang dihapus
  visitorName   string         Salinan nama pengunjung
  institution   string         Salinan instansi
  reason        string         Alasan penghapusan yang wajib diisi
  deletedAt     ISO datetime   Waktu penghapusan

### 6.3 Penyimpanan browser

Gunakan key LocalStorage yang konsisten dan diberi namespace aplikasi,
misalnya: - `greentech_etamu_visitors` -
`greentech_etamu_deletion_logs` - `greentech_etamu_admin_session`

Implementasi harus menangani data LocalStorage yang kosong, tidak valid,
atau gagal dibaca/ditulis dengan pesan yang sesuai. Jangan menyimpan
password admin sebagai data pengunjung atau mencampur data sesi dengan
data kunjungan.

------------------------------------------------------------------------

## 7. Kebutuhan Non-Fungsional

### NFR-01 --- Responsif

Antarmuka harus berfungsi pada: - Desktop/PC. - Tablet. - Smartphone.

Prioritaskan formulir yang mudah diisi melalui smartphone dan dashboard
yang nyaman digunakan pada desktop.

### NFR-02 --- Desain visual

-   Gaya: Corporate Professional.
-   Formal, bersih, elegan, dan mudah dipahami.
-   Gunakan logo resmi dan brand color PT Greentech Indonesia setelah
    aset diberikan.
-   Jangan mengarang logo atau menganggap warna merek sebelum aset
    diterima.
-   Pastikan kontras teks, tombol, status, dan elemen interaktif
    memadai.

### NFR-03 --- Usability dan aksesibilitas

-   Label setiap input harus jelas.
-   Field wajib ditandai.
-   Pesan validasi ditampilkan dekat dengan field terkait.
-   Tombol memiliki label aksi yang jelas.
-   Status tidak hanya dibedakan dengan warna; tampilkan teks status.
-   Dialog penghapusan harus jelas dan mencegah aksi tidak sengaja.

### NFR-04 --- Kinerja

-   Halaman harus ringan dan tidak memerlukan layanan backend pada MVP.
-   Hindari dependensi berlebihan.
-   Perubahan data harus segera tercermin pada UI.

### NFR-05 --- Batas keamanan MVP

-   Login frontend berbasis konfigurasi hanya untuk demo.
-   LocalStorage dapat dibaca atau diubah oleh pengguna browser dan
    bukan penyimpanan aman.
-   Jangan memasukkan data pribadi sensitif yang tidak diperlukan.
-   Jangan menganggap pembatasan halaman frontend sebagai kontrol akses
    yang aman untuk produksi.
-   Sebelum penggunaan operasional nyata, implementasikan autentikasi
    dan otorisasi server-side serta database yang sesuai.

------------------------------------------------------------------------

## 8. Arsitektur dan Teknologi

### 8.1 Stack

-   React untuk UI.
-   Vite sebagai build tool dan development server.
-   Tailwind CSS untuk styling.
-   Browser LocalStorage untuk persistensi MVP.
-   Library PDF client-side untuk menghasilkan PDF.
-   Library QR Code client-side atau pendekatan setara untuk QR Code.
-   Cloudflare Pages sebagai target hosting frontend.

### 8.2 Prinsip arsitektur

-   Pisahkan halaman publik, halaman login, dan area admin.
-   Pisahkan komponen UI dari logika penyimpanan.
-   Buat lapisan service/repository untuk operasi data pengunjung agar
    LocalStorage dapat diganti dengan Supabase pada fase berikutnya
    tanpa menulis ulang seluruh UI.
-   Semua operasi create, read, update, delete harus melalui lapisan
    data tersebut.
-   Tidak ada konfigurasi atau kredensial Supabase pada MVP.
-   Jangan membuat backend atau mengaktifkan integrasi database pada
    fase ini.

### 8.3 Rute halaman yang disarankan

-   `/` atau `/daftar-tamu` --- formulir publik.
-   `/success` --- konfirmasi sukses dan ringkasan pendaftaran.
-   `/admin/login` --- login admin.
-   `/admin` --- dashboard admin.
-   `/admin/visitors/:id` --- detail pengunjung, dapat berupa halaman
    atau modal.
-   `/admin/visitors/:id/edit` --- edit pengunjung, dapat berupa halaman
    atau modal.

Rute dapat disesuaikan selama alur publik dan admin tetap jelas dan
terpisah.

### 8.4 Cloudflare Pages

-   Proyek harus dapat dijalankan secara lokal dan dibuild untuk
    Cloudflare Pages.
-   Tentukan build command dan output directory sesuai konfigurasi Vite.
-   Konfigurasi fallback SPA harus disiapkan agar direct navigation ke
    rute admin tidak menghasilkan 404.
-   Jangan menganggap URL localhost sebagai URL QR Code produksi.

------------------------------------------------------------------------

## 9. Aturan Bisnis

1.  Pengunjung tidak perlu login.
2.  Nama lengkap, instansi, dan tujuan kunjungan wajib diisi.
3.  Pengunjung hanya dapat memilih satu tujuan kunjungan.
4.  Tanggal dan waktu dicatat otomatis saat pendaftaran berhasil.
5.  Status awal selalu **Menunggu**.
6.  Admin harus login untuk mengakses fitur pengelolaan.
7.  Admin dapat mengedit data dan mengubah status.
8.  Penghapusan wajib disertai alasan.
9.  Data yang dihapus dikeluarkan dari daftar aktif, statistik, dan
    ekspor PDF.
10. Karyawan menerima informasi dari resepsionis di luar aplikasi.
11. QR Code mengarah ke formulir publik yang sama.
12. Semua data MVP disimpan secara lokal di browser.

------------------------------------------------------------------------

## 10. Kriteria Penerimaan MVP

MVP dinyatakan memenuhi kebutuhan awal apabila:

-   [ ] Formulir publik dapat dibuka tanpa login.
-   [ ] QR Code mengarah ke formulir publik yang benar.
-   [ ] Formulir memiliki tiga input wajib sesuai spesifikasi.
-   [ ] Lima pilihan tujuan kunjungan tersedia dan hanya satu dapat
    dipilih.
-   [ ] Validasi mencegah pengiriman jika field wajib kosong.
-   [ ] Timestamp otomatis menggunakan zona waktu Asia/Jakarta.
-   [ ] Setelah submit berhasil, halaman sukses menampilkan ringkasan
    dan status Menunggu.
-   [ ] Data tersimpan di LocalStorage dan tetap tersedia setelah
    refresh pada browser yang sama.
-   [ ] Login admin menerima kredensial demo dari konfigurasi aplikasi.
-   [ ] Halaman admin tidak dapat dibuka melalui alur aplikasi tanpa
    sesi login demo.
-   [ ] Dashboard menampilkan seluruh statistik yang diminta dan
    nilainya sesuai data.
-   [ ] Daftar tamu terbaru menampilkan data dan status yang benar.
-   [ ] Indikator pendaftaran baru bekerja dalam batas LocalStorage pada
    browser yang sama.
-   [ ] Admin dapat mengubah status ke empat status yang tersedia.
-   [ ] Admin dapat mencari berdasarkan nama pengunjung dan instansi.
-   [ ] Admin dapat melihat detail dan mengedit data pengunjung.
-   [ ] Admin dapat menghapus data setelah mengisi alasan.
-   [ ] Catatan penghapusan tersimpan pada log lokal.
-   [ ] PDF dapat dihasilkan dan memuat kolom data yang ditentukan.
-   [ ] UI berfungsi pada desktop, tablet, dan smartphone.
-   [ ] Tidak ada integrasi Supabase atau backend pada MVP.
-   [ ] Build produksi berhasil dan aplikasi dapat dipublikasikan ke
    Cloudflare Pages.

------------------------------------------------------------------------

## 11. Strategi Pengujian

### 11.1 Formulir publik

-   Submit dengan semua field kosong.
-   Submit dengan nama kosong.
-   Submit dengan instansi kosong.
-   Submit tanpa memilih tujuan.
-   Submit dengan data valid.
-   Periksa ringkasan sukses.
-   Periksa timestamp dan status awal.

### 11.2 Dashboard dan pengelolaan

-   Login dengan kredensial benar dan salah.
-   Logout dan akses ulang rute admin.
-   Verifikasi seluruh kartu statistik.
-   Cari nama lengkap dan sebagian nama.
-   Cari nama instansi dan sebagian nama.
-   Ubah setiap status dan periksa perubahan statistik.
-   Edit data dan periksa persistensi setelah refresh.
-   Coba hapus tanpa alasan dan pastikan diblokir.
-   Hapus dengan alasan dan periksa log penghapusan.

### 11.3 Persistensi dan batas LocalStorage

-   Refresh halaman setelah pendaftaran.
-   Tutup dan buka kembali browser pada profil yang sama.
-   Uji kondisi LocalStorage kosong atau data rusak.
-   Uji perilaku saat LocalStorage tidak dapat ditulis.
-   Uji formulir dan dashboard pada dua perangkat/browser berbeda untuk
    membuktikan bahwa data tidak tersinkronisasi. Catat ini sebagai
    keterbatasan yang harus diselesaikan pada fase Supabase.

### 11.4 PDF dan responsivitas

-   Ekspor PDF dengan data kosong.
-   Ekspor PDF dengan satu dan banyak pengunjung.
-   Periksa judul, kolom, format tanggal, dan keterbacaan.
-   Uji layout pada ukuran desktop, tablet, dan smartphone.

------------------------------------------------------------------------

## 12. Risiko, Asumsi, dan Batasan Penting

### 12.1 LocalStorage tidak mendukung operasional lintas perangkat

LocalStorage terikat pada browser, profil, origin, dan perangkat. Jika
pengunjung mengisi formulir melalui smartphone sementara resepsionis
membuka dashboard di PC, data tidak otomatis muncul pada dashboard PC.
Karena itu, MVP berbasis LocalStorage hanya dapat memvalidasi alur UI
dan fungsi lokal pada browser yang sama atau melalui simulasi pengujian.

**Implikasi:** kebutuhan operasional nyata berupa pengunjung mengisi
dari perangkat sendiri dan resepsionis menerima data secara langsung
belum dapat dipenuhi sepenuhnya sebelum backend/database bersama
diintegrasikan. Jangan menyatakan notifikasi lintas perangkat telah
berfungsi pada MVP.

### 12.2 Login demo bukan keamanan produksi

Username/password yang berada pada konfigurasi frontend dapat diketahui
oleh pengguna yang mengakses aplikasi. Login hanya untuk menguji alur
UI. Sebelum aplikasi digunakan untuk operasional perusahaan, autentikasi
harus dipindahkan ke layanan backend/auth yang benar.

### 12.3 Penghapusan dan audit

Log penghapusan yang disimpan di LocalStorage hanya bersifat lokal dan
dapat diubah atau dihapus oleh pengguna browser. Ini bukan audit trail
yang dapat diandalkan untuk kebutuhan keamanan atau kepatuhan produksi.

### 12.4 Brand asset

Logo dan brand color akan diberikan kemudian. Untuk sementara, gunakan
placeholder visual yang mudah diganti dan jangan mengunci warna final.

### 12.5 Data pribadi

MVP hanya mengumpulkan nama lengkap dan instansi, ditambah tujuan dan
timestamp. Jangan menambahkan nomor telepon, email, foto, atau data
identitas lain tanpa persetujuan kebutuhan baru.

------------------------------------------------------------------------

## 13. Tahapan Implementasi yang Disarankan

### Tahap 1 --- Fondasi proyek

-   Inisialisasi React + Vite.
-   Konfigurasi Tailwind CSS.
-   Siapkan routing dan struktur folder.
-   Siapkan layout responsif dan placeholder identitas visual.

### Tahap 2 --- Formulir publik

-   Implementasikan formulir.
-   Implementasikan validasi.
-   Implementasikan timestamp WIB.
-   Implementasikan penyimpanan LocalStorage.
-   Implementasikan halaman sukses.
-   Implementasikan QR Code menuju URL formulir.

### Tahap 3 --- Login dan dashboard admin

-   Implementasikan login demo berbasis konfigurasi.
-   Implementasikan proteksi rute sisi frontend dan logout.
-   Implementasikan kartu statistik dan daftar tamu.
-   Implementasikan indikator pendaftaran baru sesuai batas
    LocalStorage.

### Tahap 4 --- Pengelolaan data

-   Implementasikan detail, edit, dan perubahan status.
-   Implementasikan pencarian nama dan instansi.
-   Implementasikan penghapusan dengan alasan dan log lokal.

### Tahap 5 --- Ekspor dan quality assurance

-   Implementasikan ekspor PDF.
-   Uji alur end-to-end.
-   Uji responsivitas.
-   Uji batas LocalStorage dan dokumentasikan hasilnya.
-   Perbaiki bug dan siapkan build Cloudflare Pages.

### Tahap 6 --- Integrasi setelah MVP disetujui

Tahap ini **di luar ruang lingkup PRD MVP** dan baru dimulai setelah MVP
selesai serta lolos pengujian: - Rancang skema database Supabase. -
Implementasikan Supabase Auth dan role/permission yang sesuai. -
Migrasikan repository LocalStorage ke Supabase. - Aktifkan sinkronisasi
data lintas perangkat. - Implementasikan notifikasi dashboard berbasis
data bersama. - Uji keamanan, backup, dan pemulihan data.

------------------------------------------------------------------------

## 14. Arahan untuk AI Coding Agent

Saat mengimplementasikan PRD ini:

1.  Bangun MVP secara bertahap sesuai tahapan implementasi.
2.  Jangan menulis atau mengaktifkan integrasi Supabase pada tahap MVP.
3.  Jangan membuat backend atau mengandalkan layanan eksternal untuk
    penyimpanan data MVP.
4.  Gunakan LocalStorage melalui satu lapisan service/repository agar
    mudah diganti pada fase Supabase.
5.  Jangan menambah field formulir atau fitur di luar ruang lingkup
    tanpa meminta persetujuan.
6.  Pertahankan empat status dan lima pilihan tujuan kunjungan persis
    seperti spesifikasi.
7.  Pastikan penghapusan selalu meminta alasan.
8.  Pastikan timestamp pendaftaran tidak berubah ketika data diedit.
9.  Jangan mengklaim notifikasi atau sinkronisasi lintas perangkat
    berfungsi dengan LocalStorage.
10. Gunakan data contoh hanya untuk demonstrasi; jangan mencampur data
    contoh dengan data aktual tanpa penanda yang jelas.
11. Sertakan README yang menjelaskan cara menjalankan proyek,
    konfigurasi akun demo, cara build, dan keterbatasan
    LocalStorage/login demo.
12. Setelah setiap tahap, jalankan pemeriksaan build dan pengujian yang
    relevan sebelum melanjutkan.

------------------------------------------------------------------------

## 15. Keputusan yang Masih Menunggu

Hal berikut belum tersedia atau belum diputuskan dan tidak boleh
diasumsikan sebagai fakta: - Logo resmi dan brand color PT Greentech
Indonesia. - Kredensial demo awal (username dan password) untuk
lingkungan lokal. - URL final formulir publik yang akan ditanamkan ke QR
Code. - Apakah laporan PDF nantinya perlu rentang tanggal atau filter
tertentu; untuk MVP ekspor seluruh data aktif. - Detail kebijakan
retensi data dan audit trail untuk penggunaan produksi.

**Catatan persetujuan:** PRD ini merangkum jawaban kebutuhan yang telah
diberikan. Batasan LocalStorage, login demo, dan tidak adanya
sinkronisasi lintas perangkat harus dipahami sebelum MVP dianggap siap
untuk operasional nyata.
