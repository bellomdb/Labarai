-- Update projects table to support dedicated pages and SEO
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS slug text UNIQUE,
ADD COLUMN IF NOT EXISTS content text, -- Markdown content for the full page
ADD COLUMN IF NOT EXISTS seo_title text,
ADD COLUMN IF NOT EXISTS seo_description text,
ADD COLUMN IF NOT EXISTS status text DEFAULT 'draft'; -- Ensure status column exists

-- Create an index on slug for faster lookups
CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);

-- Update existing projects to have a slug based on their name (basic fallback)
UPDATE projects 
SET slug = lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) 
WHERE slug IS NULL;

-- Make slug not null after population
ALTER TABLE projects ALTER COLUMN slug SET NOT NULL;
