const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

function readPage(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(query.limit, 10) || DEFAULT_LIMIT));
  return { page, limit, skip: (page - 1) * limit };
}

function sendPage(res, items, { page, limit, total }) {
  res.set({
    'X-Total-Count': String(total),
    'X-Page': String(page),
    'X-Limit': String(limit)
  });
  res.json(items);
}

module.exports = { readPage, sendPage, DEFAULT_LIMIT, MAX_LIMIT };
