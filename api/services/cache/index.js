const { buildKey, buildTag, CacheKeyError } = require('./keys');
const { createMemoryDriver } = require('./memory');
const { createRedisDriver } = require('./redis');
const metrics = require('./metrics');

const SECOND = 1000;
const MINUTE = 60 * SECOND;

function authTtlFromEnv() {
  const override = Number(process.env.CACHE_AUTH_TTL_MS);
  const hasValidOverride = Number.isFinite(override) && override >= 0;

  return hasValidOverride ? override : 30 * SECOND;
}

const TTL = {
  auth: authTtlFromEnv(),
  settings: 5 * MINUTE,
  companies: 5 * MINUTE,
  jobsite: 5 * MINUTE,
  employees: 60 * SECOND,
  employee: 60 * SECOND,
  shifts: 60 * SECOND,
  shiftStats: 5 * MINUTE,
  board: 15 * SECOND,
  laborcost: 60 * SECOND,
  weeklysummary: 60 * SECOND,
  timesheet: 30 * SECOND,
  attendanceClosed: 60 * MINUTE,
  attendanceOpen: 60 * SECOND,
  leave: 30 * SECOND,
  me: 60 * SECOND,
  coverage: 2 * MINUTE
};

const JITTER_FRACTION = 0.1;
const ERROR_LOG_INTERVAL_MS = 30 * SECOND;

const cachingIsEnabled = process.env.CACHE_ENABLED !== 'false';

const loadsInProgress = new Map();
const tagVersions = new Map();

let activeDriver = null;
let storeIsFailing = false;
let lastErrorLoggedAt = 0;

function hidePassword(url) {
  return url.replace(/\/\/.*@/, '//***@');
}

function chooseDriver() {
  const url = process.env.REDIS_URL;
  if (!url) return createMemoryDriver();

  try {
    const redisDriver = createRedisDriver(url);
    console.log('[cache] using redis at', hidePassword(url));
    return redisDriver;
  } catch (err) {
    console.error('[cache] redis unavailable, falling back to memory:', err.message);
    return createMemoryDriver();
  }
}

function driver() {
  if (!activeDriver) activeDriver = chooseDriver();
  return activeDriver;
}

function logFailureOccasionally(operation, err) {
  const now = Date.now();
  const loggedRecently = now - lastErrorLoggedAt < ERROR_LOG_INTERVAL_MS;
  if (loggedRecently) return;

  lastErrorLoggedAt = now;
  console.error(`[cache] ${operation} failed, serving from the database:`, err.message);
}

function handleStoreFailure(operation, key, err) {
  if (err instanceof CacheKeyError) throw err;

  metrics.recordError(key);
  storeIsFailing = true;
  logFailureOccasionally(operation, err);
}

function addJitter(ttlMs) {
  const spread = ttlMs * JITTER_FRACTION;
  const lowest = ttlMs - spread;
  const highest = ttlMs + spread;

  return Math.round(lowest + Math.random() * (highest - lowest));
}

function toPlainJson(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

function tagsFor(entities, tenantId) {
  const list = Array.isArray(entities) ? entities : [entities];
  return list.map((entity) => buildTag(entity, tenantId));
}

function tagsForOrNull(entities, tenantId) {
  try {
    return tagsFor(entities, tenantId);
  } catch (err) {
    if (err instanceof CacheKeyError) {
      console.error('[cache] refusing to invalidate without a tenant id:', err.message);
      return null;
    }
    throw err;
  }
}

function versionFingerprint(tags) {
  return tags.map((tag) => `${tag}@${tagVersions.get(tag) || 0}`).join('|');
}

function bumpTagVersions(tags) {
  for (const tag of tags) {
    const current = tagVersions.get(tag) || 0;
    tagVersions.set(tag, current + 1);
  }
}

async function get(key) {
  if (!cachingIsEnabled) return undefined;

  try {
    const value = await driver().get(key);
    storeIsFailing = false;

    const isMiss = value === undefined;

    if (isMiss) {
      metrics.recordMiss(key);
      return undefined;
    }

    metrics.recordHit(key);
    return value;
  } catch (err) {
    handleStoreFailure('read', key, err);
    return undefined;
  }
}

async function set(key, value, ttlMs, tags = []) {
  if (!cachingIsEnabled) return false;
  if (value === undefined) return false;

  try {
    const payload = JSON.stringify(value);
    if (payload === undefined) return false;

    const wasStored = await driver().set(key, payload, addJitter(ttlMs), tags);
    storeIsFailing = false;

    if (wasStored) metrics.recordSet();
    else metrics.recordOversized();

    return wasStored;
  } catch (err) {
    handleStoreFailure('write', key, err);
    return false;
  }
}

async function del(key) {
  if (!cachingIsEnabled) return false;

  try {
    const wasRemoved = await driver().del(key);
    storeIsFailing = false;
    return wasRemoved;
  } catch (err) {
    handleStoreFailure('delete', key, err);
    return false;
  }
}

async function invalidate(entities, tenantId) {
  if (!cachingIsEnabled) return 0;

  const tags = tagsForOrNull(entities, tenantId);
  if (tags === null) return 0;

  bumpTagVersions(tags);

  try {
    const removedCount = await driver().invalidateTags(tags);
    storeIsFailing = false;
    metrics.recordInvalidation(removedCount);
    return removedCount;
  } catch (err) {
    handleStoreFailure('invalidate', tags[0], err);
    return 0;
  }
}

async function loadThenStore(key, ttlMs, tags, loader) {
  const fingerprintBeforeLoading = versionFingerprint(tags);
  const value = toPlainJson(await loader());

  if (value === undefined) return undefined;

  const wasInvalidatedWhileLoading = versionFingerprint(tags) !== fingerprintBeforeLoading;

  if (wasInvalidatedWhileLoading) {
    metrics.recordSkippedStale();
    return value;
  }

  await set(key, value, ttlMs, tags);
  return value;
}

async function getOrSet(key, options, loader) {
  const { ttl, tags = [] } = options;

  if (!cachingIsEnabled) return loader();

  const cached = await get(key);
  const wasHit = cached !== undefined;
  if (wasHit) return cached;

  const alreadyLoading = loadsInProgress.get(key);

  if (alreadyLoading) {
    metrics.recordCoalesced();
    return alreadyLoading;
  }

  const loading = loadThenStore(key, ttl, tags, loader);
  loadsInProgress.set(key, loading);

  try {
    return await loading;
  } finally {
    loadsInProgress.delete(key);
  }
}

async function stats() {
  const counters = {
    enabled: cachingIsEnabled,
    degraded: storeIsFailing,
    ...metrics.snapshot()
  };

  if (!cachingIsEnabled) return { ...counters, driver: 'disabled' };

  try {
    const driverStats = await driver().stats();
    return { ...counters, ...driverStats };
  } catch (err) {
    return { ...counters, driver: 'unavailable', error: err.message };
  }
}

async function reset() {
  loadsInProgress.clear();
  tagVersions.clear();
  metrics.reset();
  storeIsFailing = false;

  if (activeDriver) await activeDriver.clear().catch(() => {});
}

async function close() {
  if (!activeDriver) return;

  await activeDriver.close().catch(() => {});
  activeDriver = null;
}

function setDriver(replacement) {
  activeDriver = replacement;
}

module.exports = {
  TTL,
  key: buildKey,
  tag: buildTag,
  tagsFor,
  get,
  set,
  del,
  getOrSet,
  invalidate,
  stats,
  reset,
  close,
  setDriver,
  isEnabled: () => cachingIsEnabled
};
