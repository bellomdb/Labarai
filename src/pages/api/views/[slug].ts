import { supabase } from '../../../lib/supabase';
import type { APIRoute } from 'astro';
import { z } from 'zod';

const viewSchema = z.object({
    slug: z.string().min(1).max(200).regex(/^[a-z0-9-]+$/)
});

export const POST: APIRoute = async ({ params, request }) => {
    const { slug } = params;

    const validation = viewSchema.safeParse({ slug });

    if (!validation.success) {
        return new Response(JSON.stringify({
            error: 'Invalid slug',
            details: validation.error.flatten()
        }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    try {
        // 1. Call RPC function for atomic increment
        const { error } = await supabase
            .rpc('increment_views', { slug_input: slug });

        if (error) {
            throw error;
        }

        return new Response(JSON.stringify({ success: true }), {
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
