import rss from '@astrojs/rss';
import { supabase } from '../lib/supabase';

export async function GET(context: any) {
    const { data: posts } = await supabase
        .from('content_items')
        .select('title, summary, slug, created_at, type, categories(slug)')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(20);

    return rss({
        title: 'Masanawa',
        description: 'The Hausa Content Powerhouse - Labarai, Mutane, Wurare',
        site: context.site || 'https://masanawa.com',
        items: posts?.map((post) => ({
            title: post.title,
            pubDate: new Date(post.created_at),
            description: post.summary,
            // @ts-ignore
            link: `/${post.categories?.slug || 'labarai'}/${post.slug}/`,
        })) || [],
        customData: `<language>ha</language>`,
    });
}
