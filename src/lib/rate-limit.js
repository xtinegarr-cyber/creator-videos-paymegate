// Simple in-memory rate limiter. Good enough for a single Coolify instance.
const buckets = new Map();

export function allow(key, maxPerWindow = 10, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const bucket = buckets.get(key) || { count: 0, reset: now + windowMs };
  if (now > bucket.reset) {
    bucket.count = 0;
    bucket.reset = now + windowMs;
  }
  bucket.count++;
  buckets.set(key, bucket);
  return bucket.count <= maxPerWindow;
}
