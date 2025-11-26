import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '../../../lib/supabase';
import { ARTICLE_BASE_PROMPT, ARTICLE_DEFAULT_PROMPT, ARTICLE_SPECIFIC_PROMPTS, REFINE_PROMPT } from './prompts';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(import.meta.env.GEMINI_API_KEY || '');

export const POST = async ({ request }: { request: Request }) => {
    try {
        // Rate Limiting
        const { count } = await supabase
            .from('agent_logs')
            .select('*', { count: 'exact', head: true })
            .eq('action', 'manual_command')
            .gt('timestamp', new Date(Date.now() - 60000).toISOString());

        if (count && count > 10) { // Limit: 10 requests per minute
            return new Response(JSON.stringify({ error: 'Rate limit exceeded. Try again later.' }), { status: 429 });
        }

        const body = await request.json();
        const { mode, topic, category, rawText } = body;

        if (!import.meta.env.GEMINI_API_KEY) {
            return new Response(JSON.stringify({ message: 'Gemini API Key missing' }), { status: 500 });
        }

        // Use configured model or fallback
        const modelName = import.meta.env.GEMINI_MODEL_NAME || 'gemini-2.0-flash-exp';
        const model = genAI.getGenerativeModel({ model: modelName });
        let prompt = '';

        // 1. Construct Prompt based on Mode
        if (mode === 'refine') {
            prompt = REFINE_PROMPT
                .replace('${topic}', topic)
                .replace('${category}', category)
                .replace('${rawText}', rawText || '');
        } else {
            // Generate Mode - Logic aligned with main.py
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

            prompt = basePrompt + specificPrompt;
        }

        // 2. Call AI
        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' }
        });

        const responseText = result.response.text();
        const articleData = JSON.parse(responseText);

        // 3. Insert into Supabase

        // Resolve Category ID
        const { data: categoryData } = await supabase
            .from('categories')
            .select('id')
            .ilike('name', category) // Case-insensitive match
            .single();

        if (!categoryData) {
            throw new Error(`Category '${category}' not found in database. Please ensure categories are seeded.`);
        }

        // Check for slug collision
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
            type: articleData.type || 'news', // Use type from AI or default
            summary: articleData.summary,
            content: articleData.content,
            status: 'published',
            category_id: categoryData.id, // Use resolved ID
            tags: articleData.tags || ['Admin Generated'],
            views: 0,
            confidence_score: 1.0, // Manual/Admin trigger = high confidence
            metadata: articleData.metadata || {}, // Save metadata
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            published_at: new Date().toISOString()
        };

        const { data, error } = await supabase
            .from('content_items')
            .insert(payload)
            .select()
            .single();

        if (error) {
            throw new Error(error.message);
        }

        // Log action
        await supabase.from('agent_logs').insert({
            action: 'manual_command',
            details: { mode, topic, category, article_id: data.id },
            status: 'success'
        });

        return new Response(JSON.stringify({
            status: 'success',
            message: 'Article generated and published',
            article: data
        }), { status: 200 });

    } catch (error) {
        console.error('Error processing command:', error);

        // Log failure
        await supabase.from('agent_logs').insert({
            action: 'manual_command',
            details: { error: error instanceof Error ? error.message : 'Unknown error' },
            status: 'failure'
        });

        return new Response(JSON.stringify({
            error: 'Internal Server Error',
            details: error instanceof Error ? error.message : 'Unknown error'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
