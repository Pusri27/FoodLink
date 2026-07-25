-- ==========================================
-- UNIFIED FOODLINK SUPABASE SETUP SCRIPT
-- Run this in your Supabase SQL Editor (SQL Editor -> New Query)
-- This script safely creates all tables, columns, policies, and RPC functions.
-- ==========================================

-- 1. Create or Enhance profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email text NOT NULL,
  role text NOT NULL CHECK (role IN ('donor', 'recipient', 'courier', 'admin')),
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Safely add all columns to profiles if they don't exist
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Pending Verification';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS permit_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_category TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS business_address TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tax_id TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS surplus_types TEXT[];
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pickup_start TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pickup_end TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS registration_number TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mission_statement TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS coverage_area TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS population_served TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cold_storage_available BOOLEAN;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ambient_capacity TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS daily_recipient_count INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS contact_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS contact_phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS pickup_addresses JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS team_members JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS notification_settings JSONB DEFAULT '{"email": true, "sms": true, "transitUpdates": true, "weeklyDigest": false}'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS total_meals_donated INTEGER DEFAULT 14208;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS co2_saved NUMERIC DEFAULT 4.2;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS impact_score INTEGER DEFAULT 98;

-- Make sure constraints and defaults are correct
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('donor', 'recipient', 'courier', 'admin'));

-- Backfill existing profiles to Active to ensure they can log in
UPDATE public.profiles SET status = 'Active' WHERE status IS NULL;

-- Create is_admin helper function to bypass RLS recursion safely
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN (
    (auth.jwt() ->> 'email') = 'admin@foodlink.org' OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS for profiles table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Select/Insert policies for profiles
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone." ON public.profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert a profile." ON public.profiles;
CREATE POLICY "Anyone can insert a profile." ON public.profiles
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can update their own profile." ON public.profiles;
CREATE POLICY "Users can update their own profile." ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Admin policies for updating and deleting user profiles using is_admin() helper
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (
    public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete any profile" ON public.profiles;
CREATE POLICY "Admins can delete any profile" ON public.profiles
  FOR DELETE TO authenticated
  USING (
    public.is_admin()
  );

-- Trigger to automatically delete the authentication user when their profile row is deleted
CREATE OR REPLACE FUNCTION public.handle_profile_deleted()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM auth.users WHERE id = OLD.id) THEN
    DELETE FROM auth.users WHERE id = OLD.id;
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_deleted ON public.profiles;
CREATE TRIGGER on_profile_deleted
  AFTER DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_profile_deleted();


-- 2. Create reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  type text NOT NULL CHECK (type IN ('donor', 'recipient')),
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  text text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Reviews are viewable by everyone." ON public.reviews;
CREATE POLICY "Reviews are viewable by everyone." ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Anyone can insert a review." ON public.reviews;
CREATE POLICY "Anyone can insert a review." ON public.reviews FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Anyone can update a review." ON public.reviews;
CREATE POLICY "Anyone can update a review." ON public.reviews FOR UPDATE USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "Anyone can delete a review." ON public.reviews;
CREATE POLICY "Anyone can delete a review." ON public.reviews FOR DELETE USING (true);


-- 3. Create articles table
CREATE TABLE IF NOT EXISTS public.articles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  category text NOT NULL,
  tag_icon text NOT NULL,
  tag_class text NOT NULL,
  tag_label text,
  title text NOT NULL,
  description text NOT NULL,
  content text,
  read_time text NOT NULL,
  image text,
  col_span text,
  is_special boolean DEFAULT false,
  text_only boolean DEFAULT false,
  views integer DEFAULT 0,
  total_read_duration integer DEFAULT 0,
  read_duration_count integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Safely add views and duration columns to articles if they don't exist (migration)
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS views integer DEFAULT 0;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS total_read_duration integer DEFAULT 0;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS read_duration_count integer DEFAULT 0;

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Articles are viewable by everyone." ON public.articles;
CREATE POLICY "Articles are viewable by everyone." ON public.articles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Anyone can insert an article." ON public.articles;
CREATE POLICY "Anyone can insert an article." ON public.articles FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Anyone can update an article." ON public.articles;
CREATE POLICY "Anyone can update an article." ON public.articles FOR UPDATE USING (true) WITH CHECK (true);


-- 4. Create newsletter_subscribers table
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  email text NOT NULL UNIQUE,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter." ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter." ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);


