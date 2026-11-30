-- Add rating column to testimonials table
-- Run in Supabase SQL Editor

ALTER TABLE testimonials ADD COLUMN IF NOT EXISTS rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5);
