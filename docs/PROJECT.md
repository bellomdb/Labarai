# Masanawa - The Autonomous Hausa Content Powerhouse
## Complete System Specification (Headless Architecture)

---

## I. EXECUTIVE SUMMARY

**Masanawa** is an autonomous, AI-powered information ecosystem designed to serve as the definitive source for Hausa language content on the internet. It addresses the critical lack of high-quality, structured Hausa content by leveraging an **AI-driven publishing pipeline** to generate dozens of articles daily across News, Reference, How-To Guides, and Analysis.

**Core Mission:** To build a unique, valuable resource that dominates Hausa SEO through speed, volume, and quality.

**Key Innovation:** A **Headless Architecture** where a **Python-based AI Agent** autonomously researches and writes content, pushes it to a **Headless CMS (Strapi/Payload)**, which then triggers an **Astro** static build for lightning-fast delivery.

---

## II. PLATFORM ARCHITECTURE OVERVIEW

The system is built on three distinct, optimized layers:

### A. The 3-Layer Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **1. AI Layer (The Generator)** | **Python + FastAPI** | The brain. Connects to LLMs (OpenAI/Gemini), handles logic, validation, and pushes content to the CMS. |
| **2. Data Layer (The Content Hub)** | **Strapi or Payload CMS** | The central repository. Stores structured content, manages assets, and provides the API for the frontend. |
| **3. Presentation Layer (The Website)** | **Astro (Static/Hybrid)** | The face. Fetches content from the CMS and renders ultra-fast static HTML for end-users and Google bots. |

### B. Architecture Diagram

```mermaid
graph TD
    subgraph "Layer 1: AI Automation Engine"
        A[Python Agent] -->|1. Research & Generate| B(LLM API - OpenAI/Gemini)
        A -->|2. Validate & Format| A
        A -->|3. POST Content| C[Headless CMS API]
    end

    subgraph "Layer 2: Content Hub"
        C[Strapi / Payload CMS] -->|Store Data| D[(Database)]
        C -->|4. Webhook Trigger| E[Astro Build Service]
    end

    subgraph "Layer 3: Presentation"
        E -->|5. Fetch Content| C
        E -->|6. Build Static HTML| F[CDN / Edge]
        F -->|7. Serve Fast| G[User / Google Bot]
    end
```

### C. The Autonomous Workflow

1.  **Generation (Python):**
    *   The Python script runs on a schedule (e.g., every 30 mins).
    *   It selects a topic (News, Reference, etc.) and prompts the LLM.
    *   It validates the output (JSON structure, length, language quality).
    *   It sends the structured data to the CMS via API.

2.  **Storage (CMS):**
    *   The CMS receives the content.
    *   It triggers a webhook to the deployment platform (Vercel/Netlify).

3.  **Publication (Astro):**
    *   Astro receives the webhook.
    *   It fetches the new content from the CMS.
    *   It rebuilds the specific pages (or the whole site) as static HTML.
    *   The new article is live and indexed instantly.

---

## III. CONTENT STRATEGY

The platform focuses on four core content pillars to maximize SEO reach and user value:

### 1. Labarai (News)
*   **Goal:** Timely updates on global and local events.
*   **AI Task:** Monitor RSS feeds/APIs, summarize, and translate/rewrite in Hausa.
*   **Volume:** High (Multiple times daily).

### 2. Sanarwa (Reference/Encyclopedia)
*   **Goal:** Evergreen knowledge base (History, Science, Culture).
*   **AI Task:** Generate comprehensive, structured entries on specific entities.
*   **Volume:** Steady (Daily additions).

### 3. Yadda Ake (How-To Guides)
*   **Goal:** Practical, actionable advice (Tech, Health, Life Skills).
*   **AI Task:** Create step-by-step guides with clear instructions.
*   **Volume:** High potential for search traffic.

### 4. Ra'ayoyi (Analysis)
*   **Goal:** Deep dives and thought leadership.
*   **AI Task:** Synthesize multiple sources to provide context and perspective.
*   **Volume:** Lower, higher quality.

---

## IV. DETAILED PAGE SPECIFICATIONS (Frontend)

### A. General Design Philosophy
*   **Speed First:** Zero-JS by default. Images optimized.
*   **Mobile First:** Most Hausa users are on mobile devices.
*   **Clean & Readable:** High contrast, good typography (Inter/Roboto).

### B. Page Types

#### 1. Homepage (/)
*   **Hero:** Featured article (latest or pinned).
*   **Feed:** Mixed stream of latest content from all categories.
*   **Performance:** Static generation (SSG) with periodic revalidation.

#### 2. Content Listings (/labarai, /sanarwa, etc.)
*   **Grid/List View:** Optimized for scanning.
*   **Pagination:** Standard static pagination.

#### 3. Article Detail (/[slug])
*   **Structure:**
    *   Title (H1)
    *   Meta (Date, Category, Read Time)
    *   **Body:** Rich text content (Markdown/HTML from CMS).
    *   **Related:** Links to other articles (calculated by CMS or Astro).
*   **SEO:** Full schema markup (Article, NewsArticle).

---

## V. IMPLEMENTATION ROADMAP

### Phase 1: The Content Hub (CMS)
*   Set up Strapi or Payload CMS.
*   Define Content Models (Article, Category, Author).
*   Configure API permissions.

### Phase 2: The Presentation (Astro)
*   Initialize Astro project.
*   Connect to CMS API.
*   Build Layouts and Components.
*   Implement Dynamic Routing for articles.

### Phase 3: The AI Engine (Python)
*   Set up Python environment (FastAPI/Scripts).
*   Integrate LLM (OpenAI/Gemini).
*   Develop "Writer" agents for each content type.
*   Implement "Publisher" function to send to CMS.

### Phase 4: Automation & Deployment
*   Deploy CMS (Render/Railway).
*   Deploy Frontend (Vercel/Netlify).
*   Deploy Python Agent (Cron job or Worker).
*   Verify the end-to-end loop.