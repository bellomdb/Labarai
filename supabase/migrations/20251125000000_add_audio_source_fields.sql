-- Add missing fields to content_items table for audio and source attribution
-- Created: 2025-11-25

ALTER TABLE content_items ADD COLUMN IF NOT EXISTS audio_url TEXT;
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS source_url TEXT;

-- Add indexes for potential filtering/searching
CREATE INDEX IF NOT EXISTS idx_content_items_audio_url ON content_items(audio_url) WHERE audio_url IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_content_items_source_url ON content_items(source_url) WHERE source_url IS NOT NULL;

-- Notify PostgREST to reload the schema cache
NOTIFY pgrst, 'reload config';
