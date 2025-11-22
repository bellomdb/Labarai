import { GoogleGenerativeAI } from '@google/generative-ai';
import * as cheerio from 'cheerio';
import { supabase } from './supabase';

export async function fetchUrlContent(url: string): Promise<{ text: string; image: string | null }> {
    console.log('Fetching URL:', url);
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
    });

    if (!response.ok) throw new Error(`Failed to fetch URL: ${response.statusText}`);

    const html = await response.text();
    const $ = cheerio.load(html);

    // 1. Extract Image (Open Graph or First Image)
    let imageUrl = $('meta[property="og:image"]').attr('content') ||
        $('meta[name="twitter:image"]').attr('content') ||
        $('article img').first().attr('src') ||
        $('.content img').first().attr('src') ||
        null;

    // Resolve relative URLs
    if (imageUrl && !imageUrl.startsWith('http')) {
        try {
            imageUrl = new URL(imageUrl, url).toString();
        } catch (e) {
            imageUrl = null;
        }
    }

    // 2. Remove scripts, styles, and other noise
    $('script').remove();
    $('style').remove();
    $('nav').remove();
    $('header').remove();
    $('footer').remove();
    $('iframe').remove();
    $('.ad').remove();
    $('.advertisement').remove();
    $('.sidebar').remove();
    $('.cookie-consent').remove();

    // 3. Extract main content (heuristics)
    let contentText = '';
    const selectors = ['article', 'main', '.content', '#content', '.post-body', '.article-body', '.entry-content'];

    for (const selector of selectors) {
        if ($(selector).length > 0) {
            contentText = $(selector).text();
            break;
        }
    }

    if (!contentText || contentText.length < 100) {
        // Fallback to meta description or body
        contentText = $('meta[name="description"]').attr('content') ||
            $('meta[property="og:description"]').attr('content') ||
            $('body').text();
    }

    // Clean up whitespace
    let cleanText = contentText.replace(/\s+/g, ' ').trim();

    // Limit length
    if (cleanText.length > 20000) {
        cleanText = cleanText.substring(0, 20000) + '... (truncated)';
    }

    return { text: cleanText, image: imageUrl };
}

// Helper to clean JSON
function cleanJsonString(str: string): string {
    // Remove markdown code blocks if present
    let clean = str.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
    // Remove any leading/trailing whitespace
    return clean.trim();
}

export async function generateHausaContent(rawText: string, targetType: string = 'auto'): Promise<string> {
    // 1. Fetch API settings
    const { data: settings } = await supabase
        .from('system_settings')
        .select('*')
        .in('key', ['gemini_api_key', 'gemini_model']);

    const settingsMap = settings?.reduce((acc, s) => {
        acc[s.key] = s.value;
        return acc;
    }, {} as Record<string, string>) || {};

    const apiKey = settingsMap['gemini_api_key'] || import.meta.env.GEMINI_API_KEY;
    const modelName = settingsMap['gemini_model'] || 'gemini-2.5-flash';

    if (!apiKey) {
        throw new Error('Gemini API key not configured');
    }

    // 2. Fetch Categories
    const { data: categories } = await supabase.from('categories').select('id, name, slug');
    const categoryList = categories?.map(c => `${c.name} (Slug: ${c.slug})`).join(', ');

    // 3. Initialize AI
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName });

    let typeInstruction = "Based on the content, determine the appropriate type and generate the response.";
    if (targetType && targetType !== 'auto') {
        typeInstruction = `IMPORTANT: The user has explicitly defined this content as type: "${targetType}". You MUST generate the response following the rules for "${targetType}" and set the "type" field in JSON to "${targetType}".`;
    }

    const prompt = `
      You are an expert Hausa editor and journalist for "Masanawa", a premium knowledge platform. 
      Your task is to convert the following raw text/notes into a high-quality, structured article in Hausa.

      Raw Text:
      """
      ${rawText}
      """

      Available Categories: ${categoryList}

      ${typeInstruction}

      ### CONTENT GENERATION RULES:
      1. **Language**: Write in standard, formal Hausa (Hausar Boko).
      2. **Tone**: Professional, objective, and engaging.
      3. **Length**: The 'content' MUST be substantial (minimum 500 words) unless the source is very short. Expand with context if needed.
      4. **Formatting**: Use Markdown (##, ###, **, >, *).

      ### TYPE-SPECIFIC INSTRUCTIONS:
      **A. IF BIOGRAPHY (Mutane) or type="biography":**
      - **Structure**: Intro, Early Life, Career, Legacy.
      - No title at start. No Born/Died list at top.

      **B. IF NEWS (Labarai) or type="news":**
      - **Structure**: Inverted Pyramid. Lead, Body, Conclusion.

      **C. IF PLACE (Wurare) or type="place":**
      - **Structure**: Overview, History, Economy/Culture.

      ### METADATA SCHEMA (JSON):
      Output strictly valid JSON:
      {
        "title": "Catchy headline in Hausa (Max 60 chars)",
        "slug": "url-friendly-slug-in-english",
        "summary": "Compelling summary (2-3 sentences) in Hausa",
        "content": "Full article content in Markdown format (Hausa).",
        "category_slug": "The 'slug' of the most relevant category from the list above (e.g., 'labarai', 'mutane', 'wurare')",
        "type": "news" | "biography" | "place",
        "tags": ["tag1", "tag2"],
        "metadata": {
          "role": "...", "gender": "...", "born": "...", "died": "...", "origin": "...", "quote": "...", "timeline": [{"year": "...", "event": "..."}],
          "location": "...", "population": "...", "founded_date": "...",
          "event_date": "...", "source": "..."
        }
      }
    `;

    const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
    });

    const text = result.response.text();
    return cleanJsonString(text);
}
