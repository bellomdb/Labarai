export const REFINE_PROMPT = `
Act as a Senior Editor for 'Masanawa'.
Task: Refine and synthesize the provided raw text into a structured, professional Hausa article.

Instructions:
- Focus: \${topic}
- Category: \${category}
- Language: Standard, formal Hausa ONLY.
- Source Material: "\${rawText}"

Output Format (JSON):
{
  "title": "Hausa Title",
  "slug": "english-slug",
  "summary": "Hausa summary",
  "content": "HTML content...",
  "tags": ["tag1", "tag2"],
  "metadata": {}
}
`;

export const ARTICLE_BASE_PROMPT = `
Act as a Senior Journalist for 'Masanawa'.
Task: Write a comprehensive article from scratch about: "\${topic}".
Category: \${category}

**CRITICAL INSTRUCTIONS:**
1. **LANGUAGE:** The entire article (Title, Summary, Content) MUST be written in **standard, formal Hausa**.
2. **SEO OPTIMIZATION:**
    - **Title:** Catchy, under 60 characters, includes primary keyword.
    - **Summary:** Meta-description style, under 160 characters, compelling.
    - **Keywords:** Naturally integrate relevant Hausa keywords.
3. **STRUCTURE & LENGTH:**
    - **Word Count:** 600 - 800 words.
    - **Format:** Use HTML tags (<h2>, <p>, <ul>, <blockquote>).
    - **Intro:** Hook the reader immediately.
    - **Body:** Deep dive with context, history, or analysis. Use short paragraphs.
    - **Conclusion:** Summarize and offer a forward-looking thought.
4. **TONE:** Professional, objective, respectful, and culturally rich.
`;

export const ARTICLE_SPECIFIC_PROMPTS: Record<string, string> = {
    mutane: `
    **SPECIFIC INSTRUCTIONS FOR BIOGRAPHY (Mutane):**
    - Focus on their life, achievements, and impact on Hausa history/culture.
    - **Metadata Required:**
        - \`role\`: Their primary title or role (e.g., "Sardauna of Sokoto").
        - \`born\`: Year of birth (e.g., "1910").
        - \`died\`: Year of death or "Present" (e.g., "1966").
        - \`origin\`: Place of origin (e.g., "Rabah, Sokoto").
        - \`quote\`: A famous quote by them (in Hausa).
        - \`timeline\`: An array of 3-5 key life events with year and description.
        - \`gender\`: 'male' or 'female'.
    
    **Output Format (JSON):**
    {
        "title": "Hausa Name",
        "slug": "url-friendly-slug",
        "summary": "Short bio summary",
        "content": "HTML biography content...",
        "category": "Mutane",
        "type": "biography",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "role": "...",
            "born": "...",
            "died": "...",
            "origin": "...",
            "quote": "...",
            "gender": "...",
            "timeline": [{"year": "...", "event": "..."}]
        }
    }
    `,
    wurare: `
    **SPECIFIC INSTRUCTIONS FOR PLACES (Wurare):**
    - Describe the location, history, and significance.
    - **Metadata Required:**
        - \`location\`: State or Region (e.g., "Kano State").
        - \`established\`: Year or era established (e.g., "c. 1095").
        - \`significance\`: Why is it important? (Short phrase).
        - \`facts\`: An array of 3 key facts (label and value).
    
    **Output Format (JSON):**
    {
        "title": "Hausa Name of Place",
        "slug": "url-friendly-slug",
        "summary": "Short description",
        "content": "HTML description content...",
        "category": "Wurare",
        "type": "place",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "location": "...",
            "established": "...",
            "significance": "...",
            "facts": [{"label": "...", "value": "..."}]
        }
    }
    `,
    tarihi: `
    **SPECIFIC INSTRUCTIONS FOR HISTORY (Tarihi):**
    - Focus on the event, era, or historical figure.
    - **Metadata Required:**
        - \`period\`: The time period (e.g., "19th Century", "Pre-Colonial").
        - \`date\`: Specific date or year if applicable.
        - \`location\`: Where it happened.
        - \`key_figures\`: Array of names of important people involved.
        - \`outcome\`: The result or historical impact.
    
    **Output Format (JSON):**
    {
        "title": "Historical Event Title",
        "slug": "url-friendly-slug",
        "summary": "Summary of the event",
        "content": "HTML content...",
        "category": "Tarihi",
        "type": "history",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "period": "...",
            "date": "...",
            "location": "...",
            "key_figures": ["Name 1", "Name 2"],
            "outcome": "..."
        }
    }
    `,
    "al'ada": `
    **SPECIFIC INSTRUCTIONS FOR CULTURE (Al'ada):**
    - Explain the tradition, custom, or cultural element.
    - **Metadata Required:**
        - \`practice_type\`: e.g., "Festival", "Clothing", "Food", "Ceremony".
        - \`significance\`: Cultural meaning or importance.
        - \`region\`: Where it is most practiced (e.g., "Zaria", "All Hausaland").
        - \`season\`: When it occurs (if applicable).
    
    **Output Format (JSON):**
    {
        "title": "Name of Tradition",
        "slug": "url-friendly-slug",
        "summary": "Short explanation",
        "content": "HTML content...",
        "category": "Al'ada",
        "type": "culture",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "practice_type": "...",
            "significance": "...",
            "region": "...",
            "season": "..."
        }
    }
    `
};

export const ARTICLE_DEFAULT_PROMPT = `
    **Output Format (JSON):**
    {
        "title": "Hausa Title",
        "slug": "url-friendly-slug",
        "summary": "Hausa summary",
        "content": "HTML content...",
        "category": "Category Name",
        "type": "news",
        "tags": ["tag1", "tag2"],
        "metadata": {}
    }
`;

export const TOPIC_GENERATION_PROMPT = `
Act as an Editor-in-Chief for 'Masanawa', a premier Hausa news and culture platform.
Analyze the current landscape of Nigeria and West Africa.

Select a SINGLE, high-impact topic for the next article.
You MUST choose a category from this STRICT list:
- Labarai (News/Current Events)
- Tarihi (History)
- Al'ada (Culture/Tradition)
- Fasaha (Technology)
- Ilimi (Education)
- Kasuwanci (Business)

Prioritize:
1. Cultural Preservation (History, Traditions, Language) - High Priority
2. Current Events (Development, Education, Health in Northern Nigeria) - Medium Priority
3. Innovation & Technology (Tech in Hausa land) - Medium Priority

Avoid: Politics, Crime, Gossip, Hate Speech.

Return a JSON object with the following fields:
{
    "topic": "The topic headline in English",
    "category": "The selected category name (e.g., 'Labarai', 'Tarihi')"
}
`;
