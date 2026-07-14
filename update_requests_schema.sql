-- ====================================================================
-- FOODLINK DATABASE SCHEMA UPDATE - CONNECT DONOR LISTINGS & RECIPIENTS
-- Run this script in your Supabase SQL Editor (SQL Editor -> New Query)
-- ====================================================================

-- 1. Add missing columns (recipient_id, listing_id, and pickup details) to requests table
ALTER TABLE public.requests 
  ADD COLUMN IF NOT EXISTS recipient_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS listing_id TEXT REFERENCES public.donor_listings(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS pickup_code TEXT,
  ADD COLUMN IF NOT EXISTS pickup_location TEXT,
  ADD COLUMN IF NOT EXISTS pickup_note TEXT,
  ADD COLUMN IF NOT EXISTS pickup_ready_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMP WITH TIME ZONE;

-- 2. Update RLS policies on donor_listings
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

-- 3. Update RLS policies on requests
-- Remove old restrictive policy
DROP POLICY IF EXISTS "Donors can manage own requests" ON public.requests;

-- Allow donors (and admins) to view and update requests submitted to them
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

-- Allow recipients to insert requests (needed when claiming listings)
DROP POLICY IF EXISTS "Recipients can insert requests" ON public.requests;
CREATE POLICY "Recipients can insert requests" ON public.requests
  FOR INSERT TO authenticated
  WITH CHECK (recipient_id = auth.uid());
