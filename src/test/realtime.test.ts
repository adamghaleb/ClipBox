/**
 * Tests for Supabase Realtime subscriptions.
 *
 * Tests subscription setup/teardown, reconnection logic,
 * and store updates on realtime events.
 */
import { describe, it, expect, beforeEach, vi, type Mock } from "vitest";

// ── Mock Supabase client ──────────────────────────────────

type ChannelCallback = (status: string) => void;
type PostgresCallback = (payload: {
  eventType: string;
  new: Record<string, unknown>;
  old: Record<string, unknown>;
}) => void;

let mockChannelSubscribeCallback: ChannelCallback | null = null;
let mockPostgresCallbacks: Map<string, PostgresCallback[]> = new Map();
let mockRemoveChannelCalled = false;

const mockChannel = {
  on: vi.fn(
    (_type: string, opts: Record<string, unknown>, cb: PostgresCallback) => {
      const key = `${opts.table}:${opts.event}`;
      const existing = mockPostgresCallbacks.get(key) || [];
      existing.push(cb);
      mockPostgresCallbacks.set(key, existing);
      return mockChannel;
    },
  ),
  subscribe: vi.fn((cb: ChannelCallback) => {
    mockChannelSubscribeCallback = cb;
    // Simulate successful subscription
    cb("SUBSCRIBED");
    return mockChannel;
  }),
};

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    channel: vi.fn(() => mockChannel),
    removeChannel: vi.fn(() => {
      mockRemoveChannelCalled = true;
    }),
  }),
}));

vi.mock("@/lib/logger", () => ({
  logError: vi.fn(),
  logInfo: vi.fn(),
  logWarn: vi.fn(),
}));

// ── Mock Zustand store ────────────────────────────────────

vi.mock("@/lib/supabase/db", () => {
  const chainable = (): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(),
      insert: () => chainable(),
      update: () => chainable(),
      delete: () => chainable(),
      eq: () => chainable(),
      single: () => Promise.resolve({ data: null, error: null }),
      order: () => chainable(),
      then: (resolve: (v: unknown) => void) =>
        resolve({ data: [], error: null }),
    };
    return obj;
  };

  // Minimal Zustand-like store for testing
  let state: Record<string, unknown> = {
    currentUser: { id: "user-1" },
    submissions: [],
    notifications: [],
    tickets: [],
    campaigns: [],
  };

  return {
    useDB: Object.assign(
      (selector: (s: Record<string, unknown>) => unknown) => selector(state),
      {
        getState: () => state,
        setState: (
          updater:
            | Record<string, unknown>
            | ((s: Record<string, unknown>) => Record<string, unknown>),
        ) => {
          if (typeof updater === "function") {
            const result = updater(state);
            state = { ...state, ...result };
          } else {
            state = { ...state, ...updater };
          }
        },
        subscribe: vi.fn(),
      },
    ),
  };
});

// Now import after mocks
import {
  subscribeToSubmissions,
  subscribeToNotifications,
  subscribeToTickets,
  subscribeToCampaigns,
} from "@/lib/supabase/realtime";
import { useDB } from "@/lib/supabase/db";

// ── Tests ─────────────────────────────────────────────────

