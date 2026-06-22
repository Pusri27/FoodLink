-- ==========================================
-- Supabase Schema Update & Integration Script
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. Update public.profiles table check constraint to support 'admin'
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('donor', 'recipient', 'courier', 'admin'));

-- 2. Create the logistics users database table
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  type TEXT NOT NULL,
  region TEXT NOT NULL,
  status TEXT NOT NULL,
  joinedDate TEXT NOT NULL,
  avatar TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.users FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 3. Create the verification queue applications table
CREATE TABLE IF NOT EXISTS public.applications (
  id TEXT PRIMARY KEY,
  businessName TEXT NOT NULL,
  type TEXT NOT NULL,
  region TEXT NOT NULL,
  timeAgo TEXT NOT NULL,
  priority BOOLEAN DEFAULT false NOT NULL,
  status TEXT NOT NULL,
  directorName TEXT,
  directorTitle TEXT,
  avatar TEXT,
  taxId TEXT,
  faceMatch TEXT,
  address TEXT,
  docs JSONB,
  aiAnalysis TEXT,
  capacity TEXT,
  capacityPct INTEGER,
  logistics TEXT[],
  history TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for applications table
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.applications FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 4. Create the complaints/tickets table
CREATE TABLE IF NOT EXISTS public.complaints (
  id TEXT PRIMARY KEY,
  userInit TEXT,
  reporter TEXT,
  type TEXT,
  icon TEXT,
  priority TEXT,
  priorityStyle TEXT,
  status TEXT,
  statusColor TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for complaints table
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.complaints FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 5. Create the global settings table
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

-- Insert default row for settings
INSERT INTO public.settings (id, proximity_bias, perishability_urgency, algo_strategy, maintenance_mode, new_registrations, high_demand_alert, courier_matching_window, min_inventory_value)
VALUES (1, 85, 92, 'Optimized Efficiency', false, true, 10, 15, 50)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS for settings table
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 6. Create the activities table
CREATE TABLE IF NOT EXISTS public.activities (
  id INT PRIMARY KEY,
  type TEXT NOT NULL,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  text TEXT NOT NULL,
  location TEXT NOT NULL,
  time TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for activities table
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.activities FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 7. Create the matches table
CREATE TABLE IF NOT EXISTS public.matches (
  id TEXT PRIMARY KEY,
  score INT NOT NULL,
  level TEXT NOT NULL,
  donor TEXT NOT NULL,
  donorSub TEXT NOT NULL,
  recipient TEXT NOT NULL,
  recipientSub TEXT NOT NULL,
  status TEXT NOT NULL,
  statusStyle TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for matches table
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.matches FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 8. Create the heatmap_cells table
CREATE TABLE IF NOT EXISTS public.heatmap_cells (
  id INT PRIMARY KEY,
  day TEXT NOT NULL,
  values INT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for heatmap_cells table
ALTER TABLE public.heatmap_cells ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.heatmap_cells FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 9. Create the metrics table
CREATE TABLE IF NOT EXISTS public.metrics (
  key TEXT PRIMARY KEY,
  value NUMERIC NOT NULL,
  label TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for metrics table
ALTER TABLE public.metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read/write access for all authenticated users"
  ON public.metrics FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

