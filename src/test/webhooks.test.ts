/**
 * Tests for Stripe webhook handler functions.
 *
 * Mocks the admin Supabase client and verifies that each handler
 * reads/writes the correct tables with the correct data.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import type Stripe from "stripe";

// ── Mock Supabase admin client ──────────────────────────────
// Track calls so we can assert on them
const mockUpdate = vi.fn();
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockSingle = vi.fn();

function resetChain() {
  // Each method returns a chainable object
  mockUpdate.mockImplementation(() => ({ eq: mockEq }));
  mockSelect.mockImplementation(() => ({ eq: mockEq }));
  mockEq.mockImplementation(() => ({ eq: mockEq, single: mockSingle }));
  mockSingle.mockImplementation(() =>
    Promise.resolve({ data: null, error: null }),
  );
}

const mockFrom = vi.fn(() => ({
  update: mockUpdate,
  select: mockSelect,
}));

vi.mock("@/lib/stripe/admin-client", () => ({
  getAdminClient: () => ({ from: mockFrom }),
}));

// Mock withSupabaseRetry to just execute the function directly
vi.mock("@/lib/retry", () => ({
  withSupabaseRetry: async (fn: () => Promise<unknown>) => {
    const result = (await fn()) as {
      data: unknown;
      error: { message: string } | null;
    };
    if (result.error) throw result.error;
    return result.data;
  },
}));

// Import handlers after mocks are registered
import {
  handlePaymentIntentSucceeded,
  handlePayoutPaid,
  handleAccountUpdated,
} from "@/lib/stripe/webhook-handlers";

// ── Helpers ─────────────────────────────────────────────────

function makeEvent(
  type: string,
  dataObject: Record<string, unknown>,
): Stripe.Event {
  return {
    type,
    data: { object: dataObject },
  } as unknown as Stripe.Event;
}

// ── Reset mocks between tests ───────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
  resetChain();
});

// ═════════════════════════════════════════════════════════════
// Tests
// ═════════════════════════════════════════════════════════════

describe("handlePaymentIntentSucceeded", () => {
  it("increments campaign total_deposited by the payment amount", async () => {
    // Mock the select to return current total
    mockSingle.mockResolvedValueOnce({
      data: { total_deposited: 500 },
      error: null,
    });

    // Mock the update to succeed
    mockEq.mockImplementation(() => ({
      eq: mockEq,
      single: mockSingle,
    }));

    const event = makeEvent("payment_intent.succeeded", {
      id: "pi_123",
      amount: 25000, // $250.00 in cents
      metadata: { campaignId: "campaign-abc" },
    });

    await handlePaymentIntentSucceeded(event);

    // Should query campaigns table twice: once for select, once for update
    expect(mockFrom).toHaveBeenCalledWith("campaigns");

    // First call: select to get current total
    expect(mockSelect).toHaveBeenCalledWith("total_deposited");

    // Second call: update with incremented total (500 + 250 = 750)
    expect(mockUpdate).toHaveBeenCalledWith({ total_deposited: 750 });
  });

  it("logs and returns early when campaignId is missing from metadata", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const event = makeEvent("payment_intent.succeeded", {
      id: "pi_no_meta",
      amount: 10000,
      metadata: {},
    });

    await handlePaymentIntentSucceeded(event);

    expect(consoleSpy).toHaveBeenCalledWith(
      "[handlePaymentIntentSucceeded]",
      "missing campaignId in metadata for pi_no_meta",
    );
    // Should NOT have called from() since we returned early
    expect(mockFrom).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("propagates Supabase errors from the select query", async () => {
    mockSingle.mockResolvedValueOnce({
      data: null,
      error: { message: "Campaign not found", status: 404 },
    });

    const event = makeEvent("payment_intent.succeeded", {
      id: "pi_err",
      amount: 5000,
      metadata: { campaignId: "nonexistent" },
    });

    await expect(handlePaymentIntentSucceeded(event)).rejects.toEqual({
      message: "Campaign not found",
      status: 404,
    });
  });
});

describe("handlePayoutPaid", () => {
  it("updates payout status to completed", async () => {
    // Mock update chain to succeed
    mockEq.mockImplementation(() => ({
      eq: () => Promise.resolve({ data: null, error: null }),
      single: mockSingle,
    }));

    const event = makeEvent("payout.paid", {
      id: "po_123",
      metadata: { userId: "user-42", payoutId: "payout-99" },
    });

    await handlePayoutPaid(event);

    expect(mockFrom).toHaveBeenCalledWith("payouts");
    expect(mockUpdate).toHaveBeenCalledWith({ status: "completed" });
  });

  it("logs and returns early when userId is missing from metadata", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const event = makeEvent("payout.paid", {
      id: "po_no_user",
      metadata: { payoutId: "payout-99" },
    });

    await handlePayoutPaid(event);

    expect(consoleSpy).toHaveBeenCalledWith(
      "[handlePayoutPaid]",
      "missing userId or payoutId in metadata for po_no_user",
    );
    expect(mockFrom).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("logs and returns early when payoutId is missing from metadata", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const event = makeEvent("payout.paid", {
      id: "po_no_payout",
      metadata: { userId: "user-42" },
    });

    await handlePayoutPaid(event);

    expect(consoleSpy).toHaveBeenCalledWith(
      "[handlePayoutPaid]",
      "missing userId or payoutId in metadata for po_no_payout",
    );
    expect(mockFrom).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it("propagates Supabase errors from the update", async () => {
    mockEq.mockImplementation(() => ({
      eq: () =>
        Promise.resolve({
          data: null,
          error: { message: "DB error", status: 500 },
        }),
    }));

    const event = makeEvent("payout.paid", {
      id: "po_err",
      metadata: { userId: "user-42", payoutId: "payout-99" },
    });

    await expect(handlePayoutPaid(event)).rejects.toEqual({
      message: "DB error",
      status: 500,
    });
  });
});

describe("handleAccountUpdated", () => {
  it("sets stripe_connected=true when charges_enabled is true", async () => {
    mockEq.mockImplementation(() =>
      Promise.resolve({ data: null, error: null }),
    );

    const event = makeEvent("account.updated", {
      id: "acct_abc",
      charges_enabled: true,
    });

    await handleAccountUpdated(event);

    expect(mockFrom).toHaveBeenCalledWith("profiles");
    expect(mockUpdate).toHaveBeenCalledWith({ stripe_connected: true });
  });

  it("sets stripe_connected=false when charges_enabled is false", async () => {
    mockEq.mockImplementation(() =>
      Promise.resolve({ data: null, error: null }),
    );

    const event = makeEvent("account.updated", {
      id: "acct_xyz",
      charges_enabled: false,
    });

    await handleAccountUpdated(event);

    expect(mockUpdate).toHaveBeenCalledWith({ stripe_connected: false });
  });

  it("defaults stripe_connected to false when charges_enabled is undefined", async () => {
    mockEq.mockImplementation(() =>
      Promise.resolve({ data: null, error: null }),
    );

    const event = makeEvent("account.updated", {
      id: "acct_no_charges",
    });

    await handleAccountUpdated(event);

    expect(mockUpdate).toHaveBeenCalledWith({ stripe_connected: false });
  });

  it("propagates Supabase errors from the update", async () => {
    mockEq.mockImplementation(() =>
      Promise.resolve({
        data: null,
        error: { message: "Profile not found", status: 404 },
      }),
    );

    const event = makeEvent("account.updated", {
      id: "acct_err",
      charges_enabled: true,
    });

    await expect(handleAccountUpdated(event)).rejects.toEqual({
      message: "Profile not found",
      status: 404,
    });
  });
});
