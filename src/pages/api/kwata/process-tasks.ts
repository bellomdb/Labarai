import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase';
import { fetchUrlContent, generateHausaContent } from '../../../lib/ai-service';
import { uploadImageFromUrl } from '../../../lib/image-service';

export const GET: APIRoute = async ({ request, url }) => {
    // 0. Security Check
    const authHeader = request.headers.get('Authorization');
    const cronKey = url.searchParams.get('key');
    const CRON_SECRET = import.meta.env.CRON_SECRET || 'masanawa_secure_cron_key';

    const isAuthorized = cronKey === CRON_SECRET || authHeader?.startsWith('Bearer ');

    if (!isAuthorized && import.meta.env.PROD) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    // 1. Find ONE pending task that is due
    const { data: tasks, error } = await supabase
        .from('ai_tasks')
        .select('*')
        .eq('status', 'pending')
        .lte('scheduled_for', new Date().toISOString())
        .order('scheduled_for', { ascending: true })
        .limit(1);

    if (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }

    if (!tasks || tasks.length === 0) {
        return new Response(JSON.stringify({ message: 'No tasks due' }), { status: 200 });
    }

    const task = tasks[0];
    console.log(`Processing task ${task.id} for URL: ${task.url}`);

    // 2. Mark as processing
    await supabase.from('ai_tasks').update({ status: 'processing' }).eq('id', task.id);

    try {
        // 3. Fetch Content
        const { text: rawText, image: sourceImageUrl } = await fetchUrlContent(task.url);

        // 4. Generate AI Draft
        const aiResponseJson = await generateHausaContent(rawText, task.target_type);
        const aiData = JSON.parse(aiResponseJson);

        // 4b. Resolve Category ID from Slug
        let categoryId = null;
        if (aiData.category_slug) {
            const { data: cat } = await supabase
                .from('categories')
                .select('id')
                .eq('slug', aiData.category_slug)
                .single();
            categoryId = cat?.id;
        }

        // 4c. Ensure Unique Slug
        let finalSlug = aiData.slug;
        const { data: existingSlug } = await supabase
            .from('content_items')
            .select('slug')
            .eq('slug', finalSlug)
            .maybeSingle();

        if (existingSlug) {
            finalSlug = `${finalSlug}-${Math.floor(Math.random() * 10000)}`;
        }

        // 4d. Process Image (Download & Upload)
        let finalImageUrl = null;
        if (sourceImageUrl) {
            finalImageUrl = await uploadImageFromUrl(sourceImageUrl, finalSlug);
        }

        // 5. Create Draft in Content Items
        const { data: contentItem, error: contentError } = await supabase
            .from('content_items')
            .insert({
                title: aiData.title,
                slug: finalSlug,
                summary: aiData.summary,
                content: aiData.content,
                category_id: categoryId,
                type: aiData.type,
                status: task.auto_publish ? 'published' : 'draft',
                published_at: task.auto_publish ? new Date().toISOString() : null,
                metadata: aiData.metadata,
                tags: aiData.tags,
                image_url: finalImageUrl,
                source_url: task.url
            })
            .select()
            .single();

        if (contentError) throw contentError;

        // 6. Mark Task as Completed
        await supabase.from('ai_tasks').update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            result_content_id: contentItem.id
        }).eq('id', task.id);

        return new Response(JSON.stringify({
            message: 'Task processed successfully',
            task_id: task.id,
            content_id: contentItem.id
        }), { status: 200 });

    } catch (err: any) {
        console.error(`Task ${task.id} failed:`, err);

        // Update task with error
        await supabase.from('ai_tasks').update({
            status: 'failed',
            error_message: err.message,
            retry_count: (task.retry_count || 0) + 1
        }).eq('id', task.id);

        return new Response(JSON.stringify({
            error: 'Task failed',
            details: err.message
        }), { status: 500 });
    }
};
