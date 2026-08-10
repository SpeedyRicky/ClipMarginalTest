// ClipNoter server — minimal in-memory rate limiter.
// The old AI proxy had zero rate limiting, so anyone who found the
// URL could hammer /summarize and burn through the OpenAI key with no
// cost control. Dependency-free (a Map, not Redis) for a single
// server instance — swap for Redis/Upstash if you scale past one.

function createRateLimiter({ windowMs = 60_000, max = 20 } = {}) {
  const hits = new Map(); // key -> [timestamps]

  function keyFor(req) {
    return req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";
  }

  return function rateLimit(req, res, next) {
    const key = keyFor(req);
    const now = Date.now();
    const windowStart = now - windowMs;
    const recent = (hits.get(key) || []).filter((t) => t > windowStart);

    if (recent.length >= max) {
      res.status(429).json({ error: "Too many requests. Please slow down." });
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

module.exports = createRateLimiter;
