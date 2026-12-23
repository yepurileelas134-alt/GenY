/**
 * GenY Redis Caching Service
 * Implements Concept 60: Caching with Redis
 * Supports standard Cache-Aside pattern (get, set with TTL, delete, flush, hit/miss metrics)
 */

class RedisService {
    constructor() {
        this.cache = new Map(); // Key -> { value, expiresAt }
        this.metrics = {
            hits: 0,
            misses: 0,
            sets: 0,
            deletes: 0
        };
    }

    async get(key) {
        const entry = this.cache.get(key);
        if (!entry) {
            this.metrics.misses++;
            return null;
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            this.metrics.misses++;
            return null;
        }

        this.metrics.hits++;
        return JSON.parse(entry.value);
    }

    async set(key, value, ttlSeconds = 60) {
        const expiresAt = Date.now() + (ttlSeconds * 1000);
        this.cache.set(key, {
            value: JSON.stringify(value),
            expiresAt
        });
        this.metrics.sets++;
        return true;
    }

    async del(key) {
        const deleted = this.cache.delete(key);
        if (deleted) this.metrics.deletes++;
        return deleted;
    }

    async flush() {
        this.cache.clear();
        return true;
    }

    getStats() {
        const total = this.metrics.hits + this.metrics.misses;
        const hitRate = total > 0 ? ((this.metrics.hits / total) * 100).toFixed(1) + '%' : '0%';
        return {
            totalEntries: this.cache.size,
            hitRate,
            ...this.metrics
        };
    }
}

module.exports = new RedisService();
