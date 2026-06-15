/**
 * In-memory sliding-window rate limiter.
 *
 * Per-instance only (not durable across Vercel function instances) — best
 * effort to prevent runaway loops in client code. Swap for `@upstash/ratelimit`
 * when a cross-instance budget becomes important. Mirrors the helpers in
 * `app/api/prm/_rate-limit.ts` and `app/api/blog/subscribe/route.ts`.
 */
const buckets = new Map<string, number[]>();

interface RateLimitResult {
  ok: boolean;
  /** Hits inside the active window after this call (or at the limit when blocked). */
  count: number;
}

/**
 * Allow up to `max` calls per `windowMs` for the given key.
 * Returns `{ ok: false }` when the limit is exceeded.
 */
export function rateLimit(
  key: string,
  max: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const recent = buckets.get(key)?.filter((t) => now - t < windowMs) ?? [];
  if (recent.length >= max) {
    buckets.set(key, recent);
    return { ok: false, count: recent.length };
  }
  recent.push(now);
  buckets.set(key, recent);
  return { ok: true, count: recent.length };
}
