import { UpstashAdapter } from "./upstash.js";
import { RedisAdapter } from "./redis.js";
import type { StorageAdapter } from "./types.js";

export type { StorageAdapter } from "./types.js";
export { UpstashAdapter } from "./upstash.js";
export { RedisAdapter } from "./redis.js";

export type RedisProvider = "upstash" | "redis";

/**
 * Creates a storage adapter based on environment configuration.
 * 
 * Detection order:
 * 1. REDIS_URL → Standard Redis adapter (explicit opt-in)
 * 2. UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN → Upstash adapter (default)
 * 
 * @returns The storage adapter and detected provider type
 * @throws Error if no valid Redis configuration is found
 */
export function createStorageAdapter(): { adapter: StorageAdapter; provider: RedisProvider } {
    // Check for standard Redis first (explicit opt-in)
    if (process.env.REDIS_URL) {
        return {
            adapter: new RedisAdapter(process.env.REDIS_URL),
            provider: "redis",
        };
    }

    // Default to Upstash (backward compatible)
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
        return {
            adapter: new UpstashAdapter(
                process.env.UPSTASH_REDIS_REST_URL,
                process.env.UPSTASH_REDIS_REST_TOKEN
            ),
            provider: "upstash",
        };
    }

    throw new Error(
        "Redis configuration missing. Set either:\n" +
        "  - UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (for Upstash/Vercel KV)\n" +
        "  - REDIS_URL (for standard Redis, DragonflyDB, KeyDB, etc.)"
    );
}
