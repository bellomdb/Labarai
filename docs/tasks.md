# Masanawa Project Roadmap

This roadmap tracks the development of the Masanawa platform using the **Python (AI) + Supabase (Backend) + Astro (Frontend)** stack.

---

## � Phase 4: Enhanced Intelligence & Interactivity (Next 20 Tasks)

### AI Intelligence & Automation
- [x] **[AI] Web Search Integration:** Integrate SerpApi/Google Search in `main.py` to fetch real-time news context before generating articles.
- [x] **[AI] Content Deduplication:** Implement vector similarity check (using `pgvector` or embedding comparison) to prevent generating topics similar to recent articles.
- [x] **[AI] Social Media Auto-Post:** Create a `social_publisher.py` module to post new article links/summaries to Twitter/Facebook APIs.
- [x] **[AI] Weekly Digest Agent:** Create a new agent mode (`digest_agent.py`) that summarizes the top 5 viewed articles of the week into a newsletter.
- [x] **[AI] Image Style Consistency:** Refine `generate_image_url` prompts to enforce a specific visual style (e.g., "digital art", "photo-realistic") based on category.

### Frontend Features & Interactivity
- [x] **[Feature] Full-Text Search:** Implement a search bar in `Navigation.astro` using Supabase's text search capabilities.
- [x] **[Feature] Comment System:** Add a comments section to `[slug].astro` allowing users to post comments (requires Auth).
- [x] **[Feature] Newsletter Subscription:** Connect the UI signup form to a real email service (e.g., Resend) to collect emails.
- [x] **[UX] Reading Progress Bar:** Add a scroll-based progress bar to the top of `ArticleTemplate.astro`.
- [x] **[UX] Related Content:** Implement a "Related Articles" section at the bottom of articles based on vector similarity or shared tags.

### Technical Debt & Quality Assurance
- [x] **[Testing] Python Unit Tests:** Create `tests/` directory and add `pytest` tests for `validate_metadata` and `moderate_content`.
- [x] **[Testing] Frontend E2E:** Set up Playwright and write a test for the critical path (Home -> Article -> 404).
- [x] **[CI/CD] GitHub Actions:** Create `.github/workflows/deploy.yml` to lint code and deploy to Vercel/Netlify on push.
- [x] **[Accessibility] Audit & Fix:** Run an accessibility audit (Lighthouse) and fix contrast/label issues in `MainLayout.astro`.
- [x] **[SEO] Sitemap Generation:** Configure `@astrojs/sitemap` to auto-generate `sitemap.xml` including dynamic routes.

### Analytics & Admin Tools
- [x] **[Analytics] Admin Dashboard:** Create `/admin/dashboard` to visualize `agent_logs` (success rate, errors) and `content_items` (views).
- [x] **[Admin] Content Editor:** Add a WYSIWYG editor (e.g., TipTap) to `/admin/articles/[id]` for manual content refinement.
- [x] **[Admin] AI Draft Generation:** Implement "Magic AI Draft" in the content editor to auto-generate articles from raw text/notes.
- [x] **[Admin] User Management:** Create a simple UI to invite/manage admin users in `system_settings`.
- [x] **[Performance] Image Optimization:** Implement an image proxy or use Astro's `<Image />` component with remote optimization for AI images.
- [x] **[Security] Persistent Rate Limiting:** Move rate limiting from in-memory/log-count to a dedicated Redis instance or Supabase table for reliability.

---

## ✅ Completed Improvements (Archive)

### AI Agent & Article Generation
- [x] **[Critical] Centralize Prompts:** Extract prompts from `main.py` and `command.ts` into a centralized configuration or database table to ensure consistency.
- [x] **[Critical] Configurable Model:** Replace hardcoded `gemini-2.0-flash-exp` with `GEMINI_MODEL_NAME` env var.
- [x] **[Improvement] Robust Error Handling:** Implement structured error handling in `main.py` with alerting (e.g., webhook) on repeated failures.
- [x] **[Improvement] Production Image Gen:** Replace `pollinations.ai` with a production-ready API (Gemini Imagen/OpenAI) and handle failures.
- [x] **[Safety] Enhanced Moderation:** Improve `moderate_content` to be fail-secure and consider a dedicated moderation model.
- [x] **[Data Quality] Strict Metadata Validation:** Upgrade `validate_metadata` to reject/flag articles with missing required fields.
- [x] **[Architecture] Agent Control:** Create a mechanism (API/DB flag) to start/stop/pause the Python agent remotely.
- [x] **[Code Quality] Deduplicate Logic:** Refactor `command.ts` to align strictly with `main.py` logic or use a shared config.
- [x] **[Feature] Dynamic Categories:** Remove hardcoded "Labarai" fallback; ensure agent selects valid DB categories.
- [x] **[Feature] API Rate Limiting:** Implement rate limiting on `command.ts` to prevent abuse.

### Supabase Connections & Backend
- [x] **[Stability] Connection Resilience:** Add explicit connection health checks/reconnect logic in Python agent loop.
- [x] **[Security] Enforce RLS:** Verify/Enforce Row Level Security on `content_items` (Service Role vs Public Read).
- [x] **[Type Safety] Generate Types:** Generate TypeScript types from Supabase schema for Frontend safety.
- [x] **[Performance] DB Indexing:** Ensure indices on `slug`, `category_id`, `published_at`.

### Frontend Display & UX
- [x] **[UX] Loading States:** Add skeleton loaders/spinners in Admin UI during generation.
- [x] **[UX] Detailed Error Feedback:** Show specific AI errors in Admin UI (not just "500 Error").
- [x] **[SEO] Dynamic Meta Tags:** Verify `[slug].astro` renders unique title/desc tags from DB data.
- [x] **[Design] Mobile Responsiveness:** Fix `Navigation.astro` mobile menu and article card stacking.
- [x] **[Navigation] Fix 404s:** Ensure `[slug].astro` handles all content types/routes correctly.
- [x] **[Feature] Category Previews:** Implement "Mutane" and "Wurare" preview sections on Homepage.

---

## Historical Phases (Completed)

### Phase 1: The Content Hub (Supabase)
- [x] Backend Selection (Supabase)
- [x] Content Modeling (`content_items`, `categories`)

### Phase 2: The Presentation Layer (Astro)
- [x] Project Initialization
- [x] Core Components (`MainLayout`, `Navigation`)

### Phase 3: The AI Automation Engine (Python)
- [x] Core Script (`main.py`)
- [x] Basic loop and Supabase insertion
