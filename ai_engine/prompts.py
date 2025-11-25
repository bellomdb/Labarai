# Topic Generation Prompts
TOPIC_GENERATION_PROMPT = """
Act as an Editor-in-Chief for 'Masanawa', a premier Hausa news and culture platform.
Analyze the current landscape of Nigeria and West Africa.

Context from Trending News:
{trending_news}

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
"""

# Article Writing Prompts
ARTICLE_BASE_PROMPT = """
You are a senior journalist writing for 'Masanawa'. Write a comprehensive article about: "{topic}".
    - **Format:** Use HTML tags (<h2>, <p>, <ul>, <blockquote>).
    - **Intro:** Hook the reader immediately.
    - **Body:** Deep dive with context, history, or analysis. Use short paragraphs.
    - **Conclusion:** Summarize and offer a forward-looking thought.
4. **TONE:** Professional, objective, respectful, and culturally rich.
"""

ARTICLE_SPECIFIC_PROMPTS = {
    "mutane": """
    **SPECIFIC INSTRUCTIONS FOR BIOGRAPHY (Mutane):**
    - Focus on their life, achievements, and impact on Hausa history/culture.
    - **Metadata Required:**
        - `role`: Their primary title or role (e.g., "Sardauna of Sokoto").
        - `born`: Year of birth (e.g., "1910").
        - `died`: Year of death or "Present" (e.g., "1966").
        - `origin`: Place of origin (e.g., "Rabah, Sokoto").
        - `quote`: A famous quote by them (in Hausa).
        - `timeline`: An array of 3-5 key life events with year and description.
        - `gender`: 'male' or 'female'.
    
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
    """,
    "wurare": """
    **SPECIFIC INSTRUCTIONS FOR PLACES (Wurare):**
    - Describe the location, history, and significance.
    - **Metadata Required:**
        - `location`: State or Region (e.g., "Kano State").
        - `established`: Year or era established (e.g., "c. 1095").
        - `significance`: Why is it important? (Short phrase).
        - `facts`: An array of 3 key facts (label and value).
    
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
    """,
    "tarihi": """
    **SPECIFIC INSTRUCTIONS FOR HISTORY (Tarihi):**
    - Focus on the event, era, or historical figure.
    - **Metadata Required:**
        - `period`: The time period (e.g., "19th Century", "Pre-Colonial").
        - `date`: Specific date or year if applicable.
        - `location`: Where it happened.
        - `key_figures`: Array of names of important people involved.
        - `outcome`: The result or historical impact.
    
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
    """,
    "al'ada": """
    **SPECIFIC INSTRUCTIONS FOR CULTURE (Al'ada):**
    - Explain the tradition, custom, or cultural element.
    - **Metadata Required:**
        - `practice_type`: e.g., "Festival", "Clothing", "Food", "Ceremony".
        - `significance`: Cultural meaning or importance.
        - `region`: Where it is most practiced (e.g., "Zaria", "All Hausaland").
        - `season`: When it occurs (if applicable).
    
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
    """,
    "labarai": """
    **SPECIFIC INSTRUCTIONS FOR NEWS (Labarai):**
    - **Structure**: Inverted Pyramid (Most important info first).
    - **Metadata Required:**
        - `event_date`: Date of the event (YYYY-MM-DD).
        - `location`: Where it happened.
        - `source`: Original source (e.g., "BBC Hausa").
        - `key_figures`: Array of names of people involved.
        - `impact`: Brief statement of significance.

    **Output Format (JSON):**
    {
        "title": "News Headline",
        "slug": "url-friendly-slug",
        "summary": "Lead paragraph summary",
        "content": "HTML content...",
        "category": "Labarai",
        "type": "news",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "event_date": "...",
            "location": "...",
            "source": "...",
            "key_figures": ["Name 1", "Name 2"],
            "impact": "..."
        }
    }
    """,
    "kamus": """
    **SPECIFIC INSTRUCTIONS FOR REFERENCE (Kamus):**
    - Define a term, concept, or object.
    - **Metadata Required:**
        - `term`: The word/concept being defined.
        - `pronunciation`: How to pronounce it (optional).
        - `etymology`: Origin of the word.
        - `related_terms`: Array of similar words.
        - `usage_examples`: Array of sentences using the term.

    **Output Format (JSON):**
    {
        "title": "Term Name",
        "slug": "url-friendly-slug",
        "summary": "Brief definition",
        "content": "HTML content...",
        "category": "Kamus",
        "type": "reference",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "term": "...",
            "pronunciation": "...",
            "etymology": "...",
            "related_terms": ["Term 1", "Term 2"],
            "usage_examples": ["Sentence 1", "Sentence 2"]
        }
    }
    """,
    "yadda_ake": """
    **SPECIFIC INSTRUCTIONS FOR HOW-TO (Yadda Ake):**
    - Step-by-step guide.
    - **Metadata Required:**
        - `difficulty_level`: "easy", "medium", or "hard".
        - `time_required`: e.g., "30 minutes".
        - `materials`: Array of needed items.
        - `steps`: Array of objects {title, description}.
        - `tips`: Array of helpful tips.

    **Output Format (JSON):**
    {
        "title": "How to ...",
        "slug": "url-friendly-slug",
        "summary": "Goal of the guide",
        "content": "HTML content...",
        "category": "Yadda Ake",
        "type": "howto",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "difficulty_level": "...",
            "time_required": "...",
            "materials": ["Item 1", "Item 2"],
            "steps": [{"title": "Step 1", "description": "..."}],
            "tips": ["Tip 1", "Tip 2"]
        }
    }
    """,
    "bincike": """
    **SPECIFIC INSTRUCTIONS FOR ANALYSIS (Bincike):**
    - Deep dive/research into a topic.
    - **Metadata Required:**
        - `topic`: Main subject.
        - `methodology`: How research was done.
        - `key_findings`: Array of main points.
        - `data_sources`: Array of sources.
        - `conclusion`: Summary conclusion.

    **Output Format (JSON):**
    {
        "title": "Analysis Title",
        "slug": "url-friendly-slug",
        "summary": "Abstract/Summary",
        "content": "HTML content...",
        "category": "Bincike",
        "type": "analysis",
        "tags": ["tag1", "tag2"],
        "metadata": {
            "topic": "...",
            "methodology": "...",
            "key_findings": ["Finding 1", "Finding 2"],
            "data_sources": ["Source 1", "Source 2"],
            "conclusion": "..."
        }
    }
    """
}

