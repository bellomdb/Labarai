import { supabase } from '../supabase';
import type { Article } from '@/types';

export async function getHomepageData() {
    let featuredArticle: Article | null = null;
    let topStories: Article[] = [];
    let latestArticles: Article[] = [];

    try {
        // Fetch Featured Article (latest published news)
        const { data: featured } = await supabase
            .from('content_items')
            .select('*, categories(name, slug)')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        featuredArticle = featured;

        // Fetch Top Stories (next 10 for potential use)
        const { data: top } = await supabase
            .from('content_items')
            .select('*, categories(name, slug)')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .range(1, 10);

        topStories = top || [];

        // Fetch Latest Articles (next 12 for grid)
        const { data: latest } = await supabase
            .from('content_items')
            .select('*, categories(name, slug)')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .range(11, 22);

        latestArticles = latest || [];

    } catch (error) {
        console.error('Error fetching articles:', error);
    }

    // Fallback if no data exists yet
    if (!featuredArticle) {
        featuredArticle = {
            id: 'welcome',
            title: "Maraba da Masanawa: Cibiyar Labarai a Hausa",
            slug: "welcome",
            summary: "Masanawa shine babban tushen labarai, tarihi, al'ada, da sharhi a Hausa.",
            content: "",
            status: 'published',
            categories: { id: 'labarai', name: "Labarai", slug: 'labarai' },
            published_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            image_url: null,
            author_name: "Masanawa Team",
            type: 'news',
            views: 0,
            metadata: {}
        };
    }

    return {
        featuredArticle,
        topStories,
        latestArticles
    };
}
