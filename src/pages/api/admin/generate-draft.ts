import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as cheerio from 'cheerio';

export const POST: APIRoute = async ({ request, cookies }) => {
    // 1. Authentication Check
    const token = cookies.get('sb-access-token')?.value;

    if (!token) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    let apiKey = '';
    let modelName = 'gemini-2.5-flash';
    let prompt = '';

    try {
        const body = await request.json();
        let { rawText } = body;

        if (!rawText || rawText.length < 5) {
            return new Response(JSON.stringify({ error: 'Please provide more text context or a valid URL.' }), { status: 400 });
        }

        // --- URL FETCHING LOGIC ---
        // Check if input is a URL
        const urlRegex = /^(http|https):\/\/[^ "]+$/;
        if (urlRegex.test(rawText.trim())) {
            console.log('URL detected, fetching content:', rawText);
            try {
                const response = await fetch(rawText.trim(), {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    }
                });

                if (!response.ok) throw new Error(`Failed to fetch URL: ${response.statusText}`);

                const html = await response.text();
                const $ = cheerio.load(html);

                // Remove scripts, styles, and other noise
                $('script').remove();
                $('style').remove();
                $('nav').remove();
                $('header').remove();
                $('footer').remove();
                $('iframe').remove();
                $('.ad').remove();
                $('.advertisement').remove();

                // Extract main content (heuristics)
                // Try to find common article containers
                let contentText = '';
                const selectors = ['article', 'main', '.content', '#content', '.post-body', '.article-body', '.entry-content'];

                for (const selector of selectors) {
                    if ($(selector).length > 0) {
                        contentText = $(selector).text();
                        break;
                    }
                }

                // Fallback to body if no specific container found
                if (!contentText) {
                    contentText = $('body').text();
                }

                // Clean up whitespace
                rawText = contentText.replace(/\s+/g, ' ').trim();

                // Limit length to avoid token limits (approx 20k chars is safe for Gemini Flash)
                if (rawText.length > 20000) {
                    rawText = rawText.substring(0, 20000) + '... (truncated)';
                }

                console.log('Successfully extracted text from URL. Length:', rawText.length);

            } catch (fetchError: any) {
                console.error('Error fetching URL:', fetchError);
                return new Response(JSON.stringify({
                    error: `Failed to fetch content from URL: ${fetchError.message}. Please paste the text manually.`
                }), { status: 400 });
            }
        }
        // --------------------------

        // 2. Fetch API settings from database
        const { data: settings } = await supabase
            .from('system_settings')
            .select('*')
            .in('key', ['gemini_api_key', 'gemini_model']);

        const settingsMap = settings?.reduce((acc, s) => {
            acc[s.key] = s.value;
            return acc;
        }, {} as Record<string, string>) || {};

        apiKey = settingsMap['gemini_api_key'] || import.meta.env.GEMINI_API_KEY;
        modelName = settingsMap['gemini_model'] || 'gemini-2.5-flash';

        if (!apiKey) {
            return new Response(JSON.stringify({
                error: 'Gemini API key not configured. Please add it in Settings.'
            }), { status: 400 });
        }

        // 3. Initialize AI
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        // 3. Fetch Categories for context
        const { data: categories } = await supabase.from('categories').select('id, name, slug');
        const categoryList = categories?.map(c => `${c.name} (ID: ${c.id})`).join(', ');

        // 4. Generate Content
        prompt = `
      You are an expert Hausa editor and journalist for "Masanawa", a premium knowledge platform. 
      Your task is to convert the following raw text/notes (which might be scraped from a website) into a high-quality, structured article in Hausa.

      Raw Text Source:
      """
      ${rawText}
      """

      Available Categories: ${categoryList}

      Based on the content, determine the appropriate type and generate the response.

      ### CONTENT GENERATION RULES:

      1. **Language**: Write in standard, formal Hausa (Hausar Boko).
      2. **Tone**: Professional, objective, and engaging.
      3. **Formatting**: Use Markdown.
         - Use ## for main section headers.
         - Use ### for subsections.
         - Use **bold** for key terms.
         - Use > for blockquotes.
         - Use * for bullet points.

      ### TYPE-SPECIFIC INSTRUCTIONS:

      **A. IF BIOGRAPHY (Mutane):**
      - **Structure**:
        1. **Introduction**: Brief overview of who they are and why they are famous.
        2. **Early Life (Rayuwar Farko)**: Birth, family, education.
        3. **Career/Achievements (Ayyuka da Nasarori)**: Key milestones.
        4. **Legacy (Gado)**: Impact on society.
      - **Do NOT** put a title at the start of the content (the template handles it).
      - **Do NOT** list "Born/Died" as text at the top (metadata handles it).

      **B. IF NEWS (Labarai):**
      - **Structure**: Inverted Pyramid (Most important info first).
      - **Lead Paragraph**: Who, what, when, where, why.
      - **Body**: Details, context, quotes.
      - **Conclusion**: What's next?

      **C. IF PLACE (Wurare):**
      - **Structure**:
        1. **Overview**: Location and significance.
        2. **History (Tarihi)**: When founded, key events.
        3. **Economy/Culture**: What makes it unique.

      ### METADATA SCHEMA (JSON):

      Output strictly valid JSON with the following schema:
      {
        "title": "Catchy headline in Hausa (Max 60 chars)",
        "slug": "url-friendly-slug-in-english",
        "summary": "Compelling summary (2-3 sentences) in Hausa",
        "content": "Full article content in Markdown format (Hausa).",
        "category_id": "The UUID of the most relevant category",
        "type": "news" | "biography" | "place" | "reference" | "howto" | "analysis",
        "tags": ["tag1", "tag2", "tag3"],
        "metadata": {
          // For biography (people):
          "role": "Occupation/Title (e.g., 'Sarkin Kano', 'Marubuci')",
          "gender": "male" | "female",
          "born": "YYYY or YYYY-MM-DD",
          "died": "YYYY or YYYY-MM-DD or null",
          "origin": "City, State",
          "quote": "A short, impactful quote in Hausa (max 20 words)",
          "timeline": [
            {"year": "YYYY", "event": "Short event description in Hausa"},
            {"year": "YYYY", "event": "Another event"}
          ],
          
          // For place:
          "location": "Region/State",
          "population": "Approximate number (e.g., 'Miliyan 2')",
          "founded_date": "YYYY",
          
          // For news:
          "event_date": "YYYY-MM-DD",
          "source": "Original source if known"
        }
      }

      IMPORTANT: 
      - For biographies, the 'timeline' MUST have 3-5 items.
      - The 'quote' should be inspiring.
      - Ensure 'content' is long enough (at least 300 words) and well-formatted.
    `;

        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
        });

        const response = result.response;
        const text = response.text();

        return new Response(text, {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (err: any) {
        console.error('AI Generation Error Details:', {
            message: err.message,
            stack: err.stack,
            model: modelName,
            apiKeyPresent: !!apiKey
        });

        // Fallback to gemini-1.5-flash if the selected model fails
        if (modelName !== 'gemini-1.5-flash' && apiKey) {
            console.log('Retrying with gemini-1.5-flash...');
            try {
                const genAI = new GoogleGenerativeAI(apiKey);
                const fallbackModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                const result = await fallbackModel.generateContent({
                    contents: [{ role: "user", parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: "application/json" }
                });
                const response = result.response;
                const text = response.text();
                return new Response(text, {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            } catch (fallbackError) {
                console.error('Fallback AI Generation Error:', fallbackError);
            }
        }

        return new Response(JSON.stringify({
            error: `Failed to generate content. Error: ${err.message || 'Unknown error'}`
        }), { status: 500 });
    }
};
