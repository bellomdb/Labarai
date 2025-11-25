# Project Structure Reorganization Plan

## Current Issues
1. **Legacy directories**: `backend/`, `frontend/`, `ai_engine/` are no longer used
2. **Scattered files**: SQL scripts, test files in root
3. **Duplicate files**: `types.ts` exists in both `src/` and `src/lib/`
4. **No clear organization** for scripts, docs, and utilities

## Recommended Structure

```
masanawa/
├── .astro/                    # Astro build cache (auto-generated)
├── .github/                   # GitHub Actions & workflows (future)
│   └── workflows/
│       └── deploy.yml
├── docs/                      # All documentation
│   ├── ADMIN_GUIDE.md
│   ├── PROJECT.md
│   └── API.md
├── scripts/                   # Utility scripts
│   ├── setup-database.sql     # Database setup
│   └── test-agent.js          # Testing scripts
├── src/                       # Main application source
│   ├── components/            # Reusable UI components
│   │   ├── common/            # Shared components
│   │   │   ├── Badge.tsx
│   │   │   ├── SEO.astro
│   │   │   └── AudioPlayer.tsx
│   │   ├── layout/            # Layout components
│   │   │   ├── Header.astro
│   │   │   ├── Footer.astro
│   │   │   ├── Navigation.astro
│   │   │   ├── MobileNav.astro
│   │   │   └── Sidebar.astro
│   │   └── content/           # Content-specific components
│   │       ├── ArticleCard.tsx
│   │       └── Feed.tsx
│   ├── layouts/               # Page layouts
│   │   ├── Layout.astro       # Base layout
│   │   ├── MainLayout.astro   # Public site layout
│   │   └── AdminLayout.astro  # Admin panel layout
│   ├── lib/                   # Utilities & helpers
│   │   ├── supabase.ts        # Supabase client
│   │   ├── types.ts           # TypeScript types
│   │   ├── utils.ts           # Utility functions
│   │   ├── data.ts            # Data helpers
│   │   └── constants.ts       # App constants (future)
│   ├── pages/                 # Routes (file-based routing)
│   │   ├── index.astro        # Homepage
│   │   ├── [type]/            # Dynamic content routes
│   │   │   ├── index.astro    # Content listing
│   │   │   └── [slug].astro   # Article detail
│   │   ├── admin/             # Admin panel
│   │   │   ├── index.astro    # Dashboard
│   │   │   ├── login.astro    # Auth
│   │   │   ├── agent/
│   │   │   │   └── index.astro
│   │   │   ├── content/
│   │   │   │   ├── index.astro
│   │   │   │   ├── new.astro
│   │   │   │   ├── pending.astro
│   │   │   │   └── edit/
│   │   │   │       └── [id].astro
│   │   │   ├── categories/
│   │   │   │   └── index.astro
│   │   │   └── analytics/
│   │   │       └── index.astro
│   │   └── api/               # API routes
│   │       └── agent/
│   │           └── cycle.ts
│   ├── styles/                # Global styles (future)
│   │   └── global.css
│   └── env.d.ts               # Environment types
├── supabase/                  # Supabase configuration
│   ├── config.toml
│   └── migrations/
│       └── 0000_initial_schema.sql
├── public/                    # Static assets
│   └── favicon.svg
├── .env                       # Environment variables
├── .gitignore
├── astro.config.mjs
├── package.json
├── tailwind.config.mjs
├── tsconfig.json
└── README.md
```

## Actions to Take

### 1. Archive Legacy Directories
Move to `_archive/` folder:
- `backend/` (Strapi - no longer used)
- `frontend/` (old Astro setup)
- `ai_engine/` (Python agent - replaced)

### 2. Create New Directories
- `docs/` - Consolidate all documentation
- `scripts/` - Move utility scripts
- `src/components/common/` - Shared components
- `src/components/layout/` - Layout components
- `src/components/content/` - Content components

### 3. Move Files
- `ADMIN_GUIDE.md` → `docs/`
- `PROJECT.md` → `docs/`
- `setup_supabase_tables.sql` → `scripts/`
- `test-agent.js` → `scripts/`
- `tasks.md` → `docs/ROADMAP.md`

### 4. Reorganize Components
- Badge, SEO, AudioPlayer → `components/common/`
- Header, Footer, Navigation, MobileNav, Sidebar → `components/layout/`
- ArticleCard, Feed → `components/content/`

### 5. Clean Up Duplicates
- Remove `src/types.ts` (keep only `src/lib/types.ts`)
- Remove `prod-ca-2021.crt` if not needed

### 6. Add Missing Files
- `src/lib/constants.ts` - App-wide constants
- `README.md` - Project overview
- `.github/workflows/` - CI/CD (future)

## Benefits
✅ Clear separation of concerns
✅ Easy to find files
✅ Scalable for future features
✅ Standard Astro project structure
✅ Clean root directory
✅ Better for onboarding new developers
