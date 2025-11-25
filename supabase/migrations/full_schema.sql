-- Masanawa Database Schema - Full Merged Schema
-- Created: 2025-11-25

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CATEGORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(50),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- CONTENT_ITEMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS content_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('news', 'biography', 'place', 'history', 'culture', 'reference', 'howto', 'analysis')),
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'pending_review', 'published', 'archived')),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    tags TEXT[] DEFAULT '{}',
    image_url TEXT,
    views INTEGER DEFAULT 0,
    confidence_score DECIMAL(3,2) DEFAULT 0.00,
    metadata JSONB DEFAULT '{}',
    author_name VARCHAR(255) DEFAULT 'AI Agent',
    author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_content_items_slug ON content_items(slug);
CREATE INDEX idx_content_items_status ON content_items(status);
CREATE INDEX idx_content_items_category_id ON content_items(category_id);
CREATE INDEX idx_content_items_type ON content_items(type);
CREATE INDEX idx_content_items_published_at ON content_items(published_at DESC);
CREATE INDEX idx_content_items_created_at ON content_items(created_at DESC);

-- ============================================
-- PROFILES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255),
    full_name VARCHAR(255),
    avatar_url TEXT,
    role VARCHAR(50) DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'viewer')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SYSTEM_SETTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS system_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key VARCHAR(100) NOT NULL UNIQUE,
    value TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AI_TASKS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS ai_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url TEXT NOT NULL,
    target_type VARCHAR(50) DEFAULT 'auto',
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    scheduled_for TIMESTAMPTZ NOT NULL,
    auto_publish BOOLEAN DEFAULT FALSE,
    result_content_id UUID REFERENCES content_items(id) ON DELETE SET NULL,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

CREATE INDEX idx_ai_tasks_status ON ai_tasks(status);
CREATE INDEX idx_ai_tasks_scheduled_for ON ai_tasks(scheduled_for);

-- ============================================
-- CONTENT_VERSIONS TABLE (for version control)
-- ============================================
CREATE TABLE IF NOT EXISTS content_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    summary TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    change_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_content_versions_content_id ON content_versions(content_id);

-- ============================================
-- AUDIT_LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    details JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);

-- ============================================
-- COMMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
    author_name VARCHAR(255) NOT NULL,
    author_email VARCHAR(255),
    author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'spam')),
    parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_comments_content_id ON comments(content_id);
CREATE INDEX idx_comments_status ON comments(status);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);

-- ============================================
-- MEDIA_LIBRARY TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS media_library (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    width INTEGER,
    height INTEGER,
    alt_text TEXT,
    caption TEXT,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_media_library_uploaded_by ON media_library(uploaded_by);
CREATE INDEX idx_media_library_created_at ON media_library(created_at DESC);

-- ============================================
-- ANALYTICS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content_id UUID REFERENCES content_items(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('view', 'share', 'comment', 'like')),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_analytics_content_id ON analytics(content_id);
CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at DESC);

-- ============================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_items_updated_at BEFORE UPDATE ON content_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_tasks_updated_at BEFORE UPDATE ON ai_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Public read access for published content
CREATE POLICY "Public can view published content" ON content_items
    FOR SELECT USING (status = 'published');

CREATE POLICY "Public can view categories" ON categories
    FOR SELECT USING (true);

CREATE POLICY "Public can view approved comments" ON comments
    FOR SELECT USING (status = 'approved');

-- Admin/Editor full access
CREATE POLICY "Admins can do everything on content" ON content_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role IN ('admin', 'editor')
        )
    );

CREATE POLICY "Admins can manage categories" ON categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- ============================================
-- SEED DATA
-- ============================================

