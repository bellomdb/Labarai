# Masanawa System Walkthrough

## System Overview
Masanawa is a headless, AI-powered Hausa news and culture platform. It uses a Python-based AI agent to autonomously generate content, a Supabase backend for data persistence, and an Astro frontend for a high-performance, dynamic user experience.

## Key Features & Upgrades

### 1. AI Engine (`ai_engine/`)
- **Autonomous Cycle:** `main.py` runs a continuous loop of Ideation -> Writing -> Moderation -> Image Gen -> Publishing.
- **Robustness:**
  - **Connection Resilience:** Checks DB connectivity before starting cycles.
  - **Agent Control:** Can be PAUSED/STOPPED remotely via Supabase `system_settings`.
  - **Fail-Secure Moderation:** Rejects content if moderation fails or errors occur.
  - **Multi-Provider Image Gen:** Prioritizes OpenAI DALL-E 3 (if key present), falls back to Pollinations.ai.
- **Configuration:** Centralized in `config.py` and `prompts.py`.

### 2. Frontend (`frontend/`)
- **Dynamic Routing:** Single `[category]/[slug].astro` route handles all content types (News, Biography, Places) with specific templates.
- **Admin Dashboard:**
  - **Manual Trigger:** `/admin/agent` allows manual execution of the AI cycle with real-time loading states and detailed error feedback.
  - **Rate Limiting:** API endpoints (`command.ts`, `cycle.ts`) are protected against abuse.
- **SEO & UX:**
  - **Dynamic Meta Tags:** JSON-LD schema and meta tags generated automatically from DB data.
  - **Mobile Responsiveness:** Optimized Navigation and Article Cards for mobile devices.
  - **Category Previews:** Dedicated sections for Mutane (People) and Wurare (Places) on the homepage.

### 3. Backend (Supabase)
- **Schema:**
  - `content_items`: Stores all articles.
  - `categories`: Dynamic category management.
  - `system_settings`: Controls agent behavior.
  - `agent_logs`: Tracks agent actions and errors.
- **Performance:** Indexes added on `slug`, `category_id`, and `published_at`.
- **Security:** Row Level Security (RLS) enforced.

## How to Run

### Prerequisites
- Node.js & npm
- Python 3.8+
- Supabase Project
- Gemini API Key (Required)
- OpenAI API Key (Optional, for DALL-E 3)

### 1. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Access at `http://localhost:4321`. Admin at `/admin`.

### 2. Start AI Agent
```bash
cd ai_engine
pip install -r requirements.txt
python main.py
```
The agent will run in a loop, checking for the kill switch and generating content periodically.

## Recent Changes
- **Refactoring:** Consolidated duplicate `[slug].astro` files into a single dynamic route.
- **Optimization:** Added database indexes for faster queries.
- **Security:** Implemented API rate limiting and strict metadata validation.
- **UX:** Improved mobile layout and Admin feedback loops.
