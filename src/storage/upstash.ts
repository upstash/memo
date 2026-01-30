import { Redis } from "@upstash/redis";
import type { StorageAdapter } from "./types.js";

/**
 * Storage adapter for Upstash Redis (HTTP REST API)
 * Also compatible with Vercel KV (which uses Upstash under the hood)
 */
export class UpstashAdapter implements StorageAdapter {
    /** Exposed for @upstash/ratelimit compatibility */
    public readonly client: Redis;

    constructor(url: string, token: string) {
        this.client = new Redis({ url, token });
    }

    async get(key: string): Promise<string | null> {
        const value = await this.client.get(key);
        if (value === null) return null;
        // Upstash auto-parses JSON, normalize to string
        return typeof value === "string" ? value : JSON.stringify(value);
    }

    async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if (ttlSeconds !== undefined && ttlSeconds > 0) {
            await this.client.set(key, value, { ex: ttlSeconds });
        } else {
            await this.client.set(key, value);
        }
    }

    async disconnect(): Promise<void> {
        // Upstash uses HTTP, no persistent connection to close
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
