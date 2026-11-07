# Schema.md — E-Tamu PT Greentech Indonesia

Sumber: PRD §6 (Model Data), §8.2 (arsitektur repository), §12 (risiko), Tahap 6 (Supabase).

> **Status:** Bagian A (LocalStorage) adalah spesifikasi untuk MVP. Bagian B (Supabase) adalah **DRAFT PERENCANAAN untuk Tahap 6** — **dilarang dieksekusi**, tidak boleh dibuatkan project Supabase, migrasi, atau kredensial sebelum `GATE-2 DISETUJUI` (lihat AGENTS.md §0).

---

# BAGIAN A — Skema MVP (LocalStorage)

## A1. Enum dan konstanta

Kode disimpan (stabil, bahasa Inggris); label tampil sesuai PRD (Bahasa Indonesia). Label **tidak boleh diubah** tanpa mengubah PRD.

### VisitorStatus (tepat 4)
| Kode | Label UI | Keterangan |
|---|---|---|
| `WAITING` | Menunggu | Status awal saat pendaftaran |
| `ACCEPTED` | Diterima | Tamu telah diterima |
| `COMPLETED` | Selesai | Kunjungan berakhir |
| `REJECTED` | Ditolak | Kunjungan tidak dapat dilanjutkan |

### VisitPurpose (tepat 5)
| Kode | Label UI |
|---|---|
| `MEETING` | Meeting / Rapat |
| `BUSINESS_VISIT` | Kunjungan Bisnis |
| `DELIVERY` | Pengiriman Barang |
| `ADMINISTRATION` | Keperluan Administrasi |
| `INTERVIEW` | Wawancara / Rekrutmen |

Kedua enum hanya didefinisikan di `src/domain/constants` (satu sumber).

## A2. Entitas

### Visitor (PRD §6.1)
| Properti | Tipe | Wajib | Aturan |
|---|---|---|---|
| `id` | string | ya | UUID dari `crypto.randomUUID()`; fallback generator aman bila tidak tersedia. Tidak berubah. |
| `fullName` | string | ya | Trim + rapikan spasi ganda; tidak kosong; maks. 100 karakter* |
| `institution` | string | ya | Trim + rapikan spasi ganda; tidak kosong; maks. 150 karakter* |
| `visitPurpose` | VisitPurpose | ya | Salah satu dari 5 kode |
| `registeredAt` | string ISO 8601 (UTC, `Z`) | ya | Diisi sistem saat simpan berhasil; **immutable** |
| `status` | VisitorStatus | ya | Awal `WAITING` |
| `updatedAt` | string ISO 8601 (UTC) | ya | = `registeredAt` saat dibuat; diperbarui saat edit/ganti status |
| `isSample` | boolean | tidak | `true` hanya untuk data demo; absen/`false` untuk data nyata (PRD §14.10) |

\* Batas panjang adalah pengaman implementasi (bukan di PRD); ubah jika pemilik menginginkan lain. `isSample` adalah satu-satunya properti tambahan, dibutuhkan agar data contoh tidak bercampur diam-diam.

Tidak ada: nama host/karyawan, telepon, email, foto, nomor identitas (PRD §12.5).

### DeletionLog (PRD §6.2)
| Properti | Tipe | Aturan |
|---|---|---|
| `id` | string | UUID |
| `visitorId` | string | id data yang dihapus |
| `visitorName` | string | salinan `fullName` |
| `institution` | string | salinan `institution` |
| `reason` | string | wajib, tidak kosong setelah trim; maks. 500 karakter* |
| `deletedAt` | string ISO 8601 (UTC) | waktu hapus |

### AdminSession (sesi demo)
```ts
{ username: string; createdAt: string; expiresAt: string }
```
**Tidak** menyimpan password atau hash. Tidak dicampur dengan data kunjungan (PRD §6.3). Kedaluwarsa disarankan 8 jam.

## A3. Kunci penyimpanan

Namespace `greentech_etamu_` (PRD §6.3).

| Key | Isi | Sumber |
|---|---|---|
| `greentech_etamu_visitors` | JSON array `Visitor[]` | PRD |
| `greentech_etamu_deletion_logs` | JSON array `DeletionLog[]` | PRD |
| `greentech_etamu_admin_session` | `AdminSession` (LocalStorage bila "ingat sesi", selain itu sessionStorage) | PRD |
| `greentech_etamu_schema_version` | string, mis. `"1"` | pendukung (migrasi masa depan) |
| `greentech_etamu_dashboard_last_seen` | ISO datetime terakhir admin membuka dashboard | pendukung FR-06 (indikator pendaftaran baru) |

Tiga key pertama berasal dari PRD; dua terakhir adalah pendukung implementasi yang tidak memuat PII.

## A4. Antarmuka repository (satu-satunya jalur data)

