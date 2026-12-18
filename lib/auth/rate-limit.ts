/**
 * Fixed-window in-memory rate limiter.
 *
 * Adequate for a single-instance deployment; in a multi-instance setup swap
 * this for a shared store (Redis) behind the same function signature.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export function rateLimitMessage(): string {
  return "Too many attempts. Please wait a minute and try again.";
}

/** Test helper: clear all buckets. */
export function resetRateLimits(): void {
  buckets.clear();
}
