const DEFAULT_MAX_ENTRIES = 5000;
const DEFAULT_MAX_VALUE_BYTES = 1024 * 1024;
const SWEEP_INTERVAL_MS = 60 * 1000;

function createMemoryDriver(options = {}) {
  const maxEntries = options.maxEntries || DEFAULT_MAX_ENTRIES;
  const maxValueBytes = options.maxValueBytes || DEFAULT_MAX_VALUE_BYTES;

  const entriesByKey = new Map();
  const keysByTag = new Map();

  let evictedCount = 0;
  let rejectedAsTooBigCount = 0;

  function hasExpired(entry) {
    return entry.expiresAt <= Date.now();
  }

  function markAsRecentlyUsed(key, entry) {
    entriesByKey.delete(key);
    entriesByKey.set(key, entry);
  }

  function leastRecentlyUsedKey() {
    const first = entriesByKey.keys().next();
    return first.done ? null : first.value;
  }

  function linkKeyToTags(key, tags) {
    for (const tag of tags) {
      if (!keysByTag.has(tag)) keysByTag.set(tag, new Set());
      keysByTag.get(tag).add(key);
    }
  }

  function unlinkKeyFromTags(key, tags) {
    for (const tag of tags) {
      const keys = keysByTag.get(tag);
      if (!keys) continue;

      keys.delete(key);
      if (keys.size === 0) keysByTag.delete(tag);
    }
  }

  function removeEntry(key) {
    const entry = entriesByKey.get(key);
    if (!entry) return false;

    unlinkKeyFromTags(key, entry.tags);
    entriesByKey.delete(key);
    return true;
  }

  function evictLeastRecentlyUsed() {
    const key = leastRecentlyUsedKey();
    if (key === null) return;

    removeEntry(key);
    evictedCount += 1;
  }

  function removeExpiredEntries() {
    for (const [key, entry] of entriesByKey) {
      if (hasExpired(entry)) removeEntry(key);
    }
  }

  const sweepTimer = setInterval(removeExpiredEntries, SWEEP_INTERVAL_MS);
  if (sweepTimer.unref) sweepTimer.unref();

  return {
    name: 'memory',

    async get(key) {
      const entry = entriesByKey.get(key);
      if (!entry) return undefined;

      if (hasExpired(entry)) {
        removeEntry(key);
        return undefined;
      }

      markAsRecentlyUsed(key, entry);
      return JSON.parse(entry.payload);
    },

    async set(key, payload, ttlMs, tags = []) {
      const isTooBig = payload.length > maxValueBytes;

      if (isTooBig) {
        rejectedAsTooBigCount += 1;
        return false;
      }

      removeEntry(key);

      while (entriesByKey.size >= maxEntries) {
        evictLeastRecentlyUsed();
      }

      entriesByKey.set(key, {
        payload,
        tags,
        expiresAt: Date.now() + ttlMs
      });

      linkKeyToTags(key, tags);
      return true;
    },

    async del(key) {
      return removeEntry(key);
    },

    async invalidateTags(tags = []) {
      let removedCount = 0;

      for (const tag of tags) {
        const keys = keysByTag.get(tag);
        if (!keys) continue;

        const keysToRemove = [...keys];

        for (const key of keysToRemove) {
          if (removeEntry(key)) removedCount += 1;
        }
      }

      return removedCount;
    },

    async clear() {
      entriesByKey.clear();
      keysByTag.clear();
    },

    async stats() {
      let approximateBytes = 0;

      for (const entry of entriesByKey.values()) {
        approximateBytes += entry.payload.length;
      }

      return {
        driver: 'memory',
        entries: entriesByKey.size,
        maxEntries,
        tags: keysByTag.size,
        approximateBytes,
        evictions: evictedCount,
        oversized: rejectedAsTooBigCount
      };
    },

    async close() {
      clearInterval(sweepTimer);
      entriesByKey.clear();
      keysByTag.clear();
    }
  };
}

module.exports = { createMemoryDriver };
