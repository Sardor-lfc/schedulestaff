const DEFAULT_MAX_VALUE_BYTES = 1024 * 1024;
const CONNECT_TIMEOUT_MS = 2000;
const TAG_TTL_SECONDS = 24 * 60 * 60;

function loadRedisLibrary() {
  try {
    return require('ioredis');
  } catch (err) {
    throw new Error(
      'REDIS_URL is set but ioredis is not installed. Run: npm install ioredis --prefix api'
    );
  }
}

function createRedisDriver(url, options = {}) {
  const Redis = loadRedisLibrary();

  const maxValueBytes = options.maxValueBytes || DEFAULT_MAX_VALUE_BYTES;
  let rejectedAsTooBigCount = 0;

  const client = new Redis(url, {
    enableOfflineQueue: false,
    connectTimeout: CONNECT_TIMEOUT_MS,
    maxRetriesPerRequest: 1,
    lazyConnect: false
  });

  client.on('error', () => {});

  return {
    name: 'redis',

    async get(key) {
      const payload = await client.get(key);

      const isMiss = payload === null;
      if (isMiss) return undefined;

      return JSON.parse(payload);
    },

    async set(key, payload, ttlMs, tags = []) {
      const isTooBig = payload.length > maxValueBytes;

      if (isTooBig) {
        rejectedAsTooBigCount += 1;
        return false;
      }

      const commands = client.pipeline();
      commands.set(key, payload, 'PX', ttlMs);

      for (const tag of tags) {
        commands.sadd(tag, key);
        commands.expire(tag, TAG_TTL_SECONDS);
      }

      await commands.exec();
      return true;
    },

    async del(key) {
      const removedCount = await client.del(key);
      return removedCount > 0;
    },

    async invalidateTags(tags = []) {
      let removedCount = 0;

      for (const tag of tags) {
        const keysWithThisTag = await client.smembers(tag);

        if (keysWithThisTag.length > 0) {
          removedCount += await client.del(...keysWithThisTag);
        }

        await client.del(tag);
      }

      return removedCount;
    },

    async clear() {
      await client.flushdb();
    },

    async stats() {
      const info = await client.info('memory');
      const usedMemory = /used_memory:(\d+)/.exec(info);

      return {
        driver: 'redis',
        status: client.status,
        approximateBytes: usedMemory ? Number(usedMemory[1]) : null,
        oversized: rejectedAsTooBigCount
      };
    },

    async close() {
      await client.quit().catch(() => client.disconnect());
    }
  };
}

module.exports = { createRedisDriver };
