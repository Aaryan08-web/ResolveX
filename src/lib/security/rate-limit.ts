
interface RateLimitEntry {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const CLEANUP_INTERVAL_MS = 5 * 60_000;
let lastCleanup = Date.now();

/**
 * Removes expired entries periodically to prevent unbounded memory growth.
 */
function cleanupExpiredEntries(now: number): void {
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;

  for (const [key, entry] of rateLimitStore) {
    if (entry.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  }

  lastCleanup = now;
}

/**
 * In-memory sliding-window rate limiter for server-side inference routes.
 */
export function checkRateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  if (!key.trim()) {
    throw new Error("Rate limit key must not be empty.");
  }

  if (!Number.isInteger(maxRequests) || maxRequests < 1) {
    throw new Error("maxRequests must be a positive integer.");
  }

  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new Error("windowMs must be a positive number.");
  }

  const now = Date.now();
  const cutoff = now - windowMs;

  cleanupExpiredEntries(now);

  const entry = rateLimitStore.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((timestamp) => timestamp > cutoff);

  if (entry.timestamps.length >= maxRequests) {
    rateLimitStore.set(key, entry);
    return { allowed: false, remaining: 0 };
  }

  entry.timestamps.push(now);
  rateLimitStore.set(key, entry);

  return {
    allowed: true,
    remaining: maxRequests - entry.timestamps.length,
  };
}
