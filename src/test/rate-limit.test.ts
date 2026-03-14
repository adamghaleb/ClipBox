import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRateLimiter, RATE_LIMITS } from "@/lib/rate-limit";

describe("createRateLimiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ── Basic pass / block behaviour ──────────────────────────────

  it("allows requests within the limit", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 3 });

    const r1 = limiter.check("ip-1");
    expect(r1.limited).toBe(false);
    expect(r1.remaining).toBe(2);

    const r2 = limiter.check("ip-1");
    expect(r2.limited).toBe(false);
    expect(r2.remaining).toBe(1);

    const r3 = limiter.check("ip-1");
    expect(r3.limited).toBe(false);
    expect(r3.remaining).toBe(0);

    limiter.destroy();
  });

  it("blocks requests that exceed the limit", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });

    limiter.check("ip-1"); // 1st
    limiter.check("ip-1"); // 2nd (at limit)

    const r3 = limiter.check("ip-1"); // 3rd -- over limit
    expect(r3.limited).toBe(true);
    expect(r3.remaining).toBe(0);

    // Subsequent requests stay blocked
    const r4 = limiter.check("ip-1");
    expect(r4.limited).toBe(true);

    limiter.destroy();
  });

  // ── Window reset ──────────────────────────────────────────────

  it("resets the counter after the time window expires", () => {
    const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 1 });

    const r1 = limiter.check("ip-1");
    expect(r1.limited).toBe(false);

    const r2 = limiter.check("ip-1");
    expect(r2.limited).toBe(true);

    // Fast-forward past the window
    vi.advanceTimersByTime(10_001);

    const r3 = limiter.check("ip-1");
    expect(r3.limited).toBe(false);
    expect(r3.remaining).toBe(0); // maxRequests - 1 = 0

    limiter.destroy();
  });

  // ── Independent keys ──────────────────────────────────────────

  it("tracks different keys independently", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 1 });

    const a = limiter.check("ip-a");
    expect(a.limited).toBe(false);

    const b = limiter.check("ip-b");
    expect(b.limited).toBe(false);

    // ip-a is now over limit, ip-b is not
    const a2 = limiter.check("ip-a");
    expect(a2.limited).toBe(true);

    // ip-b's second request also hits the limit (maxRequests=1)
    const b2 = limiter.check("ip-b");
    expect(b2.limited).toBe(true);

    limiter.destroy();
  });

  // ── resetAt value ─────────────────────────────────────────────

  it("returns a resetAt timestamp in the future", () => {
    const now = Date.now();
    const limiter = createRateLimiter({ windowMs: 30_000, maxRequests: 5 });

    const result = limiter.check("ip-1");
    expect(result.resetAt).toBeGreaterThanOrEqual(now + 30_000);

    limiter.destroy();
  });

  // ── Different configs ─────────────────────────────────────────

  it("respects different window and limit configurations", () => {
    const strict = createRateLimiter({ windowMs: 5_000, maxRequests: 1 });
    const lenient = createRateLimiter({ windowMs: 5_000, maxRequests: 100 });

    strict.check("ip-1");
    expect(strict.check("ip-1").limited).toBe(true);

    // Lenient should still have plenty of headroom
    for (let i = 0; i < 50; i++) {
      lenient.check("ip-1");
    }
    expect(lenient.check("ip-1").limited).toBe(false);

    strict.destroy();
    lenient.destroy();
  });

  // ── Cleanup ───────────────────────────────────────────────────

  it("removes expired entries during cleanup interval", () => {
    const limiter = createRateLimiter({ windowMs: 5_000, maxRequests: 10 });

    limiter.check("ip-1");
    limiter.check("ip-2");
    expect(limiter.size()).toBe(2);

    // Fast-forward past the window + cleanup interval (60s)
    vi.advanceTimersByTime(65_000);

    // After cleanup, expired entries should be gone
    expect(limiter.size()).toBe(0);

    limiter.destroy();
  });

  it("keeps entries that have not yet expired during cleanup", () => {
    const limiter = createRateLimiter({ windowMs: 120_000, maxRequests: 10 });

    limiter.check("ip-long-window");
    expect(limiter.size()).toBe(1);

    // Advance past the 60s cleanup interval but within the 120s window
    vi.advanceTimersByTime(61_000);

    // Entry should still be present -- its window hasn't expired
    expect(limiter.size()).toBe(1);

    limiter.destroy();
  });

  // ── Manual reset ──────────────────────────────────────────────

  it("reset() clears all entries", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 5 });

    limiter.check("ip-1");
    limiter.check("ip-2");
    expect(limiter.size()).toBe(2);

    limiter.reset();
    expect(limiter.size()).toBe(0);

    // After reset, the same IP can make requests again
    const result = limiter.check("ip-1");
    expect(result.limited).toBe(false);
    expect(result.remaining).toBe(4);

    limiter.destroy();
  });

  // ── Preset configs ────────────────────────────────────────────

  describe("RATE_LIMITS presets", () => {
    it("has correct values for api preset", () => {
      expect(RATE_LIMITS.api).toEqual({
        windowMs: 60_000,
        maxRequests: 100,
      });
    });

    it("has correct values for auth preset", () => {
      expect(RATE_LIMITS.auth).toEqual({
        windowMs: 60_000,
        maxRequests: 5,
      });
    });

    it("has correct values for submission preset", () => {
      expect(RATE_LIMITS.submission).toEqual({
        windowMs: 60_000,
        maxRequests: 10,
      });
    });

    it("has correct values for withdrawal preset", () => {
      expect(RATE_LIMITS.withdrawal).toEqual({
        windowMs: 60_000,
        maxRequests: 3,
      });
    });
  });
});
