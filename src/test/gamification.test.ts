/**
 * Tests for the gamification system (src/lib/gamification.ts)
 * and gamification store actions (src/lib/supabase/db.ts).
 *
 * Pure function tests for XP, ranks, badges, and streaks.
 * Store tests for awardXp, updateStreak, checkAndAwardBadges.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

import {
  calculateRank,
  calculateXpGain,
  checkBadgeEligibility,
  calculateStreak,
  getNextRankThreshold,
  RANK_THRESHOLDS,
} from "@/lib/gamification";

// ── Mock Supabase client before importing the store ─────────────
vi.mock("@/lib/supabase/client", () => {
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

  return {
    createClient: () => ({
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        signOut: () => Promise.resolve({ error: null }),
      },
      from: () => chainable(),
    }),
  };
});

import { useDB } from "@/lib/supabase/db";
import type { User } from "@/lib/supabase/db";

// ── Helpers ─────────────────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "test@example.com",
    username: "testuser",
    role: "creator",
    onboardingCompleted: false,
    contentTypes: [],
    gameNiches: [],
    devicePlatforms: [],
    reachTier: "never_posted",
    acquisitionSource: "",
    verifiedPlatforms: [],
    socialLinks: {},
    approvalRate: 0,
    totalSubmissions: 0,
    approvedSubmissions: 0,
    availableBalance: 0,
    pendingBalance: 0,
    lifetimeEarnings: 0,
    stripeConnected: false,
    profilePublic: false,
    showEarnings: false,
    joinDate: "2024-01-01",
    status: "active",
    flags: 0,
    verifiedGamer: false,
    referralCode: "TEST-REF",
    referralCount: 0,
    referralEarnings: 0,
    xp: 0,
    rank: "Rookie",
    badges: [],
    streak: 0,
    ...overrides,
  };
}

// ── Reset store between tests ────────────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
});

// ═════════════════════════════════════════════════════════════════
// 1. XP Calculation
// ═════════════════════════════════════════════════════════════════

describe("calculateXpGain", () => {
  it("returns 100 XP for submission_approved", () => {
    expect(calculateXpGain("submission_approved")).toBe(100);
  });

  it("returns 50 XP per 1K views for views_milestone", () => {
    expect(calculateXpGain("views_milestone", { views: 1000 })).toBe(50);
    expect(calculateXpGain("views_milestone", { views: 5000 })).toBe(250);
    expect(calculateXpGain("views_milestone", { views: 500 })).toBe(0);
  });

  it("returns 0 XP for views_milestone with no views", () => {
    expect(calculateXpGain("views_milestone")).toBe(0);
    expect(calculateXpGain("views_milestone", { views: 0 })).toBe(0);
  });

  it("returns 25 XP for daily_streak", () => {
    expect(calculateXpGain("daily_streak")).toBe(25);
  });
});

// ═════════════════════════════════════════════════════════════════
// 2. Rank Calculation
// ═════════════════════════════════════════════════════════════════

describe("calculateRank", () => {
  it("returns Rookie for 0 XP", () => {
    expect(calculateRank(0)).toBe("Rookie");
  });

  it("returns Rookie for XP below 500", () => {
    expect(calculateRank(499)).toBe("Rookie");
  });

  it("returns Bronze at exactly 500 XP", () => {
    expect(calculateRank(500)).toBe("Bronze");
  });

  it("returns Silver at exactly 2000 XP", () => {
    expect(calculateRank(2000)).toBe("Silver");
  });

  it("returns Gold at exactly 5000 XP", () => {
    expect(calculateRank(5000)).toBe("Gold");
  });

  it("returns Platinum at exactly 15000 XP", () => {
    expect(calculateRank(15000)).toBe("Platinum");
  });

  it("returns Diamond at exactly 50000 XP", () => {
    expect(calculateRank(50000)).toBe("Diamond");
  });

  it("returns Diamond for XP well above threshold", () => {
    expect(calculateRank(100000)).toBe("Diamond");
  });

  it("returns correct rank at boundary minus one", () => {
    expect(calculateRank(1999)).toBe("Bronze");
    expect(calculateRank(4999)).toBe("Silver");
    expect(calculateRank(14999)).toBe("Gold");
    expect(calculateRank(49999)).toBe("Platinum");
  });
});

describe("getNextRankThreshold", () => {
  it("returns Bronze threshold for Rookie users", () => {
    const next = getNextRankThreshold(0);
    expect(next).toEqual({ nextRank: "Bronze", xpRequired: 500 });
  });

  it("returns null for Diamond users (max rank)", () => {
    expect(getNextRankThreshold(50000)).toBeNull();
    expect(getNextRankThreshold(100000)).toBeNull();
  });

  it("returns Silver for Bronze users", () => {
    const next = getNextRankThreshold(500);
    expect(next).toEqual({ nextRank: "Silver", xpRequired: 2000 });
  });
});

// ═════════════════════════════════════════════════════════════════
// 3. Badge Eligibility
// ═════════════════════════════════════════════════════════════════

describe("checkBadgeEligibility", () => {
  it("returns empty for brand new user", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 0,
      approvedSubmissions: 0,
      totalViews: 0,
      streak: 0,
      lifetimeEarnings: 0,
    });
    expect(badges).toEqual([]);
  });

  it("awards first_clip when totalSubmissions >= 1", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 1,
      approvedSubmissions: 0,
      streak: 0,
      lifetimeEarnings: 0,
    });
    expect(badges).toContain("first_clip");
  });

  it("awards 10_approved when approvedSubmissions >= 10", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 15,
      approvedSubmissions: 10,
      streak: 0,
      lifetimeEarnings: 0,
    });
    expect(badges).toContain("10_approved");
    expect(badges).toContain("first_clip");
  });

  it("awards 100k_views when totalViews >= 100000", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 5,
      approvedSubmissions: 3,
      totalViews: 100000,
      streak: 0,
      lifetimeEarnings: 0,
    });
    expect(badges).toContain("100k_views");
  });

  it("awards 7_day_streak when streak >= 7", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 7,
      approvedSubmissions: 3,
      streak: 7,
      lifetimeEarnings: 0,
    });
    expect(badges).toContain("7_day_streak");
  });

  it("awards both 7_day_streak and 30_day_streak when streak >= 30", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 30,
      approvedSubmissions: 10,
      streak: 30,
      lifetimeEarnings: 0,
    });
    expect(badges).toContain("7_day_streak");
    expect(badges).toContain("30_day_streak");
  });

  it("awards top_earner when lifetimeEarnings >= 1000", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 1,
      approvedSubmissions: 1,
      streak: 0,
      lifetimeEarnings: 1000,
    });
    expect(badges).toContain("top_earner");
  });

  it("awards all badges for a power user", () => {
    const badges = checkBadgeEligibility({
      totalSubmissions: 50,
      approvedSubmissions: 40,
      totalViews: 200000,
      streak: 45,
      lifetimeEarnings: 5000,
    });
    expect(badges).toHaveLength(6);
  });
});

// ═════════════════════════════════════════════════════════════════
// 4. Streak Logic
// ═════════════════════════════════════════════════════════════════

describe("calculateStreak", () => {
  it("returns streak=1 for first ever submission (no lastSubmissionDate)", () => {
    const result = calculateStreak(0, undefined, "2024-06-15");
    expect(result).toEqual({ streak: 1, isNewDay: true });
  });

  it("keeps same streak on same day submission", () => {
    const result = calculateStreak(5, "2024-06-15", "2024-06-15");
    expect(result).toEqual({ streak: 5, isNewDay: false });
  });

  it("increments streak for consecutive day", () => {
    const result = calculateStreak(3, "2024-06-14", "2024-06-15");
    expect(result).toEqual({ streak: 4, isNewDay: true });
  });

  it("resets streak when gap > 1 day", () => {
    const result = calculateStreak(10, "2024-06-10", "2024-06-15");
    expect(result).toEqual({ streak: 1, isNewDay: true });
  });

  it("resets streak for 2-day gap", () => {
    const result = calculateStreak(5, "2024-06-13", "2024-06-15");
    expect(result).toEqual({ streak: 1, isNewDay: true });
  });

  it("handles ISO datetime strings (strips time portion)", () => {
    const result = calculateStreak(
      2,
      "2024-06-14T15:30:00Z",
      "2024-06-15T08:00:00Z",
    );
    expect(result).toEqual({ streak: 3, isNewDay: true });
  });
});

// ═════════════════════════════════════════════════════════════════
// 5. Store Actions — awardXp
// ═════════════════════════════════════════════════════════════════

describe("awardXp store action", () => {
  it("increments XP and updates rank for current user", async () => {
    const user = makeUser({ id: "user-1", xp: 400, rank: "Rookie" });
    useDB.setState({
      currentUser: user,
      users: [user],
    });

    await useDB.getState().awardXp("user-1", 200);

    const updated = useDB.getState().currentUser!;
    expect(updated.xp).toBe(600);
    expect(updated.rank).toBe("Bronze");
  });

  it("does nothing if user not found", async () => {
    useDB.setState({
      currentUser: null,
      users: [],
    });

    // Should not throw
    await useDB.getState().awardXp("nonexistent", 100);
    expect(useDB.getState().currentUser).toBeNull();
  });
});

// ═════════════════════════════════════════════════════════════════
// 6. Store Actions — checkAndAwardBadges
// ═════════════════════════════════════════════════════════════════

describe("checkAndAwardBadges store action", () => {
  it("awards new badges based on user stats", async () => {
    const user = makeUser({
      id: "user-1",
      totalSubmissions: 15,
      approvedSubmissions: 10,
      streak: 7,
      lifetimeEarnings: 0,
      badges: [],
    });
    useDB.setState({
      currentUser: user,
      users: [user],
      submissions: [],
    });

    await useDB.getState().checkAndAwardBadges("user-1");

    const updated = useDB.getState().currentUser!;
    expect(updated.badges).toContain("first_clip");
    expect(updated.badges).toContain("10_approved");
    expect(updated.badges).toContain("7_day_streak");
  });

  it("does not add duplicate badges", async () => {
    const user = makeUser({
      id: "user-1",
      totalSubmissions: 5,
      approvedSubmissions: 3,
      badges: ["first_clip"],
    });
    useDB.setState({
      currentUser: user,
      users: [user],
      submissions: [],
    });

    await useDB.getState().checkAndAwardBadges("user-1");

    const updated = useDB.getState().currentUser!;
    // first_clip should appear only once
    const firstClipCount = updated.badges.filter(
      (b) => b === "first_clip",
    ).length;
    expect(firstClipCount).toBe(1);
  });

  it("does nothing when no new badges are eligible", async () => {
    const user = makeUser({
      id: "user-1",
      totalSubmissions: 1,
      badges: ["first_clip"],
    });
    useDB.setState({
      currentUser: user,
      users: [user],
      submissions: [],
    });

    await useDB.getState().checkAndAwardBadges("user-1");

    const updated = useDB.getState().currentUser!;
    expect(updated.badges).toEqual(["first_clip"]);
  });
});

// ═════════════════════════════════════════════════════════════════
// 7. Leaderboard Sorting (conceptual — tests pure sorting logic)
// ═════════════════════════════════════════════════════════════════

describe("leaderboard sorting", () => {
  it("sorts users by XP descending", () => {
    const users = [
      { xp: 100, username: "a" },
      { xp: 5000, username: "b" },
      { xp: 2000, username: "c" },
    ];

    const sorted = [...users].sort((a, b) => b.xp - a.xp);
    expect(sorted[0].username).toBe("b");
    expect(sorted[1].username).toBe("c");
    expect(sorted[2].username).toBe("a");
  });

  it("sorts users by earnings descending", () => {
    const users = [
      { earnings: 50, username: "a" },
      { earnings: 200, username: "b" },
      { earnings: 100, username: "c" },
    ];

    const sorted = [...users].sort((a, b) => b.earnings - a.earnings);
    expect(sorted[0].username).toBe("b");
    expect(sorted[1].username).toBe("c");
    expect(sorted[2].username).toBe("a");
  });

  it("sorts users by views descending", () => {
    const users = [
      { views: 10000, username: "a" },
      { views: 50000, username: "b" },
      { views: 25000, username: "c" },
    ];

    const sorted = [...users].sort((a, b) => b.views - a.views);
    expect(sorted[0].username).toBe("b");
    expect(sorted[1].username).toBe("c");
    expect(sorted[2].username).toBe("a");
  });
});
