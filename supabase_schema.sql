-- ==============================================================================
-- E-Tamu PT Greentech Indonesia — Supabase Schema DDL (Tahap 6)
-- Jalankan skrip ini di: https://supabase.com/dashboard/project/enlnianolidjoqjottav/sql/new
-- ==============================================================================

-- 1. Tabel visitors (Buku Tamu Digital)
CREATE TABLE IF NOT EXISTS public.visitors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  institution TEXT NOT NULL,
  visit_purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'WAITING',
  registered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_sample BOOLEAN NOT NULL DEFAULT false
);

-- 2. Tabel deletion_logs (Audit Trail Penghapusan Tamu)
CREATE TABLE IF NOT EXISTS public.deletion_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id UUID NOT NULL,
  visitor_name TEXT NOT NULL,
  institution TEXT NOT NULL,
  reason TEXT NOT NULL,
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_by TEXT NOT NULL DEFAULT 'Admin Front Desk'
);

-- 3. Trigger otomatis untuk memperbarui updated_at saat data diubah
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_visitors_updated_at ON public.visitors;
CREATE TRIGGER trigger_set_visitors_updated_at
BEFORE UPDATE ON public.visitors
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- 4. Stored Procedure RPC delete_visitor (Transaksi atomik)
CREATE OR REPLACE FUNCTION delete_visitor(p_id UUID, p_reason TEXT)
RETURNS VOID AS $$
DECLARE
  v_visitor public.visitors%ROWTYPE;
BEGIN
  SELECT * INTO v_visitor FROM public.visitors WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data tamu dengan ID % tidak ditemukan', p_id;
  END IF;

  INSERT INTO public.deletion_logs (visitor_id, visitor_name, institution, reason, deleted_at)
  VALUES (v_visitor.id, v_visitor.full_name, v_visitor.institution, p_reason, now());

  DELETE FROM public.visitors WHERE id = p_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Row Level Security (RLS)
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deletion_logs ENABLE ROW LEVEL SECURITY;

-- Policy untuk tabel visitors
DROP POLICY IF EXISTS "Public can insert visitors" ON public.visitors;
CREATE POLICY "Public can insert visitors" ON public.visitors
FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow select visitors" ON public.visitors;
CREATE POLICY "Allow select visitors" ON public.visitors
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow update visitors" ON public.visitors;
CREATE POLICY "Allow update visitors" ON public.visitors
FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete visitors" ON public.visitors;
CREATE POLICY "Allow delete visitors" ON public.visitors
FOR DELETE USING (true);

-- Policy untuk tabel deletion_logs
DROP POLICY IF EXISTS "Allow select deletion_logs" ON public.deletion_logs;
CREATE POLICY "Allow select deletion_logs" ON public.deletion_logs
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow insert deletion_logs" ON public.deletion_logs;
CREATE POLICY "Allow insert deletion_logs" ON public.deletion_logs
FOR INSERT WITH CHECK (true);

-- 6. Aktifkan Realtime WebSocket Supabase untuk tabel visitors
ALTER PUBLICATION supabase_realtime ADD TABLE public.visitors;


-- ==============================================================================
-- 7. Autentikasi & Manajemen Pengguna Petugas (admin_users)
-- ==============================================================================

-- Aktifkan ekstensi pgcrypto untuk enkripsi bcrypt aman kata sandi
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Tabel admin_users (Akun Petugas Front Desk)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Petugas Front Desk',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view admin users" ON public.admin_users;
CREATE POLICY "Public can view admin users" ON public.admin_users
FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can insert admin users" ON public.admin_users;
CREATE POLICY "Public can insert admin users" ON public.admin_users
FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update admin users" ON public.admin_users;
CREATE POLICY "Public can update admin users" ON public.admin_users
FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete admin users" ON public.admin_users;
CREATE POLICY "Public can delete admin users" ON public.admin_users
FOR DELETE USING (true);

-- RPC Autentikasi Petugas (Login aman tanpa ekspos hash kata sandi ke client)
CREATE OR REPLACE FUNCTION authenticate_admin(p_username TEXT, p_password TEXT)
RETURNS TABLE (
  id UUID,
  username TEXT,
  full_name TEXT,
  role TEXT,
  is_active BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.username,
    u.full_name,
    u.role,
    u.is_active
  FROM public.admin_users u
  WHERE lower(trim(u.username)) = lower(trim(p_username))
    AND u.is_active = true
    AND u.password_hash = crypt(p_password, u.password_hash);

  -- Perbarui timestamp last_login_at jika cocok
  UPDATE public.admin_users
  SET last_login_at = now()
  WHERE lower(trim(public.admin_users.username)) = lower(trim(p_username))
    AND public.admin_users.is_active = true
    AND public.admin_users.password_hash = crypt(p_password, public.admin_users.password_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC Tambah Akun Petugas Baru dengan hashing bcrypt
CREATE OR REPLACE FUNCTION create_admin_user(
  p_username TEXT,
  p_full_name TEXT,
  p_password TEXT,
  p_role TEXT DEFAULT 'Petugas Front Desk'
)
RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  IF length(trim(p_username)) < 3 THEN
    RAISE EXCEPTION 'Username minimal 3 karakter';
  END IF;
  IF length(trim(p_password)) < 6 THEN
    RAISE EXCEPTION 'Kata sandi minimal 6 karakter';
  END IF;

  INSERT INTO public.admin_users (username, full_name, password_hash, role)
  VALUES (
    lower(trim(p_username)),
    trim(p_full_name),
    crypt(p_password, gen_salt('bf', 10)),
    COALESCE(NULLIF(trim(p_role), ''), 'Petugas Front Desk')
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Akun admin awal bawaan (Username: admin, Kata Sandi: admin123)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.admin_users WHERE username = 'admin') THEN
    INSERT INTO public.admin_users (username, full_name, password_hash, role)
    VALUES (
      'admin',
      'Administrator Utama',
      crypt('admin123', gen_salt('bf', 10)),
      'Administrator'
    );
  END IF;
END $$;
