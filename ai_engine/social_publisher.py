import logging
import tweepy
import requests
import config

logger = logging.getLogger(__name__)

class SocialPublisher:
    def __init__(self):
        self.twitter_client = self._setup_twitter()
        self.facebook_creds = self._setup_facebook()

    def _setup_twitter(self):
        """Initializes Twitter Client v2."""
        if not all([config.TWITTER_API_KEY, config.TWITTER_API_SECRET, 
                    config.TWITTER_ACCESS_TOKEN, config.TWITTER_ACCESS_SECRET]):
            logger.warning("Twitter credentials missing. Twitter posting disabled.")
            return None
        
        try:
            client = tweepy.Client(
                consumer_key=config.TWITTER_API_KEY,
                consumer_secret=config.TWITTER_API_SECRET,
                access_token=config.TWITTER_ACCESS_TOKEN,
                access_token_secret=config.TWITTER_ACCESS_SECRET
            )
            return client
        except Exception as e:
            logger.error(f"Failed to initialize Twitter client: {e}")
            return None

    def _setup_facebook(self):
        """Checks for Facebook credentials."""
        if not all([config.FACEBOOK_PAGE_ACCESS_TOKEN, config.FACEBOOK_PAGE_ID]):
            logger.warning("Facebook credentials missing. Facebook posting disabled.")
            return None
        return {
            "token": config.FACEBOOK_PAGE_ACCESS_TOKEN,
            "page_id": config.FACEBOOK_PAGE_ID
        }

    def post_to_twitter(self, text):
        """Posts a tweet."""
        if not self.twitter_client:
            return
        
        try:
            # Truncate to 280 characters if necessary (leaving room for link if added externally, 
            # but here we assume text includes link)
            if len(text) > 280:
                text = text[:277] + "..."
            
            response = self.twitter_client.create_tweet(text=text)
            logger.info(f"Posted to Twitter: {response.data['id']}")
        except Exception as e:
            logger.error(f"Failed to post to Twitter: {e}")

    def post_to_facebook(self, text, link=None):
        """Posts to Facebook Page."""
        if not self.facebook_creds:
            return

        try:
            url = f"https://graph.facebook.com/{self.facebook_creds['page_id']}/feed"
            payload = {
                "message": text,
                "access_token": self.facebook_creds['token']
            }
            if link:
                payload["link"] = link
            
            response = requests.post(url, data=payload)
            if response.status_code == 200:
                logger.info(f"Posted to Facebook: {response.json().get('id')}")
            else:
                logger.error(f"Failed to post to Facebook: {response.text}")
        except Exception as e:
            logger.error(f"Failed to post to Facebook: {e}")

    def publish_update(self, article_data):
        """Orchestrates posting to all enabled platforms."""
        title = article_data.get("title")
        slug = article_data.get("slug")
        category = article_data.get("category", "News")
        
        # Construct public URL (assuming localhost for dev, but should be prod URL)
        # TODO: Replace with actual production domain
        public_url = f"https://masanawa.com/{category.lower()}/{slug}" 
        
        # Social Text
        social_text = f"📰 {title}\n\nRead more: {public_url}\n\n#Masanawa #{category} #HausaNews"

        self.post_to_twitter(social_text)
        self.post_to_facebook(social_text, link=public_url)
