-- ============================================================
-- Script to Enable Direct Password Reset (No Email Required)
-- 
-- CARA MENGGUNAKAN:
-- 1. Buka Supabase Dashboard Anda.
-- 2. Pilih menu "SQL Editor" di panel kiri.
-- 3. Klik "New query" dan beri nama "Reset Password RPC".
-- 4. Salin (copy) seluruh isi script ini dan tempel (paste) di editor.
-- 5. Klik tombol "Run" di bagian kanan bawah.
-- ============================================================

CREATE OR REPLACE FUNCTION public.reset_user_password(user_email text, new_password text)
RETURNS boolean AS $$
BEGIN
  -- Update password di tabel auth.users menggunakan fungsi crypt pgcrypto
  UPDATE auth.users
  SET 
    encrypted_password = crypt(new_password, gen_salt('bf')),
    updated_at = now()
  WHERE email = user_email;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
