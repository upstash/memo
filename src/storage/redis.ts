import { Redis } from "ioredis";
import type { StorageAdapter } from "./types.js";

/**
 * Storage adapter for standard Redis using the Redis wire protocol (TCP)
 * Compatible with: Redis, DragonflyDB, KeyDB, Valkey, and any Redis-compatible service
 */
export class RedisAdapter implements StorageAdapter {
    private client: Redis;

    constructor(url: string) {
        this.client = new Redis(url);
    }

    async get(key: string): Promise<string | null> {
        return this.client.get(key);
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if (ttlSeconds) {
            await this.client.setex(key, ttlSeconds, value);
        } else {
            await this.client.set(key, value);
        }
    }

    async disconnect(): Promise<void> {
        await this.client.quit();
    }
}
