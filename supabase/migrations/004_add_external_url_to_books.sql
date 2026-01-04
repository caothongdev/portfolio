-- Add external_url column to books table
-- This allows linking to external book review websites instead of internal pages
ALTER TABLE books ADD COLUMN IF NOT EXISTS external_url TEXT;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_books_external_url ON books(external_url) WHERE external_url IS NOT NULL;

-- Comment explaining the column
COMMENT ON COLUMN books.external_url IS 'URL to external website with detailed book review/summary';