-- Insert default categories
INSERT INTO categories (name, slug, description, icon, color) VALUES
    ('Labarai', 'labarai', 'Breaking news and current events', '📰', 'blue'),
    ('Mutane', 'mutane', 'Biographies of notable figures', '👥', 'purple'),
    ('Wurare', 'wurare', 'Places and landmarks', '📍', 'green'),
    ('Tarihi', 'tarihi', 'Historical events and records', '📜', 'amber'),
    ('Al''ada', 'al-ada', 'Cultural practices and traditions', '🎭', 'pink'),
    ('Kamus', 'kamus', 'Dictionary and encyclopedia', '📚', 'indigo'),
    ('Koyarwa', 'koyarwa', 'How-to guides and tutorials', '🛠️', 'cyan'),
    ('Sharhi', 'sharhi', 'In-depth analysis and opinion', '🧠', 'teal')
ON CONFLICT (slug) DO NOTHING;

-- Insert default system settings
INSERT INTO system_settings (key, value, description) VALUES
    ('agent_status', 'RUNNING', 'AI agent status: RUNNING, PAUSED, or STOPPED'),
    ('gemini_model', 'gemini-2.0-flash-exp', 'Gemini model to use for content generation'),
    ('auto_publish', 'false', 'Automatically publish AI-generated content'),
    ('content_moderation', 'true', 'Enable AI content moderation'),
    ('site_name', 'Masanawa', 'Website name'),
    ('site_description', 'The Hausa Knowledge Engine', 'Website description')
ON CONFLICT (key) DO NOTHING;

-- ============================================
-- PERFORMANCE INDEXES
-- ============================================

-- Index on status for filtering published content
CREATE INDEX IF NOT EXISTS idx_content_items_status 
ON content_items(status)
WHERE status = 'published';

-- Index on published_at for sorting (most recent first)
CREATE INDEX IF NOT EXISTS idx_content_items_published_at 
ON content_items(published_at DESC NULLS LAST)
WHERE status = 'published';

-- Composite index for category + status queries
CREATE INDEX IF NOT EXISTS idx_content_items_category_status 
ON content_items(category_id, status)
WHERE status = 'published';

-- Index on slug for fast lookups
CREATE INDEX IF NOT EXISTS idx_content_items_slug 
ON content_items(slug);

-- GIN index on tags array for related articles
CREATE INDEX IF NOT EXISTS idx_content_items_tags 
ON content_items USING GIN(tags);

-- Index on views for popular content sorting
CREATE INDEX IF NOT EXISTS idx_content_items_views 
ON content_items(views DESC NULLS LAST);

-- Index on created_at for admin dashboard
CREATE INDEX IF NOT EXISTS idx_content_items_created_at 
ON content_items(created_at DESC);

-- Index on type for content type filtering
CREATE INDEX IF NOT EXISTS idx_content_items_type 
ON content_items(type);

-- Composite index for search (title + content)
CREATE INDEX IF NOT EXISTS idx_content_items_search 
ON content_items USING GIN(to_tsvector('english', title || ' ' || COALESCE(content, '')));

-- ============================================
-- ANALYZE TABLES FOR QUERY PLANNER
-- ============================================

ANALYZE content_items;
ANALYZE categories;
ANALYZE profiles;

-- ============================================
-- MATERIALIZED VIEW FOR STATS
-- ============================================

CREATE MATERIALIZED VIEW IF NOT EXISTS content_stats AS
SELECT 
  type,
  status,
  COUNT(*) as count,
  SUM(views) as total_views,
  AVG(views) as avg_views
FROM content_items
GROUP BY type, status;

CREATE INDEX ON content_stats(type, status);

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;

-- ============================================
-- FACT CHECKING TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS fact_checks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_id UUID NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  overall_score DECIMAL(3,2),
  claims_checked INTEGER DEFAULT 0,
  verified_claims INTEGER DEFAULT 0,
  results JSONB,
  checked_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_fact_checks_content ON fact_checks(content_id);
CREATE INDEX idx_fact_checks_score ON fact_checks(overall_score DESC);
CREATE INDEX idx_fact_checks_checked ON fact_checks(checked_at DESC);

-- Add fact_check_score to content_items
ALTER TABLE content_items ADD COLUMN IF NOT EXISTS fact_check_score DECIMAL(3,2);
CREATE INDEX IF NOT EXISTS idx_content_items_fact_score ON content_items(fact_check_score DESC);
