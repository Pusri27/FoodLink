-- ============================================================
-- Script Set Role Admin
-- 
-- SEBELUM menjalankan script ini:
-- 1. Buka Supabase Dashboard → Authentication → Users
-- 2. Klik "Add user" → "Create new user"
-- 3. Isi email dan password admin kamu, lalu klik Create
-- 4. Baru jalankan script ini
-- ============================================================

-- Ganti email di bawah dengan email admin yang baru kamu buat
UPDATE public.profiles
SET 
  role = 'admin',
  name = 'Admin'         -- Ganti nama jika perlu
WHERE email = 'admin@foodlink.org';   -- ← Ganti dengan email admin kamu

-- Cek hasilnya
SELECT id, email, role, name FROM public.profiles WHERE role = 'admin';
