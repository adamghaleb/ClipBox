/**
 * In-memory sliding window rate limiter for Next.js middleware.
 *
 * Uses a fixed-window approach keyed by IP address. A background cleanup
 * interval runs every 60s to evict expired entries and prevent memory leaks.
 *
 * This runs in the Edge Runtime (middleware), so no Node-only APIs are used.
 */

type RateLimitConfig = {
  /** Time window in milliseconds */
  windowMs: number;
  /** Maximum requests allowed per window */
  maxRequests: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitResult = {
  limited: boolean;
  remaining: number;
  resetAt: number;
};

/** Preset rate limit configurations */
export const RATE_LIMITS = {
  /** 100 req/min for general API routes */
  api: { windowMs: 60_000, maxRequests: 100 },
  /** 5 req/min for auth endpoints (login, register) */
  auth: { windowMs: 60_000, maxRequests: 5 },
  /** 10 req/min for video submissions */
  submission: { windowMs: 60_000, maxRequests: 10 },
  /** 3 req/min for withdrawal requests */
  withdrawal: { windowMs: 60_000, maxRequests: 3 },
} as const satisfies Record<string, RateLimitConfig>;

/**
 * Creates a rate limiter instance with its own isolated store and cleanup.
 *
 * Each limiter maintains a `Map<string, RateLimitEntry>` keyed by identifier
 * (typically an IP address). Expired entries are swept every 60 seconds.
 */
export function createRateLimiter(config: RateLimitConfig) {
  const store = new Map<string, RateLimitEntry>();

  // Periodic cleanup to prevent memory leaks from expired entries.
  // The interval is unref'd where possible so it doesn't keep the process alive.
  const CLEANUP_INTERVAL_MS = 60_000;
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
      if (now >= entry.resetAt) {
        store.delete(key);
      }
    }
  }, CLEANUP_INTERVAL_MS);

  // Allow the process to exit even if the interval is still scheduled.
  // `unref` is available in Node but not in all Edge runtimes, so guard it.
  if (typeof cleanupTimer === "object" && "unref" in cleanupTimer) {
    (cleanupTimer as NodeJS.Timeout).unref();
  }

  /**
   * Check whether the given key has exceeded the rate limit.
   * If the window has expired the counter resets automatically.
   */
  function check(key: string): RateLimitResult {
    const now = Date.now();
    const existing = store.get(key);

    // Window expired or first request -- start a new window.
    if (!existing || now >= existing.resetAt) {
      const entry: RateLimitEntry = {
        count: 1,
        resetAt: now + config.windowMs,
      };
      store.set(key, entry);
      return {
        limited: false,
        remaining: config.maxRequests - 1,
        resetAt: entry.resetAt,
      };
    }

    // Within the current window -- increment.
    existing.count += 1;

    if (existing.count > config.maxRequests) {
      return {
        limited: true,
        remaining: 0,
        resetAt: existing.resetAt,
      };
    }

    return {
      limited: false,
      remaining: config.maxRequests - existing.count,
      resetAt: existing.resetAt,
    };
  }

  /** Manually clear all entries (useful for tests). */
  function reset() {
    store.clear();
  }

  /** Stop the background cleanup timer (useful for tests). */
  function destroy() {
    clearInterval(cleanupTimer);
    store.clear();
  }

  /** Expose the internal store size for testing / observability. */
  function size() {
    return store.size;
  }

  return { check, reset, destroy, size };
}

// ── Singleton limiters used by middleware ──────────────────────────
// These are module-level singletons so the state persists across
// requests within the same Edge Runtime isolate.

export const apiLimiter = createRateLimiter(RATE_LIMITS.api);
export const authLimiter = createRateLimiter(RATE_LIMITS.auth);
export const submissionLimiter = createRateLimiter(RATE_LIMITS.submission);
export const withdrawalLimiter = createRateLimiter(RATE_LIMITS.withdrawal);
