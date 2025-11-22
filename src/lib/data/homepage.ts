import { supabase } from '../supabase';
import { people as mockPeople, places as mockPlaces } from '../mockData';
import type { Article, Person, Place } from '@/types';

export async function getHomepageData() {
    let articles: Article[] = [];
    let featuredArticle: Article | null = null;
    let topStories: Article[] = [];
    let latestArticles: Article[] = [];
    let people: Person[] = [];
    let places: Place[] = [];

    try {
        // Fetch Featured (latest published news)
        const { data: featured } = await supabase
            .from('content_items')
            .select('*, categories(name)')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        featuredArticle = featured;

        // Fetch Top Stories (next 10 for scroll)
        const { data: top } = await supabase
            .from('content_items')
            .select('*, categories(name)')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .range(1, 10);

        topStories = top || [];

        // Fetch Latest (next 12)
        const { data: latest } = await supabase
            .from('content_items')
            .select('*, categories(name)')
            .eq('status', 'published')
            .order('created_at', { ascending: false })
            .range(11, 22);

        latestArticles = latest || [];

        // Fetch People
        const { data: peopleData } = await supabase
            .from('content_items')
            .select('*')
            .textSearch('category', 'mutane')
            .limit(10);

        if (peopleData && peopleData.length > 0) {
            people = peopleData.map((p: any) => ({
                name: p.title,
                role: p.metadata?.role || 'Notable Figure',
                slug: p.slug,
                imageUrl: p.image_url
            }));
        } else {
            people = mockPeople.slice(0, 10);
        }

        // Fetch Places
        const { data: placesData } = await supabase
            .from('content_items')
            .select('*')
            .textSearch('category', 'wurare')
            .limit(9);

        if (placesData && placesData.length > 0) {
            places = placesData.map((p: any) => ({
                title: p.title,
                name: p.title, // Ensure name is present for Place interface
                excerpt: p.content.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...',
                description: p.content, // Ensure description is present
                slug: p.slug,
                category: 'Place',
                publishedAt: p.published_at,
                imageUrl: p.image_url
            }));
        } else {
            places = mockPlaces.slice(0, 9);
        }

    } catch (error) {
        console.error('Error fetching articles:', error);
    }

    // Fallback if no data exists yet (for demo)
    if (!featuredArticle) {
        featuredArticle = {
            id: 'welcome',
            title: "Maraba da Masanawa: The Future of Hausa Content",
            slug: "welcome",
            summary: "Masanawa is revolutionizing how Hausa history, culture, and news are preserved and shared with the world.",
            content: "",
            status: 'published',
            categories: { id: 'tech', name: "Technology", slug: 'tech' },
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
        latestArticles,
        people,
        places
    };
}
