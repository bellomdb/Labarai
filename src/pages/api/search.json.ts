import { supabase } from '../../lib/supabase';
import type { APIRoute } from 'astro';
import { z } from 'zod';

const searchSchema = z.object({
    q: z.string().min(1).max(100),
    page: z.string().regex(/^\d+$/).transform(Number).default('1')
});

export const GET: APIRoute = async ({ url, request }) => {
    const query = url.searchParams.get('q');
    const pageParam = url.searchParams.get('page') || '1';

    // Rate Limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const { data: allowed, error: rpcError } = await supabase.rpc('check_rate_limit', { ip });

    if (rpcError) {
        console.error('Rate limit check failed:', rpcError);
        // Fail open or closed? Fail open for now to avoid blocking users on DB error
    } else if (allowed === false) {
        return new Response(JSON.stringify({
            error: 'Too many requests. Please try again later.'
        }), {
            status: 429,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const validation = searchSchema.safeParse({ q: query, page: pageParam });

    if (!validation.success) {
        return new Response(JSON.stringify({
            error: 'Invalid input',
            details: validation.error.flatten()
        }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const { q, page } = validation.data;
    const limit = 10;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    try {
        const { data, error, count } = await supabase
            .from('content_items')
            .select('title, slug, summary, type, categories(name, slug)', { count: 'exact' })
            .eq('status', 'published')
            .or(`title.ilike.%${q}%,summary.ilike.%${q}%`)
            .range(from, to)
            .order('created_at', { ascending: false });

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const results = data?.map(item => {
            // @ts-ignore
            const categorySlug = item.categories?.slug || 'general';
            // @ts-ignore
            const categoryName = item.categories?.name || 'General';

            return {
                title: item.title,
                url: `/${categorySlug}/${item.slug}`,
                type: categoryName,
                summary: item.summary
            };
        }) || [];

        return new Response(JSON.stringify({
            results,
            total: count,
            page,
            totalPages: Math.ceil((count || 0) / limit)
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (e) {
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
