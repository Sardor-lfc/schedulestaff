
const { timeToMinutes } = require('../utils/timeUtils');

function parseSmsMessage(text) {
  if (!text || typeof text !== 'string') {
    return { command: 'UNKNOWN', error: 'Empty message' };
  }

  // clean up the input - trim, collapse spaces, uppercase for command matching
  const cleaned = text.trim().replace(/\s+/g, ' ');
  const upper = cleaned.toUpperCase();

  // figure out what command they want
  if (upper.startsWith('AVAIL') || upper.startsWith('FREE') ||
      upper.startsWith('SHIFT') || upper.startsWith('BOOK')) {
    return parseAvailCommand(cleaned);
  }

  if (upper.startsWith('STATUS') || upper.startsWith('MY SHIFTS')) {
    return { command: 'STATUS' };
  }

  if (upper.startsWith('CANCEL')) {
    return parseCancelCommand(cleaned);
  }

  if (upper.startsWith('SWAP')) {
    return parseSwapCommand(cleaned);
  }

  if (upper === 'OPEN' || upper.startsWith('OPEN ')) {
    return { command: 'OPEN' };
  }

  if (upper.startsWith('TAKE')) {
    return parseTakeCommand(cleaned);
  }

  if (upper.startsWith('HELP') || upper === '?') {
    return { command: 'HELP' };
  }

  // short replies to a shift reminder. CANCEL is handled above, so a bare
  // "NO" here means "cant make the shift you reminded me about"
  if (['YES', 'Y', 'CONFIRM', 'CONFIRMED', 'OK', 'OKAY'].includes(upper)) {
    return { command: 'CONFIRM' };
  }

  if (['NO', 'N', 'DECLINE', 'CANT', "CAN'T"].includes(upper)) {
    return { command: 'DECLINE' };
  }

  // if we cant figure it out, tell them
  return {
    command: 'UNKNOWN',
    error: `Didnt understand "${cleaned}". Text HELP for instructions.`
  };
}

// AVAIL <date>[,<date>...] <start> <end>
// the same hours apply to every date they list. that covers the common case
// ("i can do 9-5 mon, tue and wed") without inventing a per-day syntax nobody
// would remember. different hours per day means sending two texts.
function parseAvailCommand(text) {
  const parts = text.replace(/^(avail|available|availability|free|shift|book)\s+/i, '').trim();

  if (!parts) {
    return {
      command: 'AVAIL',
      error: 'Missing date and time. Example: AVAIL 2026-03-15 09:00 17:00'
    };
  }

  let datePart;
  let startRaw;
  let endRaw;

  // dash-separated times like 09:00-17:00
  const dashTimeMatch = parts.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);

  if (dashTimeMatch) {
    startRaw = dashTimeMatch[1];
    endRaw = dashTimeMatch[2];
    datePart = parts.substring(0, dashTimeMatch.index).trim();
  } else {
    // space-separated: DATES TIME_START TIME_END
    const tokens = parts.split(' ');

    if (tokens.length < 3) {
      return {
        command: 'AVAIL',
        error: 'Need date, start time, and end time. Example: AVAIL 2026-03-15 09:00 17:00'
      };
    }

    endRaw = tokens.pop();
    startRaw = tokens.pop();
    datePart = tokens.join(' ');
  }

  const startTime = normalizeTime(startRaw);
  const endTime = normalizeTime(endRaw);

  if (!startTime || !endTime) {
    return {
      command: 'AVAIL',
      error: 'Could not understand the times. Use format like 09:00 17:00'
    };
  }

  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
    return {
      command: 'AVAIL',
      error: 'The end time has to be after the start time. Overnight shifts need to be entered by your manager.'
    };
  }

  // "mon,tue, wed" or "2026-03-15, 2026-03-16" - split on commas and 'and'
  const rawDates = datePart.split(/\s*(?:,|\band\b)\s*/i);

  const slots = [];
  const badDates = [];

  for (const raw of rawDates) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    const date = parseDate(trimmed);
    if (!date) {
      badDates.push(trimmed);
      continue;
    }

    // texting the same day twice in one message is a typo, not two requests
    if (slots.some(s => s.date === date)) continue;

    slots.push({ date, startTime, endTime });
  }

  if (slots.length === 0) {
    return {
      command: 'AVAIL',
      error: 'Could not understand the date. Use format like 2026-03-15, 03/15, tomorrow, or monday.'
    };
  }

  // some dates read fine and some didn't. take the good ones and say which we
  // dropped, rather than throwing the whole message away.
  return {
    command: 'AVAIL',
    slots,
    ignoredDates: badDates
  };
}

function parseCancelCommand(text) {
  const datePart = text.replace(/^cancel\s+/i, '').trim();
  const date = parseDate(datePart);

  if (!date) {
    return {
      command: 'CANCEL',
      error: 'Could not understand the date. Example: CANCEL 2026-03-15'
    };
  }

  return { command: 'CANCEL', date };
}

// SWAP <date> - put your shift on that date up for someone else to cover
function parseSwapCommand(text) {
  const datePart = text.replace(/^swap\s+/i, '').trim();
  const date = parseDate(datePart);

  if (!date) {
    return {
      command: 'SWAP',
      error: 'Could not understand the date. Example: SWAP 2026-03-15'
    };
  }

  return { command: 'SWAP', date };
}

// TAKE <date> - claim an open swap on that date
function parseTakeCommand(text) {
  const datePart = text.replace(/^take\s+/i, '').trim();
  const date = parseDate(datePart);

  if (!date) {
    return {
      command: 'TAKE',
      error: 'Could not understand the date. Example: TAKE 2026-03-15'
    };
  }

  return { command: 'TAKE', date };
}

// turns various date formats into YYYY-MM-DD
function parseDate(input) {
  if (!input) return null;

  const cleaned = input.trim().toLowerCase();
  const today = new Date();

  // handle relative dates
  if (cleaned === 'today') {
    return formatDate(today);
  }

  if (cleaned === 'tomorrow') {
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return formatDate(tomorrow);
  }

  // day names, long or short: "monday" and "mon" both work
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const shortDayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  let dayIndex = dayNames.indexOf(cleaned);
  if (dayIndex === -1) dayIndex = shortDayNames.indexOf(cleaned);
  if (dayIndex !== -1) {
    const target = new Date(today);
    const currentDay = today.getDay();
    let daysAhead = dayIndex - currentDay;
    if (daysAhead <= 0) daysAhead += 7; // always go to next occurrence
    target.setDate(today.getDate() + daysAhead);
    return formatDate(target);
  }

  // YYYY-MM-DD (already in the right format)
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    return cleaned;
  }

  // MM/DD or MM-DD (assume current year)
  const shortDateMatch = cleaned.match(/^(\d{1,2})[\/\-](\d{1,2})$/);
  if (shortDateMatch) {
    const month = shortDateMatch[1].padStart(2, '0');
    const day = shortDateMatch[2].padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  }

  // MM/DD/YYYY or MM-DD-YYYY
  const fullDateMatch = cleaned.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (fullDateMatch) {
    const month = fullDateMatch[1].padStart(2, '0');
    const day = fullDateMatch[2].padStart(2, '0');
    return `${fullDateMatch[3]}-${month}-${day}`;
  }

  return null;
}

// turns things like "9:00" into "09:00"
function normalizeTime(input) {
  if (!input) return null;

  const cleaned = input.trim();

  // already in HH:MM format
  const match = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  if (match) {
    const hours = match[1].padStart(2, '0');
    return `${hours}:${match[2]}`;
  }

  return null;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

module.exports = { parseSmsMessage, parseDate, normalizeTime };
