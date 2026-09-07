const crypto = require('crypto');

const VERSION = 'v1';
const SEPARATOR = ':';
const MAX_PARAM_LENGTH = 64;

class CacheKeyError extends Error {}

function isEmpty(value) {
  return value === undefined || value === null || value === '';
}

function hashIfTooLong(text) {
  if (text.length <= MAX_PARAM_LENGTH) return text;
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 16);
}

function removeSeparators(text) {
  return String(text).replace(/[:\s]+/g, '_');
}

function valueToText(value) {
  if (isEmpty(value)) return '';
  if (Array.isArray(value)) return value.map(valueToText).join(',');
  if (typeof value === 'object') return paramsToText(value);

  return String(value);
}

function paramsToText(params) {
  if (isEmpty(params)) return '';
  if (typeof params !== 'object') return String(params);

  const namesInAlphabeticalOrder = Object.keys(params).sort();

  const pairs = namesInAlphabeticalOrder
    .filter((name) => !isEmpty(params[name]))
    .map((name) => `${name}=${valueToText(params[name])}`);

  return pairs.join('&');
}

function requireEntity(entity) {
  if (isEmpty(entity)) {
    throw new CacheKeyError('a cache key needs an entity');
  }

  return String(entity);
}

function requireTenant(tenantId) {
  const text = isEmpty(tenantId) ? '' : String(tenantId).trim();

  if (text === '') {
    throw new CacheKeyError('a cache key needs a tenant id');
  }

  return text;
}

function toKeySegment(part) {
  if (isEmpty(part)) return null;

  const text = typeof part === 'object' ? paramsToText(part) : String(part);
  if (text === '') return null;

  const safeText = removeSeparators(text);
  return hashIfTooLong(safeText);
}

function buildKey(entity, tenantId, ...parts) {
  const segments = [VERSION, requireEntity(entity), requireTenant(tenantId)];

  for (const part of parts) {
    const segment = toKeySegment(part);
    if (segment !== null) segments.push(segment);
  }

  return segments.join(SEPARATOR);
}

function buildTag(entity, tenantId) {
  return [VERSION, 'tag', requireEntity(entity), requireTenant(tenantId)].join(SEPARATOR);
}

module.exports = {
  VERSION,
  CacheKeyError,
  buildKey,
  buildTag,
  paramsToText,
  requireTenant
};