ARTICLE_DEFAULT_PROMPT = """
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
"""

# Moderation Prompts
MODERATION_PROMPT = """
You are a Content Moderator for a Hausa news platform. Review the following article content.

Check for:
1. Hate speech or incitement to violence.
2. Explicit or inappropriate content.
3. Political bias or fake news.
4. Language accuracy (Is it standard Hausa?).

Content:
{content_snippet}... (truncated for check)

Return a JSON object:
{{
    "safe": true/false,
    "reason": "Explanation if unsafe, otherwise 'OK'"
}}
"""

# Deduplication Prompt
DEDUPLICATION_PROMPT = """
You are an Editor checking for redundant content.
I will provide a NEW TOPIC and a list of RECENTLY PUBLISHED ARTICLES.

NEW TOPIC: "{new_topic}"

RECENT ARTICLES:
{recent_articles_list}

Task:
Determine if the NEW TOPIC is effectively a duplicate of any of the RECENT ARTICLES.
- "Duplicate" means it covers the exact same event or story.
- "Similar" but distinct (e.g., an update on a developing story) is OK, but if it's too close, mark as duplicate.

Return a JSON object:
{{
    "is_duplicate": true/false,
    "reason": "Short explanation",
    "conflicting_article": "Title of the existing article (or null)"
}}
"""

# Digest Generation Prompt
DIGEST_PROMPT = """
Act as a Newsletter Editor for 'Masanawa'.
I will provide you with the Top 5 Articles of the week.

ARTICLES:
{articles_list}

Task:
Write a "Weekly Digest" article in standard Hausa.
- **Title:** "Masanawa Weekly Digest: Top Stories of the Week"
- **Introduction:** Welcome readers and mention it's a summary of the week's best content.
- **Body:** For each article, write a 2-3 sentence engaging summary. Use bullet points or short paragraphs. Link the stories together if possible.
- **Conclusion:** Encourage readers to visit the site for more.

Return a JSON object:
{{
    "title": "Masanawa Weekly Digest: ...",
    "slug": "weekly-digest-{date_str}",
    "summary": "A summary of this week's top stories on Masanawa.",
    "content": "HTML content...",
    "category": "Labarai",
    "tags": ["Newsletter", "Digest", "Weekly"]
}}
"""

# Image Style Prompts
IMAGE_STYLE_PROMPTS = {
    "labarai": "Photojournalistic style, high resolution, neutral lighting, realistic, 4k, news photography, captured in Northern Nigeria.",
    "news": "Photojournalistic style, high resolution, neutral lighting, realistic, 4k, news photography, captured in Northern Nigeria.",
    "tarihi": "Vintage archival style, sepia tones or muted colors, historical illustration, detailed, respectful representation, 19th century aesthetic.",
    "history": "Vintage archival style, sepia tones or muted colors, historical illustration, detailed, respectful representation, 19th century aesthetic.",
    "al'ada": "Vibrant colors, rich textures, cultural documentary style, cinematic lighting, celebrating tradition, intricate patterns, warm tones.",
    "culture": "Vibrant colors, rich textures, cultural documentary style, cinematic lighting, celebrating tradition, intricate patterns, warm tones.",
    "mutane": "Dignified portrait, soft lighting, focus on character, realistic, high quality, depth of field, respectful.",
    "people": "Dignified portrait, soft lighting, focus on character, realistic, high quality, depth of field, respectful.",
    "wurare": "Wide angle landscape, architectural photography, golden hour lighting, high detail, 4k, majestic.",
    "places": "Wide angle landscape, architectural photography, golden hour lighting, high detail, 4k, majestic.",
    "default": "High quality, realistic, 4k, highly detailed, cultural context of Northern Nigeria."
}


