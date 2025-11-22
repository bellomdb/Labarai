import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { url, scheduledFor, autoPublish, targetType } = body;

        if (!url) {
            return new Response(JSON.stringify({ error: 'URL is required' }), { status: 400 });
        }

        // Check for duplicates in active tasks
        const { data: existingTask } = await supabase
            .from('ai_tasks')
            .select('id, status')
            .eq('url', url)
            .in('status', ['pending', 'processing'])
            .maybeSingle();

        if (existingTask) {
            return new Response(JSON.stringify({ error: 'This URL is already scheduled or processing.' }), { status: 409 });
        }

        // Check if already imported content
        const { data: existingContent } = await supabase
            .from('content_items')
            .select('id, slug')
            .eq('source_url', url)
            .maybeSingle();

        if (existingContent) {
            return new Response(JSON.stringify({ error: `This URL has already been imported as "${existingContent.slug}".` }), { status: 409 });
        }

        // Default to now if no time provided
        const scheduleTime = scheduledFor ? new Date(scheduledFor).toISOString() : new Date().toISOString();

        const { data, error } = await supabase
            .from('ai_tasks')
            .insert({
                url,
                scheduled_for: scheduleTime,
                status: 'pending',
                auto_publish: autoPublish || false,
                target_type: targetType || 'auto'
            })
            .select()
            .single();

        if (error) throw error;

        return new Response(JSON.stringify({
            message: 'Task scheduled successfully',
            task: data
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        console.error('Error scheduling task:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
};