Semua method **async** (mengembalikan Promise) agar penggantian ke Supabase tidak mengubah UI.

```ts
interface VisitorRepository {
  list(): Promise<Visitor[]>;                       // data aktif, terbaru di atas
  getById(id: string): Promise<Visitor | null>;
  create(input: { fullName: string; institution: string; visitPurpose: VisitPurpose }): Promise<Visitor>;
  update(id: string, patch: { fullName?: string; institution?: string; visitPurpose?: VisitPurpose }): Promise<Visitor>;
  changeStatus(id: string, status: VisitorStatus): Promise<Visitor>;
  remove(id: string, reason: string): Promise<void>; // menulis DeletionLog + menghapus
  listDeletionLogs(): Promise<DeletionLog[]>;
}
```

Statistik (total, hari ini, per status) dan pencarian adalah **selector murni** di `src/domain`, dihitung dari hasil `list()`; bukan angka statis (FR-05).

### Aturan operasi
- **create:** validasi → set `id`, `registeredAt = now`, `updatedAt = now`, `status = WAITING` → tulis. Jika tulis gagal, lempar error; UI **tidak** menampilkan sukses (FR-03).
- **update:** hanya 3 field yang boleh berubah; `id`, `registeredAt`, `status` diabaikan; `updatedAt = now`.
- **changeStatus:** hanya 4 kode valid; `updatedAt = now`; `registeredAt` tetap.
- **remove:** tolak jika `reason.trim()` kosong. Urutan: tulis `DeletionLog` → hapus `Visitor`; bila langkah kedua gagal, batalkan log (rollback) agar tidak ada log tanpa penghapusan.
- **Pencarian:** satu kolom; cocok sebagian pada `fullName` **atau** `institution`; tidak peka huruf besar/kecil; abaikan spasi di tepi.
- **"Hari ini":** bandingkan tanggal kalender **Asia/Jakarta**, bukan UTC (tengah malam WIB = 17:00 UTC).
- **Ekspor PDF & statistik:** hanya data aktif (data terhapus tidak ikut).

## A5. Penanganan kegagalan penyimpanan
- Key kosong/tidak ada → anggap `[]`.
- JSON rusak / bentuk tidak valid → jangan menimpa diam-diam; tampilkan pesan, tawarkan reset **hanya** dengan konfirmasi admin; jangan crash.
- `localStorage` tidak tersedia / quota penuh / mode privat → tangkap `try/catch`, tampilkan error yang jelas.
- Validasi bentuk data saat dibaca (type guard), bukan hanya saat ditulis.
- Perubahan di tab lain pada browser yang sama dapat dideteksi via event `storage`; lintas perangkat **tidak** terdeteksi.

## A6. Data contoh
Sediakan seeder opsional (tombol/skrip eksplisit, bukan otomatis) yang membuat visitor dengan `isSample: true`. UI memberi penanda "CONTOH" pada baris tersebut, dan ada aksi "Hapus semua data contoh". Jangan memakai nama/angka dari mockup Stitch sebagai data nyata.

## A7. Keterbatasan yang harus dicatat di README
Data terikat browser/profil/origin/perangkat; tidak ada sinkronisasi lintas perangkat; notifikasi lintas perangkat tidak berfungsi; log penghapusan lokal bukan audit trail (PRD §12).

---

# BAGIAN B — Draft Skema Supabase (TAHAP 6 — JANGAN DIEKSEKUSI)

Tujuan: memetakan model MVP ke database bersama dengan Auth, RLS, dan penghapusan beralasan yang atomik. Retensi data dan audit produksi masih terbuka (D-05); sesuaikan setelah diputuskan.

## B1. Prinsip
1. Pengunjung **anonim** hanya boleh **menambah** data; tidak boleh membaca, mengubah, atau menghapus.
2. Hanya staf terautentikasi dengan peran yang sah yang boleh membaca/ubah/hapus.
3. Timestamp pendaftaran dibuat **server** (`now()`), tidak dipercaya dari klien, dan tidak dapat diubah.
4. Hapus + alasan + log berlangsung dalam **satu transaksi** (fungsi RPC).
5. RLS aktif di semua tabel; tidak ada akses tanpa policy.
6. Pemetaan field tetap: kolom `snake_case`, nilai enum sama dengan kode Bagian A.

## B2. Draft DDL (referensi)

