// Lightweight in-memory rate limiter for server actions.
//
// NOTE: this only limits requests within a single Node process — it resets
// on redeploy/restart and does NOT share state across multiple app
// instances (horizontally-scaled containers, or true serverless functions
// that spin up separate processes per invocation). That's an acceptable
// interim mitigation against naive scripted brute-forcing for a
// single-instance deployment (which the SSH-challenge infra requirement
// already pushes this app toward — see explanation.md). If TechHunt ever
// runs on multiple concurrent app instances, replace this with a shared
// store (e.g. Upstash/Redis) instead.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Sweep expired buckets periodically so this map doesn't grow unbounded
// over the lifetime of a multi-hour live event.
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;
const sweepTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, SWEEP_INTERVAL_MS);
// Don't let this timer keep the process alive on its own (no-op outside Node).
sweepTimer.unref?.();

/**
 * Fixed-window rate limiter. Returns whether the call identified by `key`
 * is allowed to proceed right now, given at most `limit` calls per
 * `windowMs` milliseconds.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; retryAfterMs: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}
