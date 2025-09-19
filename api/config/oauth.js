// Load OAuth credentials from environment variables only
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

// Validate that all required environment variables are set
if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
  console.error('ERROR: Google OAuth credentials are missing from environment variables!');
  console.error('Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file');
}

if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
  console.error('ERROR: GitHub OAuth credentials are missing from environment variables!');
  console.error('Please set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in your .env file');
}

// Log configuration status
if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET) {
  console.log('Google OAuth credentials loaded from environment');
}

if (GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET) {
  console.log('GitHub OAuth credentials loaded from environment');
}

module.exports = {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET
}; 