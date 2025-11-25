import unittest
from unittest.mock import MagicMock
import sys
import os

# Add parent directory to path to import main
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import validate_metadata, moderate_content

class TestAIEngine(unittest.TestCase):

    def test_validate_metadata_valid(self):
        """Test that valid metadata returns True."""
        valid_article = {
            "title": "Valid Title",
            "summary": "Valid Summary",
            "content": "Valid Content",
            "category": "News",
            "tags": ["tag1", "tag2"]
        }
        self.assertTrue(validate_metadata(valid_article))

    def test_validate_metadata_missing_field(self):
        """Test that missing required fields return False."""
        invalid_article = {
            "title": "No Summary",
            # summary missing
            "content": "Content",
            "category": "News"
        }
        self.assertFalse(validate_metadata(invalid_article))

    @unittest.mock.patch('main.genai.GenerativeModel')
    def test_moderate_content_safe(self, mock_model_class):
        """Test that safe content passes moderation."""
        # Mock the API response
        mock_model = mock_model_class.return_value
        mock_response = MagicMock()
        mock_response.text = '{"safe": true, "reason": "Content is safe"}'
        mock_model.generate_content.return_value = mock_response

        # Input must be a JSON string as expected by moderate_content
        safe_article_json = '{"title": "Safe Title", "summary": "Safe Summary", "content": "Safe Content"}'
        
        is_safe, reason = moderate_content(safe_article_json)
        self.assertTrue(is_safe)
        self.assertEqual(reason, "Content is safe")

    @unittest.mock.patch('main.genai.GenerativeModel')
    def test_moderate_content_unsafe(self, mock_model_class):
        """Test that unsafe content fails moderation."""
        # Mock the API response
        mock_model = mock_model_class.return_value
        mock_response = MagicMock()
        mock_response.text = '{"safe": false, "reason": "Contains hate speech"}'
        mock_model.generate_content.return_value = mock_response

        unsafe_article_json = '{"title": "Unsafe Title", "summary": "Unsafe Summary", "content": "Unsafe Content"}'
        
        is_safe, reason = moderate_content(unsafe_article_json)
        self.assertFalse(is_safe)
        self.assertEqual(reason, "Contains hate speech")

if __name__ == '__main__':
    unittest.main()
