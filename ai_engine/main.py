import time
import logging
import json
import random
import urllib.parse
from functools import wraps
from supabase import create_client, Client
import google.generativeai as genai
from google.api_core import exceptions
from serpapi import GoogleSearch

# Import Configuration and Prompts
import config
import prompts
from social_publisher import SocialPublisher

# Setup Logging
logging.basicConfig(level=getattr(logging, config.LOG_LEVEL), format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Initialize Clients
supabase: Client = create_client(config.SUPABASE_URL, config.SUPABASE_KEY)
genai.configure(api_key=config.GEMINI_API_KEY)

class ConsecutiveErrorTracker:
    """Tracks consecutive errors and triggers alerts if threshold is exceeded."""
    def __init__(self, threshold=5):
        self.threshold = threshold
        self.count = 0

    def record_success(self):
        if self.count > 0:
            logger.info(f"Recovered from {self.count} consecutive errors.")
        self.count = 0

    def record_error(self, error_msg):
        self.count += 1
        logger.warning(f"Consecutive error count: {self.count}/{self.threshold}. Error: {error_msg}")
        if self.count >= self.threshold:
            self.trigger_alert(error_msg)

    def trigger_alert(self, error_msg):
        logger.critical(f"CRITICAL: Max consecutive failures ({self.threshold}) reached! Last error: {error_msg}")
        # Placeholder for Webhook/Email alert
        if config.WEBHOOK_URL:
            logger.info(f"Sending alert to {config.WEBHOOK_URL} (Not implemented yet)")
        
        # Optional: Back off for a longer period
        logger.info("Sleeping for 1 hour due to critical failure state...")
        time.sleep(3600)
        self.count = 0 # Reset after long sleep to try again

def retry_with_backoff(retries=3, backoff_in_seconds=1):
    """Decorator to retry functions with exponential backoff."""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            x = 0
            while True:
                try:
                    return func(*args, **kwargs)
                except (exceptions.ResourceExhausted, exceptions.ServiceUnavailable, exceptions.GoogleAPICallError) as e:
                    if x == retries:
                        logger.error(f"Max retries reached for {func.__name__}. Error: {e}")
                        raise
                    sleep = (backoff_in_seconds * 2 ** x) + random.uniform(0, 1)
                    logger.warning(f"Error in {func.__name__}: {e}. Retrying in {sleep:.2f}s...")
                    time.sleep(sleep)
                    x += 1
                except Exception as e:
                    logger.error(f"Unexpected error in {func.__name__}: {e}")
                    raise
        return wrapper
    return decorator

def get_or_create_category_id(category_name):
    """Retrieves the UUID for a category, creating it if it doesn't exist."""
    try:
        # 1. Try to find existing
        response = supabase.table('categories').select('id').eq('name', category_name).execute()
        if response.data and len(response.data) > 0:
            return response.data[0]['id']
        
        # 2. Create if not found
        slug = category_name.lower().replace(' ', '-')
        payload = {
            "name": category_name,
            "slug": slug,
            "description": f"Content related to {category_name}"
        }
        response = supabase.table('categories').insert(payload).execute()
        if response.data and len(response.data) > 0:
            return response.data[0]['id']
            
        return None
    except Exception as e:
        logger.error(f"Error resolving category ID for '{category_name}': {e}")
        return None

def check_kill_switch():
    """
    Checks if the agent should be running.
    Looks for a 'system_settings' table with key 'agent_status'.
    Defaults to True (Running) if table/key missing to avoid blocking on setup.
    """
    try:
        response = supabase.table('system_settings').select('value').eq('key', 'agent_status').execute()
        if response.data and len(response.data) > 0:
            status = response.data[0]['value']
            if status.upper() == 'PAUSED':
                return False
            if status.upper() == 'STOPPED':
                return False
        return True
    except Exception:
        # Table might not exist yet, default to running
        return True

def search_google(query, restrict_sources=False):
    """Searches Google via SerpApi and returns a summary string of top results."""
    if not config.SERPAPI_KEY:
        logger.warning("SerpApi Key missing. Skipping web search.")
        return ""
    
    try:
        final_query = query
        if restrict_sources and hasattr(config, 'TRUSTED_NEWS_SITES'):
            sites = " OR ".join([f"site:{site}" for site in config.TRUSTED_NEWS_SITES])
            final_query = f"{query} ({sites})"

        params = {
            "q": final_query,
            "api_key": config.SERPAPI_KEY,
            "num": 5,
            "hl": "en",
            "gl": "ng" # Nigeria
        }
        search = GoogleSearch(params)
        results = search.get_dict()
        
        organic_results = results.get("organic_results", [])
        summary = ""
        for result in organic_results:
            title = result.get("title", "")
            snippet = result.get("snippet", "")
            date = result.get("date", "")
            summary += f"- {title} ({date}): {snippet}\n"
            
        return summary
    except Exception as e:
        logger.error(f"Search failed: {e}")
        return ""

@retry_with_backoff(retries=3, backoff_in_seconds=2)
def generate_article_idea():
    """Generates a topic idea using Gemini with strategic reasoning and strict category adherence."""
    model = genai.GenerativeModel(config.GEMINI_MODEL_NAME)
    
    # 1. Decide on Content Type (News vs Evergreen)
    # 60% News (Search), 40% Evergreen (No Search)
    is_news_cycle = random.random() < 0.6
    
    trending_news = ""
    if is_news_cycle:
        logger.info("Cycle Type: NEWS (Searching trusted sites)")
        trending_news = search_google("trending news Northern Nigeria", restrict_sources=True)
        if not trending_news:
             trending_news = "No live news available. Focus on recent happenings."
    else:
        logger.info("Cycle Type: EVERGREEN (Skipping search)")
        trending_news = "Focus strictly on History (Tarihi), Culture (Al'ada), or Biographies (Mutane). Do NOT write about current news."
        
    prompt = prompts.TOPIC_GENERATION_PROMPT.format(trending_news=trending_news)
    
    response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
    return json.loads(response.text)

@retry_with_backoff(retries=3, backoff_in_seconds=2)
def write_article(topic, category_name="General"):
    """Writes a full article based on the topic with strict SEO and formatting guidelines."""
    model = genai.GenerativeModel(config.GEMINI_MODEL_NAME)
    
    # 2. Fetch Context for Topic (Conditional)
    search_context = ""
    if category_name.lower() in ['labarai', 'news', 'current events']:
        logger.info(f"Category '{category_name}' requires search context.")
        search_context = search_google(f"{topic} facts details", restrict_sources=True)
    else:
        logger.info(f"Category '{category_name}' does NOT require search. Relying on AI knowledge.")
        search_context = "Use your internal knowledge base for this historical/cultural topic."

    if not search_context:
        search_context = "No specific online details found. Rely on general knowledge."

    base_prompt = prompts.ARTICLE_BASE_PROMPT.format(
        topic=topic, 
        category_name=category_name,
        search_context=search_context
    )

    # Type-Specific Instructions
    cat_lower = category_name.lower()
    specific_prompt = prompts.ARTICLE_DEFAULT_PROMPT
    
    if cat_lower in ['mutane', 'people', 'biography']:
        specific_prompt = prompts.ARTICLE_SPECIFIC_PROMPTS['mutane']
    elif cat_lower in ['wurare', 'places', 'landmarks']:
        specific_prompt = prompts.ARTICLE_SPECIFIC_PROMPTS['wurare']
    elif cat_lower in ['tarihi', 'history']:
        specific_prompt = prompts.ARTICLE_SPECIFIC_PROMPTS['tarihi']
    elif cat_lower in ["al'ada", "culture", "tradition"]:
        specific_prompt = prompts.ARTICLE_SPECIFIC_PROMPTS["al'ada"]

    final_prompt = base_prompt + specific_prompt
    response = model.generate_content(final_prompt, generation_config={"response_mime_type": "application/json"})
    return response.text

@retry_with_backoff(retries=3, backoff_in_seconds=2)
def moderate_content(article_json):
    """
    Uses AI to review the generated content for safety, quality, and language.
    Returns (is_safe: bool, reason: str).
    FAIL-SECURE: Returns False (Unsafe) if any error occurs.
    """
    model = genai.GenerativeModel(config.GEMINI_MODEL_NAME)
    
    try:
        data = json.loads(article_json)
        content_to_check = f"Title: {data.get('title')}\nSummary: {data.get('summary')}\nContent: {data.get('content')}"
        
        prompt = prompts.MODERATION_PROMPT.format(content_snippet=content_to_check[:2000])
        
        response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
        result = json.loads(response.text)
        return result.get("safe", False), result.get("reason", "Unknown error")
        
    except Exception as e:
        logger.error(f"Moderation failed: {e}")
        # FAIL-SECURE: Assume unsafe if moderation fails.
        return False, f"Moderation failed due to error: {e}"

def validate_metadata(article_data):
    """
    Validates that the metadata structure matches the category requirements.
    Returns True if valid, False otherwise.
    """
    # 1. Check Standard Fields
    required_std = ['title', 'summary', 'content']
    for field in required_std:
        if field not in article_data or not article_data[field]:
            logger.error(f"Validation Failed: Missing standard field '{field}'.")
            return False

    # 2. Check Category-Specific Metadata
    category = article_data.get("category", "").lower()
    metadata = article_data.get("metadata", {})
    is_valid = True
    
    if category in ['mutane', 'people']:
        required = ['role', 'born', 'origin']
        for field in required:
            if field not in metadata:
                logger.error(f"Validation Failed: Missing metadata field '{field}' for Mutane article.")
                is_valid = False
                
    elif category in ['wurare', 'places']:
        required = ['location', 'established']
        for field in required:
            if field not in metadata:
                logger.error(f"Validation Failed: Missing metadata field '{field}' for Wurare article.")
                is_valid = False

    return is_valid

def generate_image_url(prompt, category="default"):
    """
    Generates an AI image URL with category-specific styling.
    Priority:
    1. OpenAI DALL-E 3 (if OPENAI_API_KEY is set)
    2. Pollinations.ai (Fallback)
    """
    # Append Style
    style = prompts.IMAGE_STYLE_PROMPTS.get(category.lower(), prompts.IMAGE_STYLE_PROMPTS["default"])
    final_prompt = f"{prompt}. {style}"
    
    # 1. Try OpenAI DALL-E 3
    if hasattr(config, 'OPENAI_API_KEY') and config.OPENAI_API_KEY:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=config.OPENAI_API_KEY)
            
            response = client.images.generate(
                model="dall-e-3",
                prompt=final_prompt[:1000], # Limit prompt length
                size="1024x1024",
                quality="standard",
                n=1,
            )
            return response.data[0].url
        except Exception as e:
            logger.error(f"OpenAI DALL-E 3 generation failed: {e}. Falling back to Pollinations.")

    # 2. Fallback to Pollinations.ai
    encoded_prompt = urllib.parse.quote(final_prompt)
    seed = random.randint(0, 10000)
    return f"https://image.pollinations.ai/prompt/{encoded_prompt}?seed={seed}&width=1024&height=600&nologo=true"

