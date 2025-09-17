const config = {
  // Application settings
  PORT: 3000,
  
  // Langfuse API credentials
  LANGFUSE_PUBLIC_KEY: "pk_your_public_key_here",
  LANGFUSE_SECRET_KEY: "sk_your_secret_key_here", 
  LANGFUSE_HOST: "https://cloud.langfuse.com", // or your self-hosted URL
  
  // Google Sheets integration
  GOOGLE_SHEETS_API_KEY: "your_google_api_key_here", // OAuth2 token or service account key
  GOOGLE_SHEET_ID: "your_google_sheet_id_here", // From the sheet URL
  
  // Airtable integration
  AIRTABLE_API_KEY: "your_airtable_api_key_here", // Personal access token
  AIRTABLE_BASE_ID: "your_airtable_base_id_here", // From the base URL
  
  // Slack integration (optional - for notifications)
  SLACK_WEBHOOK_URL: "your_slack_webhook_url_here", // Incoming webhook URL
  
  // Optional: Database for local storage
  DATABASE_URL: "your_database_url_here" // PostgreSQL, MySQL, etc.
};

module.exports = config;