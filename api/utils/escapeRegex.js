// escape user text before it becomes a $regex. a stray "(" throws, and something
// like "(a+)+$" leaves the database chewing on it for ages.

const REGEX_SPECIALS = /[.*+?^${}()|[\]\\]/g;

function escapeRegex(text) {
  return String(text ?? '').replace(REGEX_SPECIALS, '\\$&');
}

// contains, case insensitive. what the search boxes want.
function containsRegex(text) {
  return new RegExp(escapeRegex(text), 'i');
}

// starts with, for matching a YYYY-MM month against YYYY-MM-DD dates
function startsWithRegex(text) {
  return new RegExp('^' + escapeRegex(text));
}

module.exports = { escapeRegex, containsRegex, startsWithRegex };
