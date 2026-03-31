-- ============================================================
-- Migration: Add RLS policies for blog view counting
-- Allows anonymous read + upsert for the views table
-- ============================================================

-- Policy: anyone can read view counts (public social proof)
CREATE POLICY "views_public_read"
  ON views FOR SELECT
  TO anon, authenticated
  USING (true);

-- Policy: anyone can insert a new view record
CREATE POLICY "views_public_insert"
  ON views FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Policy: anyone can increment the counter
CREATE POLICY "views_public_update"
  ON views FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Add a convenient upsert function for atomic increment
CREATE OR REPLACE FUNCTION increment_view_count(p_slug TEXT)
RETURNS INTEGER AS $$
DECLARE
  new_count INTEGER;
BEGIN
  INSERT INTO views (blog_slug, count, updated_at)
  VALUES (p_slug, 1, NOW())
  ON CONFLICT (blog_slug)
  DO UPDATE SET count = views.count + 1, updated_at = NOW()
  RETURNING count INTO new_count;

  RETURN new_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