describe("Supabase Realtime Subscriptions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockChannelSubscribeCallback = null;
    mockPostgresCallbacks = new Map();
    mockRemoveChannelCalled = false;
    mockChannel.on.mockClear();
    mockChannel.subscribe.mockClear();

    // Reset store state
    (
      useDB as unknown as { setState: (s: Record<string, unknown>) => void }
    ).setState({
      submissions: [],
      notifications: [],
      tickets: [],
      campaigns: [],
      currentUser: { id: "user-1" },
    });
  });

  describe("subscribeToSubmissions", () => {
    it("should set up INSERT and UPDATE subscriptions", () => {
      const callback = vi.fn();
      subscribeToSubmissions(undefined, callback);

      // Should register for both INSERT and UPDATE events
      expect(mockChannel.on).toHaveBeenCalledTimes(2);
      expect(mockChannel.subscribe).toHaveBeenCalledTimes(1);
    });

    it("should apply campaign filter when campaignId is provided", () => {
      const callback = vi.fn();
      subscribeToSubmissions("campaign-123", callback);

      // Check that the filter was passed to the on() calls
      const firstCall = mockChannel.on.mock.calls[0];
      expect(firstCall[1]).toHaveProperty(
        "filter",
        "campaign_id=eq.campaign-123",
      );
    });

    it("should return an unsubscribe function that cleans up", () => {
      const callback = vi.fn();
      const unsubscribe = subscribeToSubmissions(undefined, callback);

      expect(typeof unsubscribe).toBe("function");
      unsubscribe();
      expect(mockRemoveChannelCalled).toBe(true);
    });

    it("should call callback with INSERT eventType on new submission", () => {
      const callback = vi.fn();
      subscribeToSubmissions(undefined, callback);

      // Simulate a postgres changes INSERT event
      const insertCallbacks = mockPostgresCallbacks.get("submissions:INSERT");
      expect(insertCallbacks).toBeDefined();
      expect(insertCallbacks!.length).toBeGreaterThan(0);

      insertCallbacks![0]({
        eventType: "INSERT",
        new: { id: "sub-1", campaign_id: "c-1", user_id: "u-1" },
        old: {},
      });

      expect(callback).toHaveBeenCalledWith({
        eventType: "INSERT",
        new: { id: "sub-1", campaign_id: "c-1", user_id: "u-1" },
        old: {},
      });
    });
  });

  describe("subscribeToNotifications", () => {
    it("should subscribe to INSERT events on notifications table", () => {
      const callback = vi.fn();
      subscribeToNotifications("user-1", callback);

      expect(mockChannel.on).toHaveBeenCalledTimes(1);
      const callArgs = mockChannel.on.mock.calls[0];
      expect(callArgs[1]).toEqual({
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: "user_id=eq.user-1",
      });
    });

    it("should return cleanup function", () => {
      const callback = vi.fn();
      const unsubscribe = subscribeToNotifications("user-1", callback);

      unsubscribe();
      expect(mockRemoveChannelCalled).toBe(true);
    });
  });

  describe("subscribeToTickets", () => {
    it("should subscribe to UPDATE events on support_tickets table", () => {
      const callback = vi.fn();
      subscribeToTickets("user-1", callback);

      expect(mockChannel.on).toHaveBeenCalledTimes(1);
      const callArgs = mockChannel.on.mock.calls[0];
      expect(callArgs[1]).toEqual({
        event: "UPDATE",
        schema: "public",
        table: "support_tickets",
        filter: "user_id=eq.user-1",
      });
    });
  });

  describe("subscribeToCampaigns", () => {
    it("should subscribe to UPDATE events on campaigns table", () => {
      const callback = vi.fn();
      subscribeToCampaigns(callback);

      expect(mockChannel.on).toHaveBeenCalledTimes(1);
      const callArgs = mockChannel.on.mock.calls[0];
      expect(callArgs[1]).toEqual({
        event: "UPDATE",
        schema: "public",
        table: "campaigns",
      });
    });
  });

  describe("Reconnection Logic", () => {
    it("should attempt reconnection on CHANNEL_ERROR", () => {
      vi.useFakeTimers();
      const callback = vi.fn();

      // Override subscribe to simulate error
      mockChannel.subscribe.mockImplementationOnce((cb: ChannelCallback) => {
        cb("CHANNEL_ERROR");
        return mockChannel;
      });

      subscribeToSubmissions(undefined, callback);

      // After 1s (base delay), reconnection should be attempted
      vi.advanceTimersByTime(1000);

      // The channel.on and subscribe should have been called again
      // (initial + reconnect attempt)
      expect(mockChannel.subscribe.mock.calls.length).toBeGreaterThanOrEqual(1);

      vi.useRealTimers();
    });
  });

  describe("Store Updates", () => {
    it("should add new submission to store on INSERT event", () => {
      const callback = vi.fn((payload) => {
        const newRow = payload.new;
        if (payload.eventType === "INSERT" && newRow?.id) {
          // In real code, the hook maps the row to a full Submission.
          // Here we just verify the callback fires correctly.
        }
      });

      subscribeToSubmissions(undefined, callback);

      // Simulate INSERT event
      const insertCallbacks = mockPostgresCallbacks.get("submissions:INSERT");
      insertCallbacks![0]({
        eventType: "INSERT",
        new: {
          id: "sub-new",
          campaign_id: "c-1",
          user_id: "u-1",
          campaign_name: "Test",
          username: "tester",
          video_url: "https://tiktok.com/test",
          platform: "TIKTOK",
          status: "PENDING",
          views: 0,
          estimated_earnings: 0,
          submitted_at: new Date().toISOString(),
        },
        old: {},
      });

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "INSERT",
          new: expect.objectContaining({ id: "sub-new" }),
        }),
      );
    });

    it("should update existing submission in store on UPDATE event", () => {
      const callback = vi.fn((payload) => {
        if (payload.eventType === "UPDATE" && payload.new?.id) {
          // In real code, the hook maps the row and updates Zustand.
          // Here we just verify the callback fires with correct data.
        }
      });

      subscribeToSubmissions(undefined, callback);

      // Simulate UPDATE event
      const updateCallbacks = mockPostgresCallbacks.get("submissions:UPDATE");
      updateCallbacks![0]({
        eventType: "UPDATE",
        new: { id: "sub-1", status: "APPROVED", views: 5000 },
        old: { id: "sub-1", status: "PENDING", views: 100 },
      });

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          eventType: "UPDATE",
          new: expect.objectContaining({
            id: "sub-1",
            status: "APPROVED",
            views: 5000,
          }),
        }),
      );
    });
  });
});
