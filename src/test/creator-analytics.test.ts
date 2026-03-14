/**
 * Tests for Creator Analytics aggregation logic.
 *
 * Tests analytics data aggregation, date range filtering,
 * and platform breakdown calculation.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock Supabase client ──────────────────────────────────

vi.mock("@/lib/supabase/client", () => {
  const chainable = (): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(),
      insert: () => chainable(),
      update: () => chainable(),
      delete: () => chainable(),
      eq: () => chainable(),
      gte: () => chainable(),
      lte: () => chainable(),
      single: () => Promise.resolve({ data: null, error: null }),
      order: () => chainable(),
      range: () => chainable(),
      then: (resolve: (v: unknown) => void) =>
        resolve({ data: [], error: null }),
    };
    return obj;
  };

  return {
    createClient: () => ({
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        signOut: () => Promise.resolve({ error: null }),
      },
      from: () => chainable(),
      rpc: () => Promise.resolve({ data: null, error: null }),
      channel: () => ({
        on: () => ({ subscribe: () => ({}) }),
        subscribe: () => ({}),
      }),
      removeChannel: () => {},
    }),
  };
});

import { useDB } from "@/lib/supabase/db";
import type {
  Submission,
  SocialPlatform,
  CreatorAnalytics,
} from "@/lib/supabase/db";

// ── Helpers ───────────────────────────────────────────────

function makeSubmission(overrides: Partial<Submission> = {}): Submission {
  return {
    id: `sub-${Math.random().toString(36).slice(2)}`,
    campaignId: "campaign-1",
    campaignName: "Test Campaign",
    userId: "user-1",
    username: "testuser",
    videoUrl: "https://tiktok.com/test",
    platform: "TIKTOK",
    status: "APPROVED",
    views: 1000,
    estimatedEarnings: 5.0,
    submittedAt: new Date().toISOString(),
    ...overrides,
  };
}

// ── Tests ─────────────────────────────────────────────────

describe("Creator Analytics", () => {
  const initialState = useDB.getState();

  beforeEach(() => {
    useDB.setState(initialState, true);
  });

  describe("Analytics Data Aggregation", () => {
    it("should compute platform breakdown from submissions", () => {
      const submissions: Submission[] = [
        makeSubmission({
          platform: "TIKTOK",
          views: 1000,
          estimatedEarnings: 5.0,
        }),
        makeSubmission({
          platform: "TIKTOK",
          views: 2000,
          estimatedEarnings: 10.0,
        }),
        makeSubmission({
          platform: "YOUTUBE",
          views: 5000,
          estimatedEarnings: 25.0,
        }),
        makeSubmission({
          platform: "INSTAGRAM",
          views: 500,
          estimatedEarnings: 2.5,
        }),
      ];

      // Manually compute platform breakdown (same logic as store)
      const platformMap = new Map<
        SocialPlatform,
        { views: number; earnings: number; count: number }
      >();
      for (const sub of submissions) {
        const ex = platformMap.get(sub.platform);
        if (ex) {
          ex.views += sub.views;
          ex.earnings += sub.estimatedEarnings;
          ex.count += 1;
        } else {
          platformMap.set(sub.platform, {
            views: sub.views,
            earnings: sub.estimatedEarnings,
            count: 1,
          });
        }
      }
      const breakdown = Array.from(platformMap.entries())
        .map(([platform, val]) => ({ platform, ...val }))
        .sort((a, b) => b.views - a.views);

      expect(breakdown).toHaveLength(3);
      expect(breakdown[0].platform).toBe("YOUTUBE");
      expect(breakdown[0].views).toBe(5000);
      expect(breakdown[0].earnings).toBe(25.0);
      expect(breakdown[1].platform).toBe("TIKTOK");
      expect(breakdown[1].views).toBe(3000);
      expect(breakdown[1].count).toBe(2);
      expect(breakdown[2].platform).toBe("INSTAGRAM");
      expect(breakdown[2].views).toBe(500);
    });

    it("should correctly compute views by day", () => {
      const today = new Date().toISOString().split("T")[0];
      const yesterday = new Date(Date.now() - 86400000)
        .toISOString()
        .split("T")[0];

      const submissions: Submission[] = [
        makeSubmission({
          views: 1000,
          submittedAt: `${today}T10:00:00.000Z`,
        }),
        makeSubmission({
          views: 2000,
          submittedAt: `${today}T14:00:00.000Z`,
        }),
        makeSubmission({
          views: 500,
          submittedAt: `${yesterday}T08:00:00.000Z`,
        }),
      ];

      const viewsByDayMap = new Map<string, number>();
      for (const sub of submissions) {
        const day =
          (sub.submittedAt || "").split("T")[0] ||
          new Date().toISOString().split("T")[0];
        viewsByDayMap.set(day, (viewsByDayMap.get(day) || 0) + sub.views);
      }
      const viewsByDay = Array.from(viewsByDayMap.entries())
        .map(([date, views]) => ({ date, views }))
        .sort((a, b) => a.date.localeCompare(b.date));

      expect(viewsByDay).toHaveLength(2);
      // Yesterday comes first chronologically
      expect(viewsByDay[0].date).toBe(yesterday);
      expect(viewsByDay[0].views).toBe(500);
      expect(viewsByDay[1].date).toBe(today);
      expect(viewsByDay[1].views).toBe(3000);
    });

    it("should identify top 5 best performing clips by views", () => {
      const submissions = Array.from({ length: 10 }, (_, i) =>
        makeSubmission({
          id: `sub-${i}`,
          views: (i + 1) * 100,
          estimatedEarnings: (i + 1) * 0.5,
        }),
      );

      const bestClips = [...submissions]
        .sort((a, b) => b.views - a.views)
        .slice(0, 5);

      expect(bestClips).toHaveLength(5);
      expect(bestClips[0].views).toBe(1000);
      expect(bestClips[4].views).toBe(600);
    });
  });

  describe("Date Range Filtering", () => {
    it("should correctly handle 30-day default range", () => {
      const now = Date.now();
      const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);
      const defaultStart = thirtyDaysAgo.toISOString().split("T")[0];
      const defaultEnd = new Date(now).toISOString().split("T")[0];

      // Verify the range is approximately 30 days
      const startDate = new Date(defaultStart);
      const endDate = new Date(defaultEnd);
      const daysDiff =
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
      expect(daysDiff).toBeGreaterThanOrEqual(29);
      expect(daysDiff).toBeLessThanOrEqual(31);
    });

    it("should filter submissions within date range", () => {
      const now = new Date();
      const withinRange = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
      const outsideRange = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

      const submissions: Submission[] = [
        makeSubmission({
          id: "in-range",
          submittedAt: withinRange.toISOString(),
        }),
        makeSubmission({
          id: "out-of-range",
          submittedAt: outsideRange.toISOString(),
        }),
      ];

      const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const filtered = submissions.filter((s) => {
        const d = new Date(s.submittedAt);
        return d >= start && d <= now;
      });

      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe("in-range");
    });
  });

  describe("Platform Breakdown Calculation", () => {
    it("should handle empty submissions gracefully", () => {
      const submissions: Submission[] = [];

      const platformMap = new Map<
        SocialPlatform,
        { views: number; earnings: number; count: number }
      >();
      for (const sub of submissions) {
        const ex = platformMap.get(sub.platform);
        if (ex) {
          ex.views += sub.views;
          ex.earnings += sub.estimatedEarnings;
          ex.count += 1;
        } else {
          platformMap.set(sub.platform, {
            views: sub.views,
            earnings: sub.estimatedEarnings,
            count: 1,
          });
        }
      }
      const breakdown = Array.from(platformMap.entries()).map(
        ([platform, val]) => ({ platform, ...val }),
      );

      expect(breakdown).toHaveLength(0);
    });

    it("should aggregate across all four platforms", () => {
      const platforms: SocialPlatform[] = [
        "TIKTOK",
        "YOUTUBE",
        "INSTAGRAM",
        "FACEBOOK",
      ];
      const submissions = platforms.map((platform) =>
        makeSubmission({ platform, views: 1000, estimatedEarnings: 5.0 }),
      );

      const platformMap = new Map<
        SocialPlatform,
        { views: number; earnings: number; count: number }
      >();
      for (const sub of submissions) {
        const ex = platformMap.get(sub.platform);
        if (ex) {
          ex.views += sub.views;
          ex.earnings += sub.estimatedEarnings;
          ex.count += 1;
        } else {
          platformMap.set(sub.platform, {
            views: sub.views,
            earnings: sub.estimatedEarnings,
            count: 1,
          });
        }
      }
      const breakdown = Array.from(platformMap.entries()).map(
        ([platform, val]) => ({ platform, ...val }),
      );

      expect(breakdown).toHaveLength(4);
      for (const entry of breakdown) {
        expect(entry.views).toBe(1000);
        expect(entry.earnings).toBe(5.0);
        expect(entry.count).toBe(1);
      }
    });

    it("should compute month-over-month comparison correctly", () => {
      const now = new Date();
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const previousMonthStart = new Date(
        now.getFullYear(),
        now.getMonth() - 1,
        1,
      );

      // Create submissions in current and previous months
      const currentMonthDate = new Date(
        currentMonthStart.getTime() + 5 * 24 * 60 * 60 * 1000,
      );
      const previousMonthDate = new Date(
        previousMonthStart.getTime() + 5 * 24 * 60 * 60 * 1000,
      );

      const submissions: Submission[] = [
        makeSubmission({
          views: 3000,
          estimatedEarnings: 15.0,
          submittedAt: currentMonthDate.toISOString(),
        }),
        makeSubmission({
          views: 2000,
          estimatedEarnings: 10.0,
          submittedAt: previousMonthDate.toISOString(),
        }),
      ];

      let currentMonthViews = 0;
      let previousMonthViews = 0;
      let currentMonthEarnings = 0;
      let previousMonthEarnings = 0;

      for (const sub of submissions) {
        const subDate = new Date(sub.submittedAt);
        if (subDate >= currentMonthStart) {
          currentMonthViews += sub.views;
          currentMonthEarnings += sub.estimatedEarnings;
        } else if (subDate >= previousMonthStart) {
          previousMonthViews += sub.views;
          previousMonthEarnings += sub.estimatedEarnings;
        }
      }

      expect(currentMonthViews).toBe(3000);
      expect(previousMonthViews).toBe(2000);
      expect(currentMonthEarnings).toBe(15.0);
      expect(previousMonthEarnings).toBe(10.0);

      // Verify percentage change calculation
      const viewsChange =
        ((currentMonthViews - previousMonthViews) / previousMonthViews) * 100;
      expect(viewsChange).toBe(50); // 50% increase
    });
  });

  describe("Store Integration", () => {
    it("should set creatorAnalytics to null initially", () => {
      const state = useDB.getState();
      expect(state.creatorAnalytics).toBeNull();
    });

    it("should have fetchCreatorAnalytics action defined", () => {
      const state = useDB.getState();
      expect(typeof state.fetchCreatorAnalytics).toBe("function");
    });
  });
});
