import { supabase } from '../lib/supabase';

export async function GET() {
    const { data: articles } = await supabase
        .from('content_items')
        .select('slug, updated_at, categories(slug)')
        .eq('status', 'published')
        .order('updated_at', { ascending: false });

    const siteUrl = 'https://masanawa.com'; // Should be env var in prod

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}/labarai</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${siteUrl}/mutane</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${siteUrl}/wurare</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  ${articles?.map(article => {
        // @ts-ignore
        const categorySlug = article.categories?.slug || 'labarai';
        return `
  <url>
    <loc>${siteUrl}/${categorySlug}/${article.slug}</loc>
    <lastmod>${new Date(article.updated_at).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`;
    }).join('')}
</urlset>`;

    return new Response(sitemap, {
        headers: {
            'Content-Type': 'application/xml',
            'Cache-Control': 'public, max-age=3600'
        }
    });
}
