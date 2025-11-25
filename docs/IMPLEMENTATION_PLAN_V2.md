# Masanawa Implementation Plan (Supabase + Python + Astro)

## 1. Architecture Overview
- **Frontend:** Astro (SSR/Static) + Tailwind CSS.
- **Database/Backend:** Supabase (PostgreSQL, Auth, Storage, Realtime).
- **AI Engine:** Python (FastAPI/Scripts) interacting directly with Supabase.

## 2. Data Structure (Supabase)
- **Tables:**
    - `profiles`: User data (Admins).
    - `content_items`: The core articles (title, slug, content, type, status, etc.).
    - `categories`: Content categories.
    - `agent_logs`: Tracking AI activity.
- **Storage:**
    - `images`: Article featured images.
    - `audio`: AI-generated narrations.

## 3. Frontend Implementation
- [x] **Design System:** Dark mode, brand colors (Completed).
- [x] **Admin Dashboard:** Custom UI for managing content (Completed).
- [ ] **Public Pages:** Update `index.astro` and `[slug].astro` to fetch from Supabase.
- [ ] **Search:** Implement Supabase-based search.

## 4. AI Engine (Python)
- [ ] **Setup:** Python environment with `supabase`, `google-generativeai`, `feedparser`.
- [ ] **Agent Script:**
    - `research()`: Gather data.
    - `write()`: Generate content with Gemini.
    - `publish()`: Insert row into Supabase `content_items`.
- [ ] **Automation:** Cron job or simple loop.

## 5. Deployment
- **Frontend:** Vercel or Netlify (connected to Git).
- **AI Engine:** GitHub Actions (for scheduled runs) or a small VPS/Cloud Function.
