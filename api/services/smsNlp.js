// runs only when smsParser returns UNKNOWN, so casual texts like
// "can i work friday morning" still work. returns null if openai is off or the
// call fails, and the caller falls back to the normal reply.

const OpenAI = require('openai');

let client = null;

function getClient() {
  if (client) return client;
  if (!process.env.OPENAI_API_KEY) return null;
  client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

// twilio drops the webhook after ~15s, so cap the call and treat a timeout as a miss
const TIMEOUT_MS = 8000;

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([promise.finally(() => clearTimeout(timer)), timeout]);
}

async function interpretMessage(text) {
  const openai = getClient();
  if (!openai || !text) return null;

  const today = new Date().toISOString().split('T')[0];

  const systemPrompt = `You read short text messages an employee sends about their work shifts and turn them into structured data. Today is ${today}.

Reply with ONLY a JSON object, nothing else:
{ "intent": "book" | "cancel" | "status" | "swap" | "help" | "unknown",
  "date": "YYYY-MM-DD" or null,
  "timeStart": "HH:MM" 24h or null,
  "timeEnd": "HH:MM" 24h or null }

Rules:
- "book": they want to work / be put down for a shift.
- "cancel": they can't or don't want a shift they already have.
- "swap": they want someone else to cover their shift.
- "status": they're asking what shifts they have.
- Resolve relative dates ("today", "tomorrow", "next friday") against today's date.
- Fill in common time phrases: "morning" 09:00-13:00, "afternoon" 13:00-17:00, "evening" 17:00-21:00, "9 to 5" 09:00-17:00.
- If you genuinely can't tell what they mean, use intent "unknown".`;

  try {
    const completion = await withTimeout(openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: text }
      ],
      temperature: 0,
      max_tokens: 120,
      response_format: { type: 'json_object' }
    }), TIMEOUT_MS);

    if (!completion) {
      console.warn('[SMS] nlp interpret timed out');
      return null;
    }

    const raw = completion.choices?.[0]?.message?.content;
    if (!raw) return null;

    return toCommand(JSON.parse(raw));
  } catch (error) {
    console.error('[SMS] nlp interpret failed:', error.message);
    return null;
  }
}

// shape it like smsParser's output so the handlers don't know an llm was used
function toCommand(data) {
  const date = isValidDate(data.date) ? data.date : null;
  const timeStart = isValidTime(data.timeStart) ? data.timeStart : null;
  const timeEnd = isValidTime(data.timeEnd) ? data.timeEnd : null;

  switch (data.intent) {
    case 'book':
      if (!date) return null;
      if (!timeStart || !timeEnd) {
        return {
          command: 'SHIFT',
          error: 'I got the day but not the time. Try something like "work friday 9 to 5".'
        };
      }
      return { command: 'SHIFT', date, timeStart, timeEnd, interpreted: true };
    case 'cancel':
      if (!date) return null;
      return { command: 'CANCEL', date, interpreted: true };
    case 'swap':
      if (!date) return null;
      return { command: 'SWAP', date, interpreted: true };
    case 'status':
      return { command: 'STATUS', interpreted: true };
    case 'help':
      return { command: 'HELP', interpreted: true };
    default:
      return null;
  }
}

function isValidDate(v) {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

function isValidTime(v) {
  return typeof v === 'string' && /^\d{2}:\d{2}$/.test(v);
}

module.exports = { interpretMessage };
