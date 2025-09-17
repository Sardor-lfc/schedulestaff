const OpenAI = require('openai');
require('dotenv').config();

// Update OpenAI configuration
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

module.exports = openai;