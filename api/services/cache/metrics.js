const totals = {
  hits: 0,
  misses: 0,
  sets: 0,
  skippedStale: 0,
  oversized: 0,
  invalidations: 0,
  keysInvalidated: 0,
  errors: 0,
  coalesced: 0
};

const perNamespace = new Map();

function namespaceOf(key) {
  const segments = String(key).split(':');
  const hasNamespace = segments.length > 1;

  return hasNamespace ? segments[1] : 'unknown';
}

function countForNamespace(namespace, field) {
  if (!perNamespace.has(namespace)) {
    perNamespace.set(namespace, { hits: 0, misses: 0, errors: 0 });
  }

  perNamespace.get(namespace)[field] += 1;
}

function asPercentage(hits, misses) {
  const total = hits + misses;
  if (total === 0) return 0;

  return Math.round((hits / total) * 1000) / 10;
}

function recordHit(key) {
  totals.hits += 1;
  countForNamespace(namespaceOf(key), 'hits');
}

function recordMiss(key) {
  totals.misses += 1;
  countForNamespace(namespaceOf(key), 'misses');
}

function recordSet() {
  totals.sets += 1;
}

function recordSkippedStale() {
  totals.skippedStale += 1;
}

function recordOversized() {
  totals.oversized += 1;
}

function recordCoalesced() {
  totals.coalesced += 1;
}

function recordInvalidation(keysRemoved) {
  totals.invalidations += 1;
  totals.keysInvalidated += keysRemoved;
}

function recordError(key) {
  totals.errors += 1;
  if (key) countForNamespace(namespaceOf(key), 'errors');
}

function hitRate() {
  return asPercentage(totals.hits, totals.misses);
}

function snapshot() {
  const namespaces = {};

  for (const [name, counts] of perNamespace) {
    namespaces[name] = {
      ...counts,
      hitRate: asPercentage(counts.hits, counts.misses)
    };
  }

  return { ...totals, hitRate: hitRate(), namespaces };
}

function reset() {
  for (const field of Object.keys(totals)) totals[field] = 0;
  perNamespace.clear();
}

module.exports = {
  recordHit,
  recordMiss,
  recordSet,
  recordSkippedStale,
  recordOversized,
  recordCoalesced,
  recordInvalidation,
  recordError,
  hitRate,
  snapshot,
  reset
};