def check_db_connection():
    """
    Verifies connectivity to Supabase.
    Returns True if successful, False otherwise.
    """
    try:
        # Lightweight query to check connection
        supabase.table('categories').select('id').limit(1).execute()
        return True
    except Exception as e:
        logger.error(f"Database connection check failed: {e}")
        return False

def fetch_recent_articles(limit=20):
    """Fetches the titles and summaries of the most recent articles."""
    try:
        response = supabase.table('content_items') \
            .select('title, summary') \
            .order('created_at', desc=True) \
            .limit(limit) \
            .execute()
        return response.data if response.data else []
    except Exception as e:
        logger.error(f"Failed to fetch recent articles: {e}")
        return []

@retry_with_backoff(retries=3, backoff_in_seconds=2)
def check_is_duplicate(new_topic, recent_articles):
    """Uses AI to check if the new topic is a duplicate of recent articles."""
    if not recent_articles:
        return False, "No recent articles to compare."

    recent_list_str = "\n".join([f"- {a['title']}: {a['summary'][:100]}..." for a in recent_articles])
    
    prompt = prompts.DEDUPLICATION_PROMPT.format(
        new_topic=new_topic,
        recent_articles_list=recent_list_str
    )
    
    model = genai.GenerativeModel(config.GEMINI_MODEL_NAME)
    response = model.generate_content(prompt, generation_config={"response_mime_type": "application/json"})
    result = json.loads(response.text)
    
    return result.get("is_duplicate", False), result.get("reason", "No reason provided")

