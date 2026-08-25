/**
 * GenY Trade Mutex Service
 * Per-user concurrency lock preventing order race conditions
 */

class TradeMutex {
    constructor() {
        this.locks = new Map();
    }

    async acquire(userId) {
        while (this.locks.get(userId)) {
            await new Promise(resolve => setTimeout(resolve, 20));
        }
        this.locks.set(userId, true);
    }

    release(userId) {
        this.locks.delete(userId);
    }

    async runExclusive(userId, asyncFn) {
        await this.acquire(userId);
        try {
            return await asyncFn();
        } finally {
            this.release(userId);
        }
    }
}

module.exports = new TradeMutex();
