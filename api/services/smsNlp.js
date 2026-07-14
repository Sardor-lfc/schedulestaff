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
{ "intent": "available" | "cancel" | "status" | "swap" | "help" | "unknown",
  "slots": [ { "date": "YYYY-MM-DD", "timeStart": "HH:MM" 24h, "timeEnd": "HH:MM" 24h } ],
  "date": "YYYY-MM-DD" or null }

Rules:
- "available": they're telling you when they can work. Put every day they mention in "slots", one entry per day. This covers "I want a shift", "put me down for", "I'm free", "can I work".
- "cancel": they can't or don't want a shift they already have. Use "date", leave "slots" empty.
- "swap": they want someone else to cover their shift. Use "date", leave "slots" empty.
- "status": they're asking what shifts they have. Leave both empty.
- Resolve relative dates ("today", "tomorrow", "next friday") against today's date.
- Fill in common time phrases: "morning" 09:00-13:00, "afternoon" 13:00-17:00, "evening" 17:00-21:00, "9 to 5" 09:00-17:00.
- If they list several days with one set of hours ("mon and tue 9-5"), repeat the same hours in each slot.
- If you genuinely can't tell what they mean, use intent "unknown".`;

  try {
    const completion = await withTimeout(openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: text }
      ],
      temperature: 0,
      max_tokens: 300,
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

  switch (data.intent) {
    case 'available': {
      // the model can hand back junk, so keep only slots that fully check out
      const slots = [];

      for (const slot of data.slots || []) {
        if (!isValidDate(slot.date)) continue;
        if (!isValidTime(slot.timeStart) || !isValidTime(slot.timeEnd)) continue;
        slots.push({ date: slot.date, startTime: slot.timeStart, endTime: slot.timeEnd });
      }

      if (slots.length === 0) {
        // it read "available" but couldn't pin down a usable day + time
        return {
          command: 'AVAIL',
          error: 'I got that you\'re free but not exactly when. Try something like "I can work friday 9 to 5".'
        };
      }

      return { command: 'AVAIL', slots, interpreted: true };
    }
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
