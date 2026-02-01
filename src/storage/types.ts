export interface StorageAdapter {
    /**
     * Retrieve a value by key
     * @returns The stored value, or null if not found
     */
    get(key: string): Promise<string | null>;

    /**
     * Store a value with optional TTL
     * @param key - The storage key
     * @param value - The value to store
     * @param ttlSeconds - Optional time-to-live in seconds
     */
    set(key: string, value: string, ttlSeconds?: number): Promise<void>;

    /**
     * Gracefully close the connection (for TCP-based clients)
     */
    disconnect?(): Promise<void>;

    /**
     * Health check - returns true if connected
     */
    ping?(): Promise<boolean>;
}