```sql
-- DRAFT — jangan jalankan sebelum GATE-2.
create type visitor_status  as enum ('WAITING','ACCEPTED','COMPLETED','REJECTED');
create type visit_purpose   as enum ('MEETING','BUSINESS_VISIT','DELIVERY','ADMINISTRATION','INTERVIEW');
create type staff_role      as enum ('receptionist','admin');

create table public.visitors (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null check (length(btrim(full_name))  between 1 and 100),
  institution   text not null check (length(btrim(institution)) between 1 and 150),
  visit_purpose visit_purpose not null,
  status        visitor_status not null default 'WAITING',
  registered_at timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  is_sample     boolean not null default false
);
create index visitors_registered_at_idx on public.visitors (registered_at desc);
create index visitors_status_idx        on public.visitors (status);

create table public.deletion_logs (
  id           uuid primary key default gen_random_uuid(),
  visitor_id   uuid not null,
  visitor_name text not null,
  institution  text not null,
  reason       text not null check (length(btrim(reason)) between 1 and 500),
  deleted_at   timestamptz not null default now(),
  deleted_by   uuid references auth.users(id)
);

create table public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role    staff_role not null default 'receptionist',
  active  boolean not null default true
);

-- registered_at immutable + updated_at otomatis
create function public.visitors_guard() returns trigger language plpgsql as $$
begin
  new.registered_at := old.registered_at;
  new.id := old.id;
  new.updated_at := now();
  return new;
end $$;
create trigger visitors_guard_bu before update on public.visitors
  for each row execute function public.visitors_guard();

-- hapus + alasan + log atomik
create function public.delete_visitor(p_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare v public.visitors;
begin
  if not exists (select 1 from staff_profiles where user_id = auth.uid() and active) then
    raise exception 'forbidden';
  end if;
  if p_reason is null or length(btrim(p_reason)) = 0 then
    raise exception 'reason_required';
  end if;
  select * into v from visitors where id = p_id for update;
  if not found then raise exception 'not_found'; end if;
  insert into deletion_logs(visitor_id, visitor_name, institution, reason, deleted_by)
    values (v.id, v.full_name, v.institution, btrim(p_reason), auth.uid());
  delete from visitors where id = p_id;
end $$;
revoke all on function public.delete_visitor(uuid, text) from public, anon;
grant execute on function public.delete_visitor(uuid, text) to authenticated;
```

## B3. Draft RLS

```sql
alter table public.visitors      enable row level security;
alter table public.deletion_logs enable row level security;
alter table public.staff_profiles enable row level security;

-- Anonim: hanya INSERT, dengan nilai dipaksa aman
create policy visitors_anon_insert on public.visitors
  for insert to anon
  with check (status = 'WAITING' and is_sample = false);

-- Staf aktif: baca & ubah; hapus hanya lewat RPC
create policy visitors_staff_select on public.visitors
  for select to authenticated
  using (exists (select 1 from staff_profiles s where s.user_id = auth.uid() and s.active));
create policy visitors_staff_update on public.visitors
  for update to authenticated
  using (exists (select 1 from staff_profiles s where s.user_id = auth.uid() and s.active))
  with check (exists (select 1 from staff_profiles s where s.user_id = auth.uid() and s.active));

create policy deletion_logs_staff_select on public.deletion_logs
  for select to authenticated
  using (exists (select 1 from staff_profiles s where s.user_id = auth.uid() and s.active));
-- tidak ada policy INSERT/UPDATE/DELETE langsung pada deletion_logs (hanya via RPC)

create policy staff_self_select on public.staff_profiles
  for select to authenticated using (user_id = auth.uid());
```

Catatan desain Tahap 6:
- Perlindungan spam pada insert anonim: pertimbangkan Cloudflare Turnstile + Edge Function/rate limit, bukan insert langsung dari klien.
- `anon` tidak diberi `select`; halaman sukses memakai data yang baru dikirim di sisi klien, bukan membaca ulang dari database.
- Batasi kolom yang bisa di-update staf (hanya `full_name`, `institution`, `visit_purpose`, `status`) lewat `grant update (...)`.
- Role/permission detail (admin vs receptionist) ditentukan bersama pemilik.
- Uji: policy anon, staf nonaktif, percobaan ubah `registered_at`, hapus tanpa alasan, backup & restore.

## B4. Pemetaan LocalStorage → Supabase

| MVP | Supabase |
|---|---|
| `Visitor.id` | `visitors.id` |
| `fullName`/`institution`/`visitPurpose` | `full_name`/`institution`/`visit_purpose` |
| `registeredAt` (klien) | `registered_at` (server `now()`) |
| `status` | `status` |
| `updatedAt` | `updated_at` (trigger) |
| `DeletionLog` | `deletion_logs` (+ `deleted_by`) |
| `AdminSession` demo | Supabase Auth session |
| `VisitorRepository` lokal | implementasi Supabase untuk interface yang sama |

Migrasi data LocalStorage lama tidak otomatis (data tersebar per perangkat). Jika perlu, sediakan ekspor/impor JSON manual yang disetujui pemilik.

## B5. Pekerjaan yang TIDAK dilakukan sebelum GATE-2
Membuat project Supabase · menyimpan URL/anon key · membuat tabel/migrasi · mengaktifkan Auth · menginstal `@supabase/supabase-js` · memasang MCP Supabase.
