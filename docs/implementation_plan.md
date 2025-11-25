# Implementation Plan - AI-Assisted Article Creation

## Goal
Enable admins to input raw text or notes and have the AI automatically generate and fill the article fields (Title, Summary, Content, Category, etc.) for review and publishing.

## Proposed Changes

### 1. Backend API (Astro)
#### [NEW] [frontend/src/pages/api/admin/generate-draft.ts](file:///c:/Users/Besta/Masanawa/frontend/src/pages/api/admin/generate-draft.ts)
-   **Endpoint:** `POST /api/admin/generate-draft`
-   **Input:** `{ rawText: string }`
-   **Logic:**
    -   Authenticate user (Admin only).
    -   Initialize Gemini model (`gemini-2.0-flash-exp` or similar).
    -   Prompt: "Analyze the following raw text and generate a structured article draft (JSON) with: title (Hausa), slug, summary (Hausa), content (Markdown, Hausa), category_id (guess based on list), tags."
    -   **Output:** JSON object with fields to populate the form.

### 2. Frontend UI
#### [MODIFY] [frontend/src/pages/admin/content/new.astro](file:///c:/Users/Besta/Masanawa/frontend/src/pages/admin/content/new.astro)
-   **UI Additions:**
    -   A "Magic AI Draft" section at the top.
    -   Textarea: "Paste raw text, notes, or press release here..."
    -   Button: "✨ Generate with AI" (with loading state).
-   **Client Logic:**
    -   On button click, send text to `/api/admin/generate-draft`.
    -   On success, auto-fill the main form fields (`title`, `slug`, `summary`, `content`, `category_id`).
    -   Show a toast/notification of success.

## Verification Plan

### Manual Verification
1.  Go to `/admin/content/new`.
2.  Paste a rough paragraph of English or Hausa text.
3.  Click "Generate with AI".
4.  Verify form fields are populated with structured, high-quality Hausa content.
5.  Save/Publish and verify the article exists.
