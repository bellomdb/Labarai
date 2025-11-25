import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { GoogleGenerativeAI } from 'https://esm.sh/@google/generative-ai'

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
        // 1. Initialize Clients
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const apiKey = Deno.env.get('GEMINI_API_KEY')
        if (!apiKey) throw new Error('Missing GEMINI_API_KEY')

        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' })

        // 2. Parse Request (Manual Trigger or Scheduled)
        const { manual, topic: requestedTopic } = await req.json().catch(() => ({}))

        // 3. Determine Topic
        let topic = requestedTopic
        if (!topic) {
            // If no topic provided, pick a random one or fetch from a "requested_topics" table
            // For now, we'll use a static list for demo purposes
            const defaultTopics = [
                "The History of Kano Walls",
                "Queen Amina of Zazzau",
                "The Durbar Festival",
                "Traditional Hausa Architecture",
                "The Groundnut Pyramids",
                "Bayajidda Legend"
            ]
            topic = defaultTopics[Math.floor(Math.random() * defaultTopics.length)]
        }

        // Log start
        await supabaseClient.from('agent_logs').insert({
            action: 'start_cycle',
            details: { topic, manual },
            status: 'in_progress'
        })

        // 4. Generate Content with Gemini
        const prompt = `
    You are an expert Hausa historian and journalist. Write a comprehensive article about '${topic}'.
    
    Structure:
    1. Title (Hausa)
    2. Excerpt (English summary, max 30 words)
    3. Content (Rich HTML, mostly Hausa, with some English context where necessary. Use <h2>, <p>, <ul> tags.)
    4. Category (News, Culture, History, or Education)
    
    Return strictly valid JSON format: { "title": "...", "excerpt": "...", "content": "...", "category": "..." }
    `

        const result = await model.generateContent(prompt)
        const response = await result.response
        const text = response.text()

        // Clean up markdown code blocks if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim()
        const articleData = JSON.parse(jsonStr)

        // 5. Save to Supabase
        // First, ensure category exists
        let categoryId
        const { data: existingCategory } = await supabaseClient
            .from('categories')
            .select('id')
            .ilike('name', articleData.category)
            .single()

        if (existingCategory) {
            categoryId = existingCategory.id
        } else {
            const { data: newCategory, error: catError } = await supabaseClient
                .from('categories')
                .insert({
                    name: articleData.category,
                    slug: articleData.category.toLowerCase().replace(/\s+/g, '-')
                })
                .select('id')
                .single()

            if (catError) throw new Error(`Category Error: ${catError.message}`)
            categoryId = newCategory.id
        }

        // Create Article
        const slug = articleData.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') + '-' + Date.now().toString().slice(-4)

        const { data: article, error: articleError } = await supabaseClient
            .from('content_items')
            .insert({
                title: articleData.title,
                slug: slug,
                type: 'reference', // Defaulting to reference for now
                summary: articleData.excerpt,
                content: articleData.content,
                status: 'draft', // Always draft first
                category_id: categoryId,
                author_name: 'Masanawa AI Agent',
                confidence_score: 0.9,
                metadata: { generated_by: 'gemini-pro', prompt_topic: topic }
            })
            .select()
            .single()

        if (articleError) throw articleError

        // Log success
        await supabaseClient.from('agent_logs').insert({
            action: 'complete_cycle',
            details: { topic, article_id: article.id, title: article.title },
            status: 'success'
        })

        return new Response(
            JSON.stringify({ success: true, article }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )

    } catch (error) {
        // Log failure
        const supabaseClient = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        await supabaseClient.from('agent_logs').insert({
            action: 'error',
            details: { error: error.message },
            status: 'failure'
        })

        return new Response(
            JSON.stringify({ success: false, error: error.message }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
        )
    }
})
