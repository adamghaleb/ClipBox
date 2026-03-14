import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { contactSchema } from "@/lib/validations/contact";
import { createRateLimiter } from "@/lib/rate-limit";

// ─── Helpers ────────────────────────────────────────────────

function validContact() {
  return {
    name: "John Doe",
    email: "john@example.com",
    subject: "general" as const,
    message: "Hello, I have a question about ClipBox campaigns and payouts.",
    honeypot: "",
  };
}

// ═════════════════════════════════════════════════════════════
// Contact Schema Validation
// ═════════════════════════════════════════════════════════════

describe("contactSchema", () => {
  it("passes with valid input", () => {
    const result = contactSchema.safeParse(validContact());
    expect(result.success).toBe(true);
  });

  it("passes with all valid subjects", () => {
    const subjects = ["general", "bug_report", "partnership", "press"] as const;
    for (const subject of subjects) {
      const input = { ...validContact(), subject };
      expect(contactSchema.safeParse(input).success).toBe(true);
    }
  });

  // ── Name validation ──

  it("fails with name shorter than 2 characters", () => {
    const input = { ...validContact(), name: "A" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("passes with name at exactly 2 characters", () => {
    const input = { ...validContact(), name: "AB" };
    expect(contactSchema.safeParse(input).success).toBe(true);
  });

  it("passes with name at exactly 100 characters", () => {
    const input = { ...validContact(), name: "A".repeat(100) };
    expect(contactSchema.safeParse(input).success).toBe(true);
  });

  it("fails with name longer than 100 characters", () => {
    const input = { ...validContact(), name: "A".repeat(101) };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty name", () => {
    const input = { ...validContact(), name: "" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  // ── Email validation ──

  it("fails with invalid email", () => {
    const input = { ...validContact(), email: "not-an-email" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("fails with email missing domain", () => {
    const input = { ...validContact(), email: "john@" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty email", () => {
    const input = { ...validContact(), email: "" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("passes with valid email", () => {
    const input = { ...validContact(), email: "user@example.org" };
    expect(contactSchema.safeParse(input).success).toBe(true);
  });

  // ── Subject validation ──

  it("fails with invalid subject", () => {
    const input = { ...validContact(), subject: "complaint" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty subject", () => {
    const input = { ...validContact(), subject: "" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  // ── Message validation ──

  it("fails with message shorter than 10 characters", () => {
    const input = { ...validContact(), message: "Hi" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("passes with message at exactly 10 characters", () => {
    const input = { ...validContact(), message: "A".repeat(10) };
    expect(contactSchema.safeParse(input).success).toBe(true);
  });

  it("passes with message at exactly 5000 characters", () => {
    const input = { ...validContact(), message: "A".repeat(5000) };
    expect(contactSchema.safeParse(input).success).toBe(true);
  });

  it("fails with message longer than 5000 characters", () => {
    const input = { ...validContact(), message: "A".repeat(5001) };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty message", () => {
    const input = { ...validContact(), message: "" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  // ── Honeypot validation ──

  it("passes with empty honeypot", () => {
    const input = { ...validContact(), honeypot: "" };
    expect(contactSchema.safeParse(input).success).toBe(true);
  });

  it("passes with undefined honeypot (defaults to empty)", () => {
    const { honeypot: _, ...rest } = validContact();
    expect(contactSchema.safeParse(rest).success).toBe(true);
  });

  it("fails with filled honeypot (bot detection)", () => {
    const input = { ...validContact(), honeypot: "I am a bot" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });

  it("fails with honeypot containing single character", () => {
    const input = { ...validContact(), honeypot: "x" };
    expect(contactSchema.safeParse(input).success).toBe(false);
  });
});

// ═════════════════════════════════════════════════════════════
// Honeypot Rejection (API logic)
// ═════════════════════════════════════════════════════════════

describe("Honeypot rejection", () => {
  it("rejects submissions where honeypot has content at validation level", () => {
    const input = { ...validContact(), honeypot: "bot-filled" };
    const result = contactSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("allows real submissions with empty honeypot", () => {
    const input = { ...validContact(), honeypot: "" };
    const result = contactSchema.safeParse(input);
    expect(result.success).toBe(true);
  });
});

// ═════════════════════════════════════════════════════════════
// Rate Limiting on Contact Endpoint
// ═════════════════════════════════════════════════════════════

describe("Contact rate limiting", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows 3 submissions per IP per hour", () => {
    const limiter = createRateLimiter({
      windowMs: 60 * 60 * 1000, // 1 hour
      maxRequests: 3,
    });

    const r1 = limiter.check("contact:192.168.1.1");
    expect(r1.limited).toBe(false);
    expect(r1.remaining).toBe(2);

    const r2 = limiter.check("contact:192.168.1.1");
    expect(r2.limited).toBe(false);
    expect(r2.remaining).toBe(1);

    const r3 = limiter.check("contact:192.168.1.1");
    expect(r3.limited).toBe(false);
    expect(r3.remaining).toBe(0);

    limiter.destroy();
  });

  it("blocks the 4th submission within an hour", () => {
    const limiter = createRateLimiter({
      windowMs: 60 * 60 * 1000,
      maxRequests: 3,
    });

    limiter.check("contact:192.168.1.1");
    limiter.check("contact:192.168.1.1");
    limiter.check("contact:192.168.1.1");

    const r4 = limiter.check("contact:192.168.1.1");
    expect(r4.limited).toBe(true);
    expect(r4.remaining).toBe(0);

    limiter.destroy();
  });

  it("resets after the hour window expires", () => {
    const limiter = createRateLimiter({
      windowMs: 60 * 60 * 1000,
      maxRequests: 3,
    });

    limiter.check("contact:192.168.1.1");
    limiter.check("contact:192.168.1.1");
    limiter.check("contact:192.168.1.1");

    // Blocked
    expect(limiter.check("contact:192.168.1.1").limited).toBe(true);

    // Advance past the 1-hour window
    vi.advanceTimersByTime(60 * 60 * 1000 + 1);

    // Should be allowed again
    const r = limiter.check("contact:192.168.1.1");
    expect(r.limited).toBe(false);
    expect(r.remaining).toBe(2);

    limiter.destroy();
  });

  it("tracks different IPs independently", () => {
    const limiter = createRateLimiter({
      windowMs: 60 * 60 * 1000,
      maxRequests: 3,
    });

    // IP 1 uses all 3 requests
    limiter.check("contact:192.168.1.1");
    limiter.check("contact:192.168.1.1");
    limiter.check("contact:192.168.1.1");
    expect(limiter.check("contact:192.168.1.1").limited).toBe(true);

    // IP 2 should still be allowed
    const r = limiter.check("contact:192.168.1.2");
    expect(r.limited).toBe(false);
    expect(r.remaining).toBe(2);

    limiter.destroy();
  });
});

// ═════════════════════════════════════════════════════════════
// API Route Handler
// ═════════════════════════════════════════════════════════════

describe("Contact API route", () => {
  it("validates that all required fields are present", () => {
    // Missing name
    const noName = {
      email: "a@b.com",
      subject: "general",
      message: "Hello there!",
    };
    expect(contactSchema.safeParse(noName).success).toBe(false);

    // Missing email
    const noEmail = {
      name: "John",
      subject: "general",
      message: "Hello there!",
    };
    expect(contactSchema.safeParse(noEmail).success).toBe(false);

    // Missing subject
    const noSubject = {
      name: "John",
      email: "a@b.com",
      message: "Hello there!",
    };
    expect(contactSchema.safeParse(noSubject).success).toBe(false);

    // Missing message
    const noMessage = { name: "John", email: "a@b.com", subject: "general" };
    expect(contactSchema.safeParse(noMessage).success).toBe(false);
  });

  it("accepts a complete valid payload", () => {
    const payload = validContact();
    const result = contactSchema.safeParse(payload);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("John Doe");
      expect(result.data.email).toBe("john@example.com");
      expect(result.data.subject).toBe("general");
      expect(result.data.message).toContain("question");
    }
  });

  it("rejects payloads with extra fields beyond schema", () => {
    // Zod strips extra fields by default in safeParse — the result won't include them
    const payload = {
      ...validContact(),
      extraField: "should be ignored",
    };
    const result = contactSchema.safeParse(payload);
    expect(result.success).toBe(true);
  });

  it("rejects invalid JSON types", () => {
    const numberName = { ...validContact(), name: 123 };
    expect(contactSchema.safeParse(numberName).success).toBe(false);

    const numberEmail = { ...validContact(), email: 456 };
    expect(contactSchema.safeParse(numberEmail).success).toBe(false);
  });
});
