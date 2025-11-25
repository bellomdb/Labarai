import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Supabase Configuration
SUPABASE_URL = os.getenv("PUBLIC_SUPABASE_URL")
# Prefer Service Role Key for backend operations to bypass RLS
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("PUBLIC_SUPABASE_ANON_KEY")

# Gemini Configuration
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Supabase Configuration
SUPABASE_URL = os.getenv("PUBLIC_SUPABASE_URL")
# Prefer Service Role Key for backend operations to bypass RLS
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("PUBLIC_SUPABASE_ANON_KEY")

# Gemini Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL_NAME = os.getenv("GEMINI_MODEL_NAME", "gemini-2.0-flash-exp")

# Logging Configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")

# Error Handling Configuration
MAX_CONSECUTIVE_FAILURES = int(os.getenv("MAX_CONSECUTIVE_FAILURES", 5))
WEBHOOK_URL = os.getenv("WEBHOOK_URL") # Optional: For critical alerts

# Search
TRUSTED_NEWS_SITES = [
    # Hausa International
    "bbc.com/hausa",
    "dw.com/ha",
    "trt.net.tr/hausa",
    "voahausa.com",
    "rfi.fr/ha",
    
    # Hausa Local/Niche
    "legit.ng/hausa",
    "dclhausa.com",
    "aminiya.ng",
    
    # Nigerian English (Trusted)
    "dailytrust.com",
    "premiumtimesng.com",
    "punchng.com",
    "vanguardngr.com",
    "thecable.ng",
    "guardian.ng",
    "channelstv.com",
    "saharareporters.com"
]
SERPAPI_KEY = os.getenv("SERPAPI_KEY")

# Social Media
TWITTER_API_KEY = os.getenv("TWITTER_API_KEY")
TWITTER_API_SECRET = os.getenv("TWITTER_API_SECRET")
TWITTER_ACCESS_TOKEN = os.getenv("TWITTER_ACCESS_TOKEN")
TWITTER_ACCESS_SECRET = os.getenv("TWITTER_ACCESS_SECRET")

FACEBOOK_PAGE_ACCESS_TOKEN = os.getenv("FACEBOOK_PAGE_ACCESS_TOKEN")
FACEBOOK_PAGE_ID = os.getenv("FACEBOOK_PAGE_ID")
