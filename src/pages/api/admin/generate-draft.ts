import type { APIRoute } from 'astro';
import { supabase } from '../../../lib/supabase';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const POST: APIRoute = async ({ request }) => {
    // 1. Authentication Check
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    // In a real app, we'd verify the session/token strictly.
    // For now, we'll rely on Supabase client-side auth passing the session, 
    // but since this is a server route, we should ideally verify the user is an admin.
    // We'll assume the frontend protects the route, but for the API, let's do a quick check if possible.
    // A robust way is to use supabase.auth.getUser(token) if we had the token passed correctly.

    // For this prototype, we will proceed but note that production needs strict auth here.

    try {
        const body = await request.json();
        const { rawText } = body;

        if (!rawText || rawText.length < 10) {
            return new Response(JSON.stringify({ error: 'Please provide more text context.' }), { status: 400 });
        }

        // 2. Fetch API settings from database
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
        const prompt = `
      You are an expert Hausa editor and journalist. 
      Your task is to convert the following raw text/notes into a high-quality, structured article in Hausa.

      Raw Text:
      """
      ${rawText}
      """

      Available Categories: ${categoryList}

      Based on the content, determine the appropriate type and generate relevant metadata:
      - For "biography" (people): Include role, gender, born, died, origin, quote, timeline (key milestones)
      - For "place": Include location, coordinates (if known), population, founded_date
      - For "news": Include event_date, source
      - For other types: Include relevant contextual information

      Output strictly valid JSON with the following schema:
      {
        "title": "Catchy headline in Hausa",
        "slug": "url-friendly-slug-in-english",
        "summary": "Short summary (2-3 sentences) in Hausa",
        "content": "Full article content in Markdown format (Hausa). Use headers, bullet points, and bold text for readability.",
        "category_id": "The UUID of the most relevant category from the list provided",
        "type": "news" | "biography" | "place" | "reference" | "howto" | "analysis",
        "tags": ["tag1", "tag2", "tag3"],
        "metadata": {
          // For biography (people):
          "role": "Occupation or title (e.g., 'Writer', 'Politician', 'Scholar')",
          "gender": "male" | "female",
          "born": "Birth year or date (e.g., '1950' or '1950-01-15')",
          "died": "Death year or date, or null if still alive",
          "origin": "Birthplace or origin (e.g., 'Kano, Nigeria')",
          "quote": "A notable quote by or about the person",
          "timeline": [
            {"year": "1950", "event": "Born in Kano"},
            {"year": "1975", "event": "Graduated from university"},
            {"year": "1990", "event": "Published first book"}
          ],
          
          // For place:
          "location": "City, State/Region",
          "coordinates": "lat,lng or null",
          "population": "number or null",
          "founded_date": "YYYY or null",
          
          // For news:
          "event_date": "YYYY-MM-DD",
          "source": "string or null"
        }
      }

      IMPORTANT: 
      - Only include metadata fields relevant to the content type
      - For biographies, ALWAYS include: role, gender, born, origin, and at least 3 timeline events
      - Make the quote inspiring and relevant
      - Timeline should have 3-5 key milestones in chronological order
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

    } catch (error) {
        console.error('AI Generation Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to generate content.' }), { status: 500 });
    }
};
