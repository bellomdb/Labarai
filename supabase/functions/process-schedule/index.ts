import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai@0.1.3'
import * as cheerio from 'https://esm.sh/cheerio@1.0.0-rc.12'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        // 1. Initialize Supabase Client
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
        const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        const supabase = createClient(supabaseUrl, supabaseKey)

        // 2. Find ONE pending task that is due
        const { data: tasks, error: fetchError } = await supabase
            .from('ai_tasks')
            .select('*')
            .eq('status', 'pending')
            .lte('scheduled_for', new Date().toISOString())
            .order('scheduled_for', { ascending: true })
            .limit(1)

        if (fetchError) throw fetchError

        if (!tasks || tasks.length === 0) {
            return new Response(JSON.stringify({ message: 'No tasks due' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            })
        }

        const task = tasks[0]
        console.log(`Processing task ${task.id}: ${task.url}`)

        // 3. Attempt to lock the task
        const { data: lockedTask, error: updateError } = await supabase
            .from('ai_tasks')
            .update({ status: 'processing' })
            .eq('id', task.id)
            .eq('status', 'pending')
            .select()
            .single()

        if (updateError || !lockedTask) {
            console.log(`Task ${task.id} was already picked up by another worker.`)
            return new Response(JSON.stringify({ message: 'Task already processing' }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            })
        }

        // 4. Fetch URL Content
        console.log(`Fetching content from: ${task.url}`)
        let rawText = ''
        let imageUrl = null
        try {
            const res = await fetch(task.url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            })

            if (!res.ok) throw new Error(`Failed to fetch URL: ${res.statusText}`)

            const html = await res.text()
            const $ = cheerio.load(html)

            // Extract Image
            imageUrl = $('meta[property="og:image"]').attr('content') ||
                $('meta[name="twitter:image"]').attr('content') ||
                $('article img').first().attr('src') ||
                $('.content img').first().attr('src') ||
                null;

            // Resolve relative URLs
            if (imageUrl && !imageUrl.startsWith('http')) {
                try {
                    imageUrl = new URL(imageUrl, task.url).toString();
                } catch (e) {
                    imageUrl = null;
                }
            }

            // Clean HTML
            $('script, style, nav, header, footer, iframe, .ad, .advertisement, .social-share').remove()

            // Extract Content
            const selectors = ['article', 'main', '.content', '#content', '.post-body', '.article-body', '.entry-content']
            let contentText = ''
            for (const selector of selectors) {
                if ($(selector).length > 0) {
                    contentText = $(selector).text()
                    break
                }
            }

            if (!contentText) contentText = $('body').text()

            rawText = contentText.replace(/\s+/g, ' ').trim()

            // Truncate
            if (rawText.length > 20000) {
                rawText = rawText.substring(0, 20000) + '... (truncated)'
            }
        } catch (fetchErr: any) {
            throw new Error(`URL Fetch Error: ${fetchErr.message}`)
        }

        // 5. Generate AI Content
        const { data: settings } = await supabase
            .from('system_settings')
            .select('*')
            .in('key', ['gemini_api_key', 'gemini_model'])

        const settingsMap = settings?.reduce((acc: any, s: any) => {
            acc[s.key] = s.value
            return acc
        }, {}) || {}

        const apiKey = settingsMap['gemini_api_key'] || Deno.env.get('GEMINI_API_KEY')
        const modelName = settingsMap['gemini_model'] || 'gemini-2.5-flash'

        if (!apiKey) throw new Error('Gemini API Key not found in settings or env vars')

        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: modelName })

        const { data: categories } = await supabase.from('categories').select('id, name, slug')
        const categoryList = categories?.map((c: any) => `${c.name} (Slug: ${c.slug})`).join(', ')

        let typeInstruction = "Based on the content, determine the appropriate type and generate the response."
        if (task.target_type && task.target_type !== 'auto') {
            typeInstruction = `IMPORTANT: The user has explicitly defined this content as type: "${task.target_type}". You MUST generate the response following the rules for "${task.target_type}" and set the "type" field in JSON to "${task.target_type}".`
        }

        const prompt = `
          You are an expert Hausa editor for "Masanawa". Convert this text into a structured Hausa article (JSON).
          
          Raw Text: """${rawText}"""
          
          Available Categories: ${categoryList}

          ${typeInstruction}
          
          Output JSON Schema:
          {
            "title": "Hausa Headline",
            "slug": "english-slug",
            "summary": "Hausa Summary",
            "content": "Markdown Content in Hausa",
            "category_slug": "The 'slug' of the most relevant category",
            "type": "news|biography|place",
            "tags": ["tag1"],
            "metadata": { "role": "...", "gender": "...", "born": "...", "location": "...", "source": "${task.url}" }
          }
          
          Rules:
          - Formal Hausa.
          - Markdown formatting.
          - Length: Minimum 500 words.
          - If Biography (or type="biography"): No title in content, include timeline.
          - If Place (or type="place"): Overview, History, Economy.
        `

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
        })

        const aiResponseText = result.response.text().replace(/```json\s*/g, '').replace(/```\s*$/g, '').trim()
        const aiData = JSON.parse(aiResponseText)

        // Resolve Category ID
        let categoryId = null;
        if (aiData.category_slug) {
            const { data: cat } = await supabase
                .from('categories')
                .select('id')
                .eq('slug', aiData.category_slug)
                .single();
            categoryId = cat?.id;
        }

        // Ensure Unique Slug
        let finalSlug = aiData.slug;
        const { data: existingSlug } = await supabase
            .from('content_items')
            .select('slug')
            .eq('slug', finalSlug)
            .maybeSingle();

        if (existingSlug) {
            finalSlug = `${finalSlug}-${Math.floor(Math.random() * 10000)}`;
        }

        // 5b. Upload Image to Storage (Inline Logic)
        let finalImageUrl = null;
        if (imageUrl) {
            try {
                console.log(`Downloading image: ${imageUrl}`);
                const imgRes = await fetch(imageUrl);
                if (imgRes.ok) {
                    const blob = await imgRes.blob();
                    const buffer = await blob.arrayBuffer();
                    const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
                    let ext = 'jpg';
                    if (contentType.includes('png')) ext = 'png';
                    if (contentType.includes('webp')) ext = 'webp';

                    const fileName = `${finalSlug}-${Date.now()}.${ext}`;
                    const filePath = `public/${fileName}`;

                    const { error: uploadError } = await supabase.storage
                        .from('content-images')
                        .upload(filePath, buffer, { contentType, upsert: true });

                    if (!uploadError) {
                        const { data: publicUrlData } = supabase.storage
                            .from('content-images')
                            .getPublicUrl(filePath);
                        finalImageUrl = publicUrlData.publicUrl;
                    }
                }
            } catch (e) {
                console.error('Image upload failed:', e);
            }
        }

        // 6. Save Content
        const { data: contentItem, error: insertError } = await supabase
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
            .single()

        if (insertError) throw insertError

        // 7. Complete Task
        await supabase.from('ai_tasks').update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            result_content_id: contentItem.id
        }).eq('id', task.id)

        return new Response(JSON.stringify({
            success: true,
            message: 'Task processed successfully',
            content_id: contentItem.id
        }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
        })

    } catch (err: any) {
        console.error('Edge Function Error:', err)
        // Update task with error
        // We need a new client or context if the error was connection related
        return new Response(JSON.stringify({ error: err.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500
        })
    }
})
