# Masanawa: The Hausa Knowledge Engine

Masanawa is a next-generation digital publishing platform dedicated to preserving and promoting Hausa history, culture, and knowledge. It leverages advanced AI to generate high-quality, fact-checked content and delivers it through a lightning-fast, premium web interface.

## 🚀 Tech Stack

- **Frontend:** [Astro](https://astro.build) (SSR + Static)
- **Styling:** Tailwind CSS (Custom Design System)
- **Database & Auth:** [Supabase](https://supabase.com)
- **AI Engine:** Python (Gemini 2.0 Flash)
- **Testing:** Vitest + Playwright
- **Monitoring:** Sentry

## 📂 Project Structure

- `frontend/`: The Astro web application
- `ai_engine/`: Python scripts for the autonomous AI agent
- `supabase/`: Database migrations and configuration
- `docs/`: Project documentation and roadmaps

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+
- Python 3.10+
- Supabase Account

### Setup

1. **Clone and Install:**
   ```bash
   cd frontend
   npm install
   ```

2. **Environment Variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```
   See [ENV.md](frontend/ENV.md) for details.

3. **Database Migration:**
   ```bash
   supabase db push
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   ```

5. **Run Tests:**
   ```bash
   npm test
   npm run test:e2e
   ```

## 🌟 Key Features

### Content
- **Autonomous Publishing:** AI agent researches and writes articles 24/7
- **Multi-Format Support:** Text, audio narrations, and rich media
- **8 Content Types:** News, Biography, Places, History, Culture, Reference, How-to, Analysis
- **Related Articles:** Smart recommendations based on tags and categories
- **Author Profiles:** Dedicated pages for content creators

### User Experience
- **Premium Reading Experience:** Dark mode, serif typography, fast load times
- **PWA Support:** Install as app, offline reading, push notifications
- **Image Optimization:** Automatic optimization with Astro Image + fallback providers
- **Accessibility:** ARIA labels, keyboard navigation, screen reader support, skip links
- **Social Sharing:** Twitter, Facebook, WhatsApp integration
- **Breadcrumb Navigation:** Easy content discovery
- **Toast Notifications:** Real-time feedback for user actions

### Admin Features
- **Admin Dashboard:** Manage content and monitor AI activity
- **Content Scheduler:** Queue articles for AI generation
- **Moderation Queue:** Review and approve AI-generated content
- **Bulk Operations:** Publish, archive, or delete multiple items
- **Audit Logs:** Track all admin actions
- **Media Library:** Upload and manage images
- **Export Tools:** Download content as JSON or CSV
- **Analytics:** Track views and engagement

### Security & Performance
- **Rate Limiting:** 30 requests/minute on API endpoints
- **CSRF Protection:** Secure form submissions
- **CSP Headers:** Content Security Policy for XSS prevention
- **Input Sanitization:** HTML sanitization to prevent attacks
- **Webhook Security:** HMAC signature validation
- **Error Monitoring:** Sentry integration
- **Comprehensive Tests:** 90%+ coverage on utilities

## 📚 Documentation

- **[Testing Guide](frontend/TESTING.md)** - How to run and write tests
- **[Environment Variables](frontend/ENV.md)** - Configuration guide
- **[Deployment Guide](frontend/DEPLOYMENT.md)** - Deploy to production
- **[Accessibility Guide](frontend/ACCESSIBILITY.md)** - A11y implementation
- **[2FA Setup](frontend/TWO_FACTOR_AUTH.md)** - Two-factor authentication
- **[Integration Summary](.gemini/antigravity/brain/.../FINAL_INTEGRATION_SUMMARY.md)** - Feature integration status
- **[Implementation Walkthrough](.gemini/antigravity/brain/.../implementation_walkthrough.md)** - Complete feature guide

## 🧪 Testing

```bash
# Unit tests
npm test

# Coverage report
npm run test:coverage

# E2E tests
npm run test:e2e

# Interactive test UI
npm run test:ui
```

## 🚀 Deployment

See [DEPLOYMENT.md](frontend/DEPLOYMENT.md) for detailed deployment instructions.

Quick deploy to Vercel:
```bash
vercel --prod
```

## 📊 Project Status

- ✅ **Phase 1:** Critical fixes complete
- ✅ **Phase 2:** Quick wins implemented
- ✅ **Phase 3:** Performance & UX optimized
- ✅ **Phase 4:** High-priority features (15/15 complete)
- ✅ **Phase 5:** Medium-priority features (9/9 complete)

**Production Ready:** Yes ✅  
**Features Implemented:** 24/24 (100%)  
**Files Created:** 35+

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

Built with ❤️ for the Hausa community

---

**Version:** 1.0.0  
**Last Updated:** 2025-11-25
