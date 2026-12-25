import { HttpError } from './httpUtils.js';

export function createRateLimiter({ windowMs = 60_000, maxRequests = 60, name = 'default' } = {}) {
  const buckets = new Map();

  // Periodic cleanup to avoid unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of buckets.entries()) {
      const kept = timestamps.filter((t) => now - t < windowMs);
      if (kept.length === 0) buckets.delete(key);
      else buckets.set(key, kept);
    }
  }, Math.max(windowMs, 30_000));
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  return function check(key) {
    const now = Date.now();
    const list = (buckets.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= maxRequests) {
      throw new HttpError(
        429,
        `Rate limit exceeded (${name}). Please wait and try again.`,
        'RATE_LIMITED'
      );
    }
    list.push(now);
    buckets.set(key, list);
  };
}
