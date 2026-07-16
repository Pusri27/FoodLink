-- Fix: Add missing UPDATE and DELETE RLS policies for the reviews table
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/qhqlwdjfymjhxupzdbpr/sql

DROP POLICY IF EXISTS "Anyone can update a review." ON public.reviews;
CREATE POLICY "Anyone can update a review." ON public.reviews FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete a review." ON public.reviews;
CREATE POLICY "Anyone can delete a review." ON public.reviews FOR DELETE USING (true);
