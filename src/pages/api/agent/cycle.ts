import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '../../../lib/supabase';
import {
    TOPIC_GENERATION_PROMPT,
    ARTICLE_BASE_PROMPT,
    ARTICLE_DEFAULT_PROMPT,
    ARTICLE_SPECIFIC_PROMPTS
} from './prompts';

const genAI = new GoogleGenerativeAI(import.meta.env.GEMINI_API_KEY || '');

export const POST = async ({ request }: { request: Request }) => {
    try {
        if (!import.meta.env.GEMINI_API_KEY) {
            return new Response(JSON.stringify({ message: 'Gemini API Key missing' }), { status: 500 });
        }

        // 0. Rate Limiting (Simple IP check via Supabase)
        const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
        // We use a simplified check: count logs from this IP (if we logged IP, but we don't yet).
        // Alternatively, just count total global requests for now to prevent massive abuse, 
        // or better: use a dedicated table. 
        // Since we don't have a rate_limit table, we'll use agent_logs count as a proxy for "system load"
        // or just skip strict IP rate limiting for this demo if we can't easily get IP in Astro SSR without adapter.
        // But let's try to be safe.

        const { count } = await supabase
            .from('agent_logs')
            .select('*', { count: 'exact', head: true })
            .eq('action', 'manual_cycle')
            .gt('timestamp', new Date(Date.now() - 60000).toISOString()); // Last minute

        if (count && count > 5) { // Limit: 5 requests per minute globally for the demo
            return new Response(JSON.stringify({ error: 'Rate limit exceeded. Try again later.' }), { status: 429 });
        }

        const modelName = import.meta.env.GEMINI_MODEL_NAME || 'gemini-2.0-flash-exp';
        const model = genAI.getGenerativeModel({ model: modelName });

        // 1. Ideation (Generate Topic)
        const topicResult = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: TOPIC_GENERATION_PROMPT }] }],
            generationConfig: { responseMimeType: 'application/json' }
        });
        const topicData = JSON.parse(topicResult.response.text());
        const { topic, category } = topicData;

        if (!topic || !category) {
            throw new Error('Failed to generate valid topic/category');
        }

        // 2. Writing
        const basePrompt = ARTICLE_BASE_PROMPT
            .replace('${topic}', topic)
            .replace('${category}', category);

        let specificPrompt = ARTICLE_DEFAULT_PROMPT;
        const catLower = category.toLowerCase();

        if (['mutane', 'people', 'biography'].includes(catLower)) {
            specificPrompt = ARTICLE_SPECIFIC_PROMPTS['mutane'];
        } else if (['wurare', 'places', 'landmarks'].includes(catLower)) {
            specificPrompt = ARTICLE_SPECIFIC_PROMPTS['wurare'];
        } else if (['tarihi', 'history'].includes(catLower)) {
            specificPrompt = ARTICLE_SPECIFIC_PROMPTS['tarihi'];
        } else if (["al'ada", "culture", "tradition"].includes(catLower)) {
            specificPrompt = ARTICLE_SPECIFIC_PROMPTS["al'ada"];
        }

        const finalPrompt = basePrompt + specificPrompt;

        const articleResult = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: finalPrompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
        });
        const articleData = JSON.parse(articleResult.response.text());

        // 2.5 Image Generation (Pollinations Fallback for Frontend)
        let imageUrl = null;
        if (!['mutane', 'people', 'biography'].includes(catLower)) {
            const imagePrompt = `${topic}. ${articleData.summary || ''}. High quality, realistic, news photography style, 4k, highly detailed, cultural context of Northern Nigeria.`;
            const encodedPrompt = encodeURIComponent(imagePrompt);
            const seed = Math.floor(Math.random() * 10000);
            imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?seed=${seed}&width=1024&height=600&nologo=true`;
        }

        // 3. Resolve Category ID
        let categoryId;
        const { data: categoryData } = await supabase
            .from('categories')
            .select('id')
            .ilike('name', category)
            .single();

        if (categoryData) {
            categoryId = categoryData.id;
        } else {
            const { data: newCat, error: catError } = await supabase
                .from('categories')
                .insert({
                    name: category,
                    slug: category.toLowerCase().replace(/\s+/g, '-'),
                    description: `Content related to ${category}`
                })
                .select()
                .single();

            if (catError || !newCat) {
                throw new Error(`Category '${category}' not found and could not be created: ${catError?.message}`);
            }
            categoryId = newCat.id;
        }

        // 4. Insert Article
        // Check collision
        const { data: existing } = await supabase
            .from('content_items')
            .select('id')
            .eq('slug', articleData.slug)
            .single();

        if (existing) {
            articleData.slug = `${articleData.slug}-${Date.now()}`;
        }

        const payload = {
            title: articleData.title,
            slug: articleData.slug,
            type: articleData.type || 'news',
            summary: articleData.summary,
            content: articleData.content,
            status: 'published',
            category_id: categoryId,
            tags: articleData.tags || ['Auto Generated'],
            image_url: imageUrl,
            views: 0,
            confidence_score: 0.9,
            metadata: articleData.metadata || {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            published_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('content_items')
            .insert(payload)
            .select()
            .single();

        if (error) throw error;

        // Log action
        await supabase.from('agent_logs').insert({
            action: 'manual_cycle',
            details: { topic, category, article_id: data.id },
            status: 'success'
        });

        return new Response(JSON.stringify({
            status: 'success',
            message: 'Cycle completed successfully',
            data: { topic, category, article: data }
        }), { status: 200 });

    } catch (error: any) {
        console.error('Cycle Error:', error);
        await supabase.from('agent_logs').insert({
            action: 'manual_cycle',
            details: { error: error.message },
            status: 'failure'
        });

        return new Response(JSON.stringify({
            error: 'Internal Server Error',
            details: error.message
        }), { status: 500 });
    }
};
