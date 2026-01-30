import { Redis } from "ioredis";
import type { StorageAdapter } from "./types.js";

/**
 * Storage adapter for standard Redis using the Redis wire protocol (TCP)
 * Compatible with: Redis, DragonflyDB, KeyDB, Valkey, and any Redis-compatible service
 */
export class RedisAdapter implements StorageAdapter {
    /** Exposed for rate limiting compatibility */
    public readonly client: Redis;

    constructor(url: string) {
        this.client = new Redis(url, {
            maxRetriesPerRequest: 3,
            lazyConnect: false,  // Connect immediately but handle errors
        });

        this.client.on('error', (err) => {
            console.error('[Redis] Connection error:', err.message);
        });
    }

    async get(key: string): Promise<string | null> {
        return this.client.get(key);
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if (ttlSeconds !== undefined && ttlSeconds > 0) {
            await this.client.set(key, value, 'EX', ttlSeconds);
        } else {
            await this.client.set(key, value);
        }
    }

    async disconnect(): Promise<void> {
        await this.client.quit();
    }

    async ping(): Promise<boolean> {
        try {
            const result = await this.client.ping();
            return result === 'PONG';
        } catch {
            return false;
        }
    }
}
