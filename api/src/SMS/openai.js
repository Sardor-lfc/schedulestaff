const OpenAI = require('openai');
const dotenv = require('dotenv');

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function interpretCommand(message) {
  const prompt = `You are a smart home assistant. Interpret the following SMS and return a JSON command:\n\n"${message}"\n\nExample:\n{"action": "turnOffLight", "params": {"location": "garden"}}`;

  const res = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [{ role: "user", content: prompt }],
    temperature: 0,
  });

  const json = res.choices[0].message?.content;
  return JSON.parse(json || '{}');
}

module.exports = {
  interpretCommand
}; 