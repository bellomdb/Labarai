// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://masanawa.com',
  output: 'server',
  integrations: [tailwind(), sitemap()],
  prefetch: true,
  adapter: vercel(),
  image: {
    domains: [
      'pollinations.ai',
      'oaidalleapiprodscus.blob.core.windows.net',
      'lh3.googleusercontent.com', // Google user avatars
      'ui-avatars.com', // Fallback avatars
      'images.unsplash.com'
    ],
    remotePatterns: [{ protocol: "https" }],
  },
});