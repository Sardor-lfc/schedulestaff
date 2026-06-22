// parses incoming SMS messages into something we can work with
// keeps it simple - we support a few commands and thats it
//
// supported formats:
//   SHIFT 2026-03-15 09:00 17:00       (book a shift)
//   SHIFT 2026-03-15 09:00-17:00       (same thing, dash separated)
//   SHIFT 03/15 09:00 17:00            (without year, assumes current year)
//   SHIFT tomorrow 09:00 17:00         (relative date)
//   STATUS                              (see upcoming shifts)
//   CANCEL 2026-03-15                   (cancel shift on that date)
//   HELP                                (get instructions)

function parseSmsMessage(text) {
  if (!text || typeof text !== 'string') {
    return { command: 'UNKNOWN', error: 'Empty message' };
  }

  // clean up the input - trim, collapse spaces, uppercase for command matching
  const cleaned = text.trim().replace(/\s+/g, ' ');
  const upper = cleaned.toUpperCase();

  // figure out what command they want
  if (upper.startsWith('SHIFT') || upper.startsWith('BOOK')) {
    return parseShiftCommand(cleaned);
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

function parseShiftCommand(text) {
  // remove the command word (SHIFT or BOOK)
  const parts = text.replace(/^(shift|book)\s+/i, '').trim();

  if (!parts) {
    return {
      command: 'SHIFT',
      error: 'Missing date and time. Example: SHIFT 2026-03-15 09:00 17:00'
    };
  }

  // try to pull out the date and times
  const result = { command: 'SHIFT' };

  // check for dash-separated times like 09:00-17:00
  const dashTimeMatch = parts.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);

  if (dashTimeMatch) {
    result.timeStart = normalizeTime(dashTimeMatch[1]);
    result.timeEnd = normalizeTime(dashTimeMatch[2]);

    // everything before the time is the date
    const datePart = parts.substring(0, dashTimeMatch.index).trim();
    result.date = parseDate(datePart);
  } else {
    // try space-separated: DATE TIME_START TIME_END
    const tokens = parts.split(' ');

    if (tokens.length < 3) {
      return {
        command: 'SHIFT',
        error: 'Need date, start time, and end time. Example: SHIFT 2026-03-15 09:00 17:00'
      };
    }

    // last two tokens should be times, everything else is the date
    const timeEndRaw = tokens.pop();
    const timeStartRaw = tokens.pop();
    const datePart = tokens.join(' ');

    result.timeStart = normalizeTime(timeStartRaw);
    result.timeEnd = normalizeTime(timeEndRaw);
    result.date = parseDate(datePart);
  }

  // validate what we got
  if (!result.date) {
    return {
      command: 'SHIFT',
      error: 'Could not understand the date. Use format like 2026-03-15 or 03/15'
    };
  }

  if (!result.timeStart || !result.timeEnd) {
    return {
      command: 'SHIFT',
      error: 'Could not understand the times. Use format like 09:00 17:00'
    };
  }

  return result;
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

  // handle day names like "monday", "tuesday" etc
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayIndex = dayNames.indexOf(cleaned);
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
