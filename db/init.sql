-- Masanawa Database Initialization Script
-- This script is idempotent: it can be run multiple times without breaking existing data.

-- 1. ENABLE EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. CREATE TABLES

-- Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT DEFAULT 'user', -- 'admin', 'editor', 'user'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Content Items Table
CREATE TABLE IF NOT EXISTS content_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL, -- 'news', 'reference', 'howto', etc.
    summary TEXT,
    content TEXT,
    status TEXT DEFAULT 'draft', -- 'draft', 'published', 'archived', 'pending_review'
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    tags TEXT[],
    author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    author_name TEXT,
    audio_url TEXT,
    image_url TEXT,
    views INTEGER DEFAULT 0,
    confidence_score FLOAT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

-- Comments Table
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Tasks Table
CREATE TABLE IF NOT EXISTS ai_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
    target_type TEXT,
    auto_publish BOOLEAN DEFAULT FALSE,
    scheduled_for TIMESTAMPTZ DEFAULT NOW(),
    result_content_id UUID REFERENCES content_items(id) ON DELETE SET NULL,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- System Settings Table
CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subscribers Table
CREATE TABLE IF NOT EXISTS subscribers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT NOT NULL UNIQUE,
    status TEXT DEFAULT 'active', -- 'active', 'unsubscribed'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent Logs Table
CREATE TABLE IF NOT EXISTS agent_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL,
    status TEXT NOT NULL, -- 'success', 'failure'
    details JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ENABLE ROW LEVEL SECURITY
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;

-- 4. CLEANUP EXISTING POLICIES
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can update any profile" ON profiles;
DROP POLICY IF EXISTS "Public can view published content" ON content_items;
DROP POLICY IF EXISTS "Admins can do everything with content" ON content_items;
DROP POLICY IF EXISTS "Admins and Editors can manage content" ON content_items;
DROP POLICY IF EXISTS "Public can view categories" ON categories;
DROP POLICY IF EXISTS "Admins can manage categories" ON categories;
DROP POLICY IF EXISTS "Public can view comments" ON comments;
DROP POLICY IF EXISTS "Authenticated users can insert comments" ON comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON comments;
DROP POLICY IF EXISTS "Admins can manage AI tasks" ON ai_tasks;
DROP POLICY IF EXISTS "Admins can manage system settings" ON system_settings;
DROP POLICY IF EXISTS "Anyone can subscribe" ON subscribers;
DROP POLICY IF EXISTS "Admins can view subscribers" ON subscribers;
DROP POLICY IF EXISTS "Admins can manage agent logs" ON agent_logs;

-- 5. DEFINE POLICIES

-- PROFILES
CREATE POLICY "Public profiles are viewable by everyone" 
ON profiles FOR SELECT 
USING (true);

CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Admins can update any profile" 
ON profiles FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- CONTENT ITEMS
CREATE POLICY "Public can view published content" 
ON content_items FOR SELECT 
USING (status = 'published');

CREATE POLICY "Admins and Editors can manage content" 
ON content_items FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND (profiles.role = 'admin' OR profiles.role = 'editor')
  )
);

-- CATEGORIES
CREATE POLICY "Public can view categories" 
ON categories FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage categories" 
ON categories FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- COMMENTS
CREATE POLICY "Public can view comments" 
ON comments FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can insert comments" 
ON comments FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can delete own comments" 
ON comments FOR DELETE 
USING (
  auth.uid() = user_id 
  OR 
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- AI TASKS
CREATE POLICY "Admins can manage AI tasks" 
ON ai_tasks FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- SYSTEM SETTINGS
CREATE POLICY "Admins can manage system settings" 
ON system_settings FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- SUBSCRIBERS
CREATE POLICY "Anyone can subscribe" 
ON subscribers FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view subscribers" 
ON subscribers FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- AGENT LOGS
CREATE POLICY "Admins can manage agent logs" 
ON agent_logs FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- 6. STORAGE SETUP (Optional, uncomment if needed)
-- INSERT INTO storage.buckets (id, name) VALUES ('content-images', 'content-images') ON CONFLICT DO NOTHING;
-- DROP POLICY IF EXISTS "Public Access" ON storage.objects;
-- DROP POLICY IF EXISTS "Staff Upload" ON storage.objects;
-- CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING ( bucket_id = 'content-images' );
-- CREATE POLICY "Staff Upload" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'content-images' AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND (role = 'admin' OR role = 'editor')) );

-- 7. FUNCTIONS AND TRIGGERS

-- Rate Limiting Function
CREATE OR REPLACE FUNCTION check_rate_limit(ip text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  request_count int;
BEGIN
  CREATE TABLE IF NOT EXISTS rate_limits (
    ip text PRIMARY KEY,
    count int DEFAULT 1,
    last_request timestamp DEFAULT now()
  );

  DELETE FROM rate_limits WHERE last_request < now() - interval '1 minute';

  SELECT count INTO request_count FROM rate_limits WHERE rate_limits.ip = md5(check_rate_limit.ip);

  IF request_count IS NULL THEN
    INSERT INTO rate_limits (ip, count, last_request) VALUES (md5(check_rate_limit.ip), 1, now());
    RETURN true;
  ELSIF request_count < 60 THEN
    UPDATE rate_limits SET count = count + 1 WHERE rate_limits.ip = md5(check_rate_limit.ip);
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$$;

-- Updated At Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply Triggers (Drop first to avoid errors)
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_content_items_updated_at ON content_items;
CREATE TRIGGER update_content_items_updated_at BEFORE UPDATE ON content_items FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_ai_tasks_updated_at ON ai_tasks;
CREATE TRIGGER update_ai_tasks_updated_at BEFORE UPDATE ON ai_tasks FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_system_settings_updated_at ON system_settings;
CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