def main():
    logger.info("Starting Masanawa AI Agent (Scheduled Mode)...")
    error_tracker = ConsecutiveErrorTracker(threshold=config.MAX_CONSECUTIVE_FAILURES)
    publisher = SocialPublisher()
    
    while True:
        try:
            # 0. Check Kill Switch
            if not check_kill_switch():
                logger.info("Agent is PAUSED/STOPPED by system settings. Sleeping for 60s...")
                time.sleep(60)
                continue

            # 0.1 Check DB Connection BEFORE generating content
            if not check_db_connection():
                logger.error("Database unreachable. Sleeping for 60s before retrying...")
                error_tracker.record_error("Database Unreachable")
                time.sleep(60)
                continue

            logger.info("--- Starting New Content Cycle ---")
            
            # 1. Ideation
            idea_data = generate_article_idea()
            topic = idea_data.get("topic")
            category = idea_data.get("category", "Labarai")
            
            logger.info(f"Generated Topic: {topic} | Category: {category}")

            # 1.5 Deduplication Check
            logger.info("Checking for duplicates...")
            recent_articles = fetch_recent_articles()
            is_duplicate, reason = check_is_duplicate(topic, recent_articles)
            
            if is_duplicate:
                logger.warning(f"Duplicate detected: {reason}. Skipping this cycle.")
                time.sleep(10)
                continue
            
            # 2. Writing
            logger.info("Writing article...")
            article_json_str = write_article(topic, category) 
            
            # 3. Moderation & Parsing
            is_safe, reason = moderate_content(article_json_str)
            
            if not is_safe:
                logger.warning(f"Article rejected by moderator: {reason}")
                logger.info("Skipping this cycle.")
                time.sleep(60)
                continue
                
            # Parse JSON
            try:
                article_data = json.loads(article_json_str)
            except json.JSONDecodeError:
                logger.error("Failed to parse AI response as JSON.")
                error_tracker.record_error("JSON Parse Error")
                time.sleep(60) 
                continue

            # Validate Metadata
            if not validate_metadata(article_data):
                logger.warning("Article rejected due to invalid metadata.")
                time.sleep(60)
                continue

            # 4. Image Generation (Conditional)
            image_url = None
            category_name = article_data.get("category", "General")
            
            # Skip image generation for People/Mutane as requested
            if category_name.lower() not in ['mutane', 'people', 'biography']:
                logger.info(f"Generating AI Image for category: {category_name}...")
                image_prompt = f"{topic}. {article_data.get('summary')}"
                image_url = generate_image_url(image_prompt, category=category_name)
                logger.info(f"Image URL generated: {image_url}")
            else:
                logger.info("Skipping image generation for People/History category (Manual sourcing required).")

            # 5. Resolve Category ID
            category_id = get_or_create_category_id(category_name)
            if not category_id:
                logger.warning(f"Could not resolve category ID for '{category_name}'. Using default or skipping.")
            
            # 6. Publishing (Insert to Supabase)
            logger.info(f"Inserting article: {article_data.get('title')}")
            
            # Prepare payload matching Supabase schema
            payload = {
                "title": article_data.get("title"),
                "slug": article_data.get("slug"),
                "type": article_data.get("type", "news").lower(),
                "summary": article_data.get("summary"),
                "content": article_data.get("content"),
                "status": "published", # Auto-publish for demo
                "category_id": category_id, # Use ID, not name
                "tags": ["AI Generated", "News"],
                "image_url": image_url,
                "views": 0,
                "confidence_score": 0.95,
                "metadata": article_data.get("metadata", {}),
                "created_at": time.strftime('%Y-%m-%dT%H:%M:%SZ'),
                "updated_at": time.strftime('%Y-%m-%dT%H:%M:%SZ'),
                "published_at": time.strftime('%Y-%m-%dT%H:%M:%SZ')
            }

            # Check if slug exists (Basic check)
            existing = supabase.table('content_items').select('id').eq('slug', payload['slug']).execute()
            if existing.data:
                logger.warning(f"Slug '{payload['slug']}' already exists. Appending timestamp.")
                payload['slug'] = f"{payload['slug']}-{int(time.time())}"

            # Insert
            data = supabase.table('content_items').insert(payload).execute()
            
            if data.data:
                logger.info(f"Successfully inserted article ID: {data.data[0]['id']}")
                error_tracker.record_success() # Success!
                
                # 7. Social Media Auto-Post
                logger.info("Publishing to Social Media...")
                article_data['category'] = category_name 
                publisher.publish_update(article_data)
                
            else:
                logger.error("Insert failed (no data returned).")
                error_tracker.record_error("Supabase Insert Failed")
            
            logger.info("Cycle Complete. Sleeping for 15 minutes...")
            time.sleep(900)
            
        except Exception as e:
            logger.error(f"An error occurred: {e}")
            error_tracker.record_error(str(e))
            logger.info("Retrying in 60 seconds...")
            time.sleep(60)

if __name__ == "__main__":
    main()
