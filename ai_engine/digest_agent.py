import time
import logging
import json
import datetime
from supabase import create_client, Client
import google.generativeai as genai

import config
import prompts

# Setup Logging
logging.basicConfig(level=getattr(logging, config.LOG_LEVEL), format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Initialize Clients
supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)
genai.configure(api_key=config.GEMINI_API_KEY)

def fetch_top_articles(days=7, limit=5):
    """Fetches top articles by views from the last N days."""
    try:
        cutoff_date = (datetime.datetime.now() - datetime.timedelta(days=days)).isoformat()
        
        response = supabase.table('content_items') \
            .select('title, summary, views, category_id') \
            .gte('created_at', cutoff_date) \
            .order('views', desc=True) \
            .limit(limit) \
            .execute()
            
        return response.data if response.data else []
    except Exception as e:
        logger.error(f"Failed to fetch top articles: {e}")
        return []

def generate_digest(articles):
    """Generates a weekly digest article using Gemini."""
    if not articles:
        logger.warning("No articles found to summarize.")
        return None

    articles_list_str = "\n".join([f"- {a['title']}: {a['summary']}" for a in articles])
    date_str = datetime.datetime.now().strftime("%Y-%m-%d")
    
    prompt = prompts.DIGEST_PROMPT.format(
        articles_list=articles_list_str,
        date_str=date_str
    )
    
    model = genai.GenerativeModel(config.GEMINI_MODEL_NAME)
    try:
        response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
        return json.loads(response.text)
    except Exception as e:
        logger.error(f"Failed to generate digest: {e}")
        return None

def get_category_id(name):
    try:
        response = supabase.table('categories').select('id').eq('name', name).execute()
        if response.data:
            return response.data[0]['id']
        return None
    except Exception:
        return None

def publish_digest(digest_data):
    """Inserts the digest into Supabase."""
    if not digest_data:
        return

    try:
        # Resolve Category ID (Default to 'Labarai' if not found)
        category_id = get_category_id("Labarai")
        if not category_id:
            logger.error("Could not find 'Labarai' category ID.")
            return

        payload = {
            "title": digest_data.get("title"),
            "slug": digest_data.get("slug"),
            "type": "newsletter",
            "summary": digest_data.get("summary"),
            "content": digest_data.get("content"),
            "status": "published",
            "category_id": category_id,
            "tags": digest_data.get("tags", ["Newsletter"]),
            "image_url": "https://placehold.co/1024x600/1a1a1a/ffffff?text=Masanawa+Weekly+Digest", # Placeholder or Gen AI
            "views": 0,
            "confidence_score": 1.0,
            "metadata": {"type": "digest", "period": "weekly"},
            "created_at": datetime.datetime.now().isoformat(),
            "updated_at": datetime.datetime.now().isoformat(),
            "published_at": datetime.datetime.now().isoformat()
        }

        # Check for duplicate slug
        existing = supabase.table('content_items').select('id').eq('slug', payload['slug']).execute()
        if existing.data:
            logger.warning(f"Digest for this week already exists ({payload['slug']}). Skipping.")
            return

        data = supabase.table('content_items').insert(payload).execute()
        if data.data:
            logger.info(f"Successfully published Weekly Digest: {data.data[0]['id']}")
        else:
            logger.error("Failed to insert digest.")

    except Exception as e:
        logger.error(f"Error publishing digest: {e}")

def main():
    logger.info("Starting Weekly Digest Agent...")
    
    # 1. Fetch Articles
    logger.info("Fetching top articles...")
    articles = fetch_top_articles()
    if not articles:
        logger.info("No recent articles found. Exiting.")
        return

    logger.info(f"Found {len(articles)} articles.")

    # 2. Generate Digest
    logger.info("Generating digest content...")
    digest_data = generate_digest(articles)
    
    # 3. Publish
    if digest_data:
        logger.info("Publishing digest...")
        publish_digest(digest_data)
    else:
        logger.error("Failed to generate digest content.")

if __name__ == "__main__":
    main()