-- 5. Create contact_messages table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  inquiry_type text NOT NULL,
  message text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can insert a contact message." ON public.contact_messages;
CREATE POLICY "Anyone can insert a contact message." ON public.contact_messages FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Contact messages are viewable by everyone." ON public.contact_messages;
CREATE POLICY "Contact messages are viewable by everyone." ON public.contact_messages FOR SELECT USING (true);


-- 6. Create complaints table
CREATE TABLE IF NOT EXISTS public.complaints (
  id TEXT PRIMARY KEY,
  "userInit" TEXT,
  reporter TEXT,
  type TEXT,
  description TEXT,
  icon TEXT,
  priority TEXT,
  "priorityStyle" TEXT,
  status TEXT,
  "statusColor" TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.complaints;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.complaints FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 7. Create settings table
CREATE TABLE IF NOT EXISTS public.settings (
  id INT PRIMARY KEY DEFAULT 1,
  proximity_bias INT DEFAULT 85,
  perishability_urgency INT DEFAULT 92,
  algo_strategy TEXT DEFAULT 'Optimized Efficiency',
  maintenance_mode BOOLEAN DEFAULT false,
  new_registrations BOOLEAN DEFAULT true,
  high_demand_alert NUMERIC DEFAULT 10,
  courier_matching_window INT DEFAULT 15,
  min_inventory_value NUMERIC DEFAULT 50,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.settings (id, proximity_bias, perishability_urgency, algo_strategy, maintenance_mode, new_registrations, high_demand_alert, courier_matching_window, min_inventory_value)
VALUES (1, 85, 92, 'Optimized Efficiency', false, true, 10, 15, 50)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.settings;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.settings FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 8. Create activities table
CREATE TABLE IF NOT EXISTS public.activities (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL,
  icon TEXT NOT NULL,
  title TEXT DEFAULT '',
  text TEXT NOT NULL,
  location TEXT DEFAULT '',
  time TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.activities;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.activities FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 9. Create matches table
CREATE TABLE IF NOT EXISTS public.matches (
  id TEXT PRIMARY KEY,
  score INT NOT NULL,
  level TEXT NOT NULL,
  donor TEXT NOT NULL,
  "donorSub" TEXT NOT NULL,
  recipient TEXT NOT NULL,
  "recipientSub" TEXT NOT NULL,
  status TEXT NOT NULL,
  "statusStyle" TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.matches;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.matches FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 10. Create heatmap_cells table
CREATE TABLE IF NOT EXISTS public.heatmap_cells (
  id INT PRIMARY KEY,
  day TEXT NOT NULL,
  values INT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.heatmap_cells ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.heatmap_cells;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.heatmap_cells FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 11. Create metrics table
CREATE TABLE IF NOT EXISTS public.metrics (
  key TEXT PRIMARY KEY,
  value NUMERIC NOT NULL,
  label TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.metrics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.metrics;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.metrics FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- 12. Enable Supabase Realtime publication safely
DO $$
DECLARE
    t text;
    tables text[] := ARRAY['profiles', 'complaints', 'settings', 'activities', 'matches', 'heatmap_cells', 'metrics'];
BEGIN
    FOREACH t IN ARRAY tables LOOP
        -- Check if the table is already in the publication
        IF NOT EXISTS (
            SELECT 1 FROM pg_publication_rel pr
            JOIN pg_publication p ON pr.prpubid = p.oid
            JOIN pg_class c ON pr.prrelid = c.oid
            JOIN pg_namespace n ON c.relnamespace = n.oid
            WHERE p.pubname = 'supabase_realtime'
              AND n.nspname = 'public'
              AND c.relname = t
        ) THEN
            EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
        END IF;
    END LOOP;
END $$;


-- 13. Create Trigger to Automatically Create Profile Row on User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  default_role text;
BEGIN
  -- Determine role from metadata or default to 'donor'
  default_role := COALESCE(new.raw_user_meta_data->>'role', 'donor');
  
  -- Insert profile row
  INSERT INTO public.profiles (id, email, role, status, name)
  VALUES (
    new.id,
    new.email,
    default_role,
    CASE 
      WHEN default_role = 'admin' OR default_role = 'courier' THEN 'Active'
      ELSE 'Pending Verification'
    END,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger safely
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 14. Create donor_listings table (for Donor Dashboard)
CREATE TABLE IF NOT EXISTS public.donor_listings (
  id TEXT PRIMARY KEY,
  donor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  contents TEXT NOT NULL,
  quantity TEXT NOT NULL,
  weight NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'Pending Pickup',
  category TEXT NOT NULL,
  date DATE DEFAULT CURRENT_DATE,
  expiration TIMESTAMP WITH TIME ZONE,
  expiry_text TEXT,
  location TEXT,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.donor_listings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Donors can manage own listings" ON public.donor_listings;
CREATE POLICY "Donors can manage own listings" ON public.donor_listings
  FOR ALL TO authenticated
  USING (donor_id = auth.uid() OR public.is_admin())
  WITH CHECK (donor_id = auth.uid());

-- Allow all authenticated users (recipients) to view listings
DROP POLICY IF EXISTS "Anyone can view listings" ON public.donor_listings;
CREATE POLICY "Anyone can view listings" ON public.donor_listings
  FOR SELECT TO authenticated
  USING (true);

-- Allow all authenticated users to update listings status (e.g. set to 'Pending Pickup' when claiming)
DROP POLICY IF EXISTS "Anyone can update listings" ON public.donor_listings;
CREATE POLICY "Anyone can update listings" ON public.donor_listings
  FOR UPDATE TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add donor_listings to realtime
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_publication p ON pr.prpubid = p.oid
    JOIN pg_class c ON pr.prrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE p.pubname = 'supabase_realtime'
      AND n.nspname = 'public'
      AND c.relname = 'donor_listings'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.donor_listings;
  END IF;
END $$;


-- 15. Create requests table (self-pickup order flow for Donor Dashboard)
-- Status flow: 'Pending' → 'Ready for Pickup' → 'Completed' | 'Rejected'
CREATE TABLE IF NOT EXISTS public.requests (
  id TEXT PRIMARY KEY,
  donor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_id TEXT REFERENCES public.donor_listings(id) ON DELETE SET NULL,
  -- Requester info
  organization TEXT NOT NULL,
  location TEXT,
  time_ago TEXT,
  -- Request content
  request_text TEXT NOT NULL,
  icon TEXT DEFAULT 'volunteer_activism',
  badges JSONB DEFAULT '[]'::jsonb,
  -- Status lifecycle
  status TEXT DEFAULT 'Pending', -- 'Pending' | 'Ready for Pickup' | 'Completed' | 'Rejected'
  -- Pickup metadata (populated on approval)
  pickup_code TEXT,         -- e.g. "FLK-2847" — shown to requester to present at pickup
  pickup_location TEXT,     -- e.g. "Warehouse B, Loading Dock 4"
  pickup_note TEXT,         -- e.g. "Please bring a bag, available until 5 PM"
  pickup_ready_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;

-- Allow donors to manage requests submitted to them
DROP POLICY IF EXISTS "Donors can view and update own requests" ON public.requests;
CREATE POLICY "Donors can view and update own requests" ON public.requests
  FOR ALL TO authenticated
  USING (donor_id = auth.uid() OR public.is_admin())
  WITH CHECK (donor_id = auth.uid() OR public.is_admin());

-- Allow recipients to view their own requests
DROP POLICY IF EXISTS "Recipients can view own requests" ON public.requests;
CREATE POLICY "Recipients can view own requests" ON public.requests
  FOR SELECT TO authenticated
  USING (recipient_id = auth.uid() OR public.is_admin());

-- Allow recipients to insert requests
DROP POLICY IF EXISTS "Recipients can insert requests" ON public.requests;
CREATE POLICY "Recipients can insert requests" ON public.requests
  FOR INSERT TO authenticated
  WITH CHECK (recipient_id = auth.uid());

-- Add requests to realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_publication p ON pr.prpubid = p.oid
    JOIN pg_class c ON pr.prrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE p.pubname = 'supabase_realtime' AND n.nspname = 'public' AND c.relname = 'requests'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.requests;
  END IF;
END $$;


-- 16. Create users table (for Admin Dashboard)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  type TEXT NOT NULL,
  region TEXT,
  status TEXT DEFAULT 'Pending',
  "joinedDate" TEXT,
  avatar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.users;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.users FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Add users to realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_publication p ON pr.prpubid = p.oid
    JOIN pg_class c ON pr.prrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE p.pubname = 'supabase_realtime' AND n.nspname = 'public' AND c.relname = 'users'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
  END IF;
END $$;


-- 17. Create applications table (for Admin Dashboard Verification Queue)
CREATE TABLE IF NOT EXISTS public.applications (
  id TEXT PRIMARY KEY,
  "businessName" TEXT NOT NULL,
  type TEXT,
  region TEXT,
  "timeAgo" TEXT,
  priority BOOLEAN DEFAULT false,
  status TEXT,
  "directorName" TEXT,
  "directorTitle" TEXT,
  avatar TEXT,
  "taxId" TEXT,
  "faceMatch" TEXT,
  address TEXT,
  docs JSONB DEFAULT '[]'::jsonb,
  "aiAnalysis" TEXT,
  capacity TEXT,
  "capacityPct" NUMERIC,
  logistics TEXT[],
  history TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read/write access for all authenticated users" ON public.applications;
CREATE POLICY "Enable read/write access for all authenticated users" ON public.applications FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Add applications to realtime publication
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_rel pr
    JOIN pg_publication p ON pr.prpubid = p.oid
    JOIN pg_class c ON pr.prrelid = c.oid
    JOIN pg_namespace n ON c.relnamespace = n.oid
    WHERE p.pubname = 'supabase_realtime' AND n.nspname = 'public' AND c.relname = 'applications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
  END IF;
END $$;


-- 18. Create storage buckets for avatars and listings
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true) 
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('listings', 'listings', true) 
ON CONFLICT (id) DO NOTHING;

-- Policies for public access to avatars bucket
DROP POLICY IF EXISTS "Public Access Avatars" ON storage.objects;
CREATE POLICY "Public Access Avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Upload Access Avatars" ON storage.objects;
CREATE POLICY "Upload Access Avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Update Access Avatars" ON storage.objects;
CREATE POLICY "Update Access Avatars" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars');

-- Policies for public access to listings bucket
DROP POLICY IF EXISTS "Public Access Listings" ON storage.objects;
CREATE POLICY "Public Access Listings" ON storage.objects FOR SELECT USING (bucket_id = 'listings');

DROP POLICY IF EXISTS "Upload Access Listings" ON storage.objects;
CREATE POLICY "Upload Access Listings" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'listings');

DROP POLICY IF EXISTS "Update Access Listings" ON storage.objects;
CREATE POLICY "Update Access Listings" ON storage.objects FOR UPDATE USING (bucket_id = 'listings');


-- 19. Direct Password Reset RPC Function
CREATE OR REPLACE FUNCTION public.reset_user_password(user_email text, new_password text)
RETURNS boolean AS $$
BEGIN
  UPDATE auth.users
  SET 
    encrypted_password = crypt(new_password, gen_salt('bf')),
    updated_at = now()
  WHERE email = user_email;
  
  RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 20. Migration/Fix for camelCase columns
DO $$
BEGIN
  -- Fix complaints table columns
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='complaints' AND column_name='userinit') THEN
    ALTER TABLE public.complaints RENAME COLUMN userinit TO "userInit";
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='complaints' AND column_name='description') THEN
    ALTER TABLE public.complaints ADD COLUMN description TEXT;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='complaints' AND column_name='prioritystyle') THEN
    ALTER TABLE public.complaints RENAME COLUMN prioritystyle TO "priorityStyle";
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='complaints' AND column_name='statuscolor') THEN
    ALTER TABLE public.complaints RENAME COLUMN statuscolor TO "statusColor";
  END IF;

  -- Fix matches table columns
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='matches' AND column_name='donorsub') THEN
    ALTER TABLE public.matches RENAME COLUMN donorsub TO "donorSub";
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='matches' AND column_name='recipientsub') THEN
    ALTER TABLE public.matches RENAME COLUMN recipientsub TO "recipientSub";
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='matches' AND column_name='statusstyle') THEN
    ALTER TABLE public.matches RENAME COLUMN statusstyle TO "statusStyle";
  END IF;
END $$;
