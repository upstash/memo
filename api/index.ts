import { Hono } from "hono";
import { Ratelimit } from "@upstash/ratelimit";
import { nanoid } from "nanoid";
import { createStorageAdapter, UpstashAdapter } from "../src/storage/index.js";

const { adapter: storage, provider } = createStorageAdapter();

// Rate limiting only available with Upstash (requires their Redis client)
const ratelimit =
  provider === "upstash" && storage instanceof UpstashAdapter
    ? new Ratelimit({
      redis: storage.client,
      limiter: Ratelimit.slidingWindow(60, "1 m"),
    })
    : null;

const app = new Hono().basePath("/api");

// Rate limit middleware
app.use(async (c, next) => {
  if (!ratelimit) return next(); // Skip if not available (standard Redis)
  const ip = c.req.header("x-forwarded-for")?.split(",")[0] || "anonymous";
  const { success, remaining } = await ratelimit.limit(ip);
  c.header("X-RateLimit-Remaining", remaining.toString());
  if (!success) {
    return c.json({ error: "Rate limit exceeded" }, 429);
  }
  return next();
});

// Accept id from query params, path, or body
app.all("/get/:id?", async (c) => {
  let id = c.req.param("id") || c.req.query("id");

  // Try body if not in query/path
  if (!id) {
    try {
      const body = await c.req.json();
      id = body.id;
    } catch {
      // No body or invalid JSON
    }
  }

  if (!id) {
    return c.json({ error: "Missing id parameter" }, 400);
  }
  const summary = await storage.get(id);
  if (!summary) {
    return c.json({ error: "Summary not found" }, 404);
  }
  // Storage adapter normalizes to string
  return c.json({ summary });
});

app.post("/set", async (c) => {
  const body = await c.req.json();
  // Accept summary, context, or data field
  const summary = body.summary || body.context || body.data;
  if (!summary) {
    return c.json({ error: "Missing summary/context/data field" }, 400);
  }
  const ttlMins = body.ttlMins || 1440; // 24 hours
  const id = nanoid();
  await storage.set(id, summary, ttlMins * 60);
  return c.json({ id, message: "Data received" });
});

export default app;
