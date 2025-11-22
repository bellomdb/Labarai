import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { taskId } = body;

        if (!taskId) {
            return new Response(JSON.stringify({ error: 'Task ID is required' }), { status: 400 });
        }

        const { error } = await supabase
            .from('ai_tasks')
            .update({
                status: 'pending',
                error_message: null,
                started_at: null,
                completed_at: null
            })
            .eq('id', taskId);

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), { status: 500 });
        }

        return new Response(JSON.stringify({ message: 'Task queued for retry' }), { status: 200 });
    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500 });
    }
};
