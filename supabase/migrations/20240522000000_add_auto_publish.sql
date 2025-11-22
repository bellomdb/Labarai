-- Add auto_publish and target_type columns to ai_tasks table if they don't exist

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_tasks' AND column_name = 'auto_publish') THEN
        ALTER TABLE ai_tasks ADD COLUMN auto_publish BOOLEAN DEFAULT FALSE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'ai_tasks' AND column_name = 'target_type') THEN
        ALTER TABLE ai_tasks ADD COLUMN target_type TEXT DEFAULT 'auto';
    END IF;
END $$;

-- Notify PostgREST to reload the schema cache
NOTIFY pgrst, 'reload config';
