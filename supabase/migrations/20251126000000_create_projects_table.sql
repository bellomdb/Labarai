-- Migration: Create projects table for corporate site
-- This table stores all Masanawa projects/apps for the launcher

CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    url TEXT NOT NULL,
    icon_letter TEXT DEFAULT 'M', -- Single letter for icon (e.g., 'L' for Labarai)
    icon_color TEXT DEFAULT '#008000', -- Hex color for icon background
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'coming_soon', 'maintenance')),
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default projects
INSERT INTO public.projects (name, slug, description, url, icon_letter, icon_color, order_index, status) VALUES
    ('Labarai', 'labarai', 'Hausa news and knowledge platform', 'http://localhost:4321', 'L', '#008000', 1, 'active'),
    ('Profile', 'profile', 'Founder profile and portfolio', '/profile', 'P', '#FFD700', 2, 'active')
ON CONFLICT (slug) DO NOTHING;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_order ON public.projects(order_index);

-- Enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access" ON public.projects
    FOR SELECT USING (true);

-- Allow authenticated users to insert/update (for admin)
CREATE POLICY "Allow authenticated insert" ON public.projects
    FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated update" ON public.projects
    FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated delete" ON public.projects
    FOR DELETE TO authenticated USING (true);
