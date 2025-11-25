# Social Media Setup Guide

To enable the **Social Media Auto-Post** feature, you need to obtain API keys for Twitter (X) and Facebook. Add these keys to your `.env` file.

## 1. Twitter (X) Configuration

You need a **Twitter Developer Account** (Essential Access is sufficient for testing, but Elevated is better for production).

### Steps:
1.  Go to the [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard).
2.  **Create a Project & App**.
3.  Navigate to **User authentication settings**:
    - **App permissions:** Select **Read and Write**.
    - **Type of App:** Select **Web App, Automated App or Bot**.
    - **Callback URI / Website:** You can use `http://localhost` for now.
4.  Navigate to **Keys and tokens**:
    - **Consumer Keys:** Regenerate and copy `API Key` and `API Key Secret`.
    - **Authentication Tokens:** Generate `Access Token` and `Access Token Secret`.

### .env Variables:
```env
TWITTER_API_KEY=your_api_key
TWITTER_API_SECRET=your_api_key_secret
TWITTER_ACCESS_TOKEN=your_access_token
TWITTER_ACCESS_SECRET=your_access_token_secret
```

---

## 2. Facebook Configuration

You need a **Meta Developer Account** and a **Facebook Page**.

### Steps:
1.  Go to [Meta for Developers](https://developers.facebook.com/).
2.  **Create an App** (Select "Business" type).
3.  **Graph API Explorer:**
    - Go to Tools > [Graph API Explorer](https://developers.facebook.com/tools/explorer/).
    - Select your App.
    - **Permissions:** You MUST add the following permissions:
        - `pages_manage_posts` (Required to create posts)
        - `pages_read_engagement` (Required to read content/comments)
        - `pages_show_list` (Required to list your pages to get the ID)
    - Click **Generate Access Token**.
4.  **Get Page Access Token:**
    - In the Graph API Explorer, switch "User or Page" to your **Facebook Page**.
    - The Access Token field will update. This is your `FACEBOOK_PAGE_ACCESS_TOKEN`.
    - *Note: This token is short-lived (1 hour). For a permanent token, you need to exchange it for a Long-Lived Token via the API or App Settings.*
5.  **Get Page ID:**
    - Go to your Facebook Page > About > Page Transparency (or check the URL).

### .env Variables:
```env
FACEBOOK_PAGE_ACCESS_TOKEN=your_page_access_token
FACEBOOK_PAGE_ID=your_page_id
```
