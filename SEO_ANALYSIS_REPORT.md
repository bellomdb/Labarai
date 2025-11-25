# SEO Implementation Analysis Report

## Overview
This report outlines the missing SEO implementations identified in the Masanawa frontend codebase. The goal is to ensure pages rank as fast as possible on all search engines.

## Critical Missing Implementations

### 1. Canonical URLs
**Status:** Missing
**Impact:** High (Duplicate Content Issues)
**Location:** `src/layouts/MainLayout.astro`
**Details:** The `<link rel="canonical" href="..." />` tag is missing. This tells search engines which version of a URL is the master copy. Without it, query parameters or different URL structures can dilute ranking signals.

### 2. Structured Data (Schema.org)
**Status:** Partially Implemented
**Impact:** High (Rich Snippets)
**Details:**
- **Homepage (`index.astro`)**: Missing `WebSite` and `Organization` schema. This helps Google understand the brand and the site's search capability.
- **Article Pages (`[slug].astro`)**: Missing `BreadcrumbList` schema. This helps search engines understand the site structure and display breadcrumbs in search results.
- **Current State**: `NewsArticle` and `Person` schemas are implemented in `[slug].astro`.

### 3. Image SEO & Core Web Vitals
**Status:** Needs Improvement
**Impact:** Medium/High (Page Speed & Ranking)
**Details:**
- **CLS (Cumulative Layout Shift)**: Images in `ArticleTemplate.astro` and `index.astro` lack explicit `width` and `height` attributes. This causes the layout to shift as images load, negatively affecting Core Web Vitals.
- **Responsiveness**: No `srcset` or `sizes` attributes are used. This means mobile devices might download full desktop-sized images, slowing down the page.

### 4. Meta Tags
**Status:** Basic Implementation Only
**Impact:** Medium
**Details:**
- **Robots Tag**: Explicit `<meta name="robots" content="index, follow" />` is missing in `MainLayout.astro`.
- **Open Graph**: `article:published_time`, `article:modified_time`, `article:section`, and `article:tag` are missing. These are crucial for social media and some search features.
- **Keywords**: While less critical for Google, other engines might still use `<meta name="keywords" ... />`.

## Recommended Actions (Immediate)

1.  **Update `MainLayout.astro`**:
    -   Add dynamic Canonical URL.
    -   Add default Robots meta tag.
    -   Expand Open Graph tags to support article-specific metadata.
2.  **Update `index.astro`**:
    -   Inject `WebSite` and `Organization` JSON-LD schema.
3.  **Update `[slug].astro`**:
    -   Inject `BreadcrumbList` JSON-LD schema.
4.  **Optimize Images**:
    -   Add `width` and `height` attributes to `img` tags in templates to prevent layout shifts.

## Implementation Status
**Completed on 2025-11-22:**

1.  **`MainLayout.astro` Updated**:
    -   Added dynamic Canonical URL support.
    -   Added default `robots` meta tag.
    -   Added support for `article:*` Open Graph tags and `keywords`.
2.  **`index.astro` Updated**:
    -   Injected `WebSite` and `Organization` JSON-LD schema.
    -   Added `width` and `height` attributes to the featured image for CLS optimization.
3.  **`[slug].astro` Updated**:
    -   Injected `BreadcrumbList` JSON-LD schema.
    -   Passed detailed article metadata (tags, author, dates) to the layout.
4.  **`ArticleTemplate.astro` Updated**:
    -   Added `width` and `height` attributes to article images to prevent layout shifts.

## Verification
Run a build and check the generated HTML source code to verify the presence of:
-   `<link rel="canonical" ...>`
-   `<meta name="robots" ...>`
-   `<script type="application/ld+json">` blocks with correct schema.
-   `width` and `height` attributes on images.
