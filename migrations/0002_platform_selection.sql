-- Add explicit platform availability to each saved sharing link.
-- Existing links retain both Facebook and Pinterest routes by default.
ALTER TABLE links ADD COLUMN platforms TEXT NOT NULL DEFAULT 'facebook,pinterest';
