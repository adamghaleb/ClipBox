import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock Supabase client before importing the store ─────────────
// The store calls `createClient()` from "@/lib/supabase/client" inside
// async methods. We stub it with table-specific mock data.

const now = new Date();
const mockChallengeRows = [
  {
    id: "ch_mock_1",
    title: "Submit 5 Clips",
    description: "Submit 5 approved clips.",
    type: "submit_clips",
    target: 5,
    reward_xp: 500,
    start_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    created_at: now.toISOString(),
    game_filter: null,
  },
  {
    id: "ch_mock_2",
    title: "100K Views",
    description: "Earn 100K views.",
    type: "earn_views",
    target: 100000,
    reward_xp: 750,
    start_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    end_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    created_at: now.toISOString(),
    game_filter: null,
  },
];

const mockProgressRows = [
  {
    challenge_id: "ch_mock_1",
    user_id: "current_user",
    progress: 3,
    completed: false,
    completed_at: null,
  },
  {
    challenge_id: "ch_mock_2",
    user_id: "current_user",
    progress: 120000,
    completed: true,
    completed_at: now.toISOString(),
  },
];

vi.mock("@/lib/supabase/client", () => {
  const chainable = (rows: unknown[]): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(rows),
      insert: () => chainable(rows),
      update: () => chainable(rows),
      delete: () => chainable(rows),
      eq: () => chainable(rows),
      or: () => chainable(rows),
      range: () => chainable(rows),
      single: () => Promise.resolve({ data: rows[0] ?? null, error: null }),
      order: () => chainable(rows),
      then: (resolve: (v: unknown) => void) =>
        resolve({ data: rows, error: null }),
    };
    return obj;
  };

  return {
    createClient: () => ({
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        signOut: () => Promise.resolve({ error: null }),
      },
      from: (table: string) => {
        if (table === "challenges") return chainable(mockChallengeRows);
        if (table === "challenge_progress") return chainable(mockProgressRows);
        return chainable([]);
      },
    }),
  };
});

// Now import the store (after mock is registered)
import { useDB } from "@/lib/supabase/db";
import type { Challenge, ChallengeProgress } from "@/lib/supabase/db";
import {
  getProgressPercent,
  getProgressLabel,
  calculateTotalXp,
  getXpLevel,
  filterActiveChallenges,
  filterCompletedChallenges,
  filterExpiredChallenges,
  checkCompletionOnApproval,
  getTimeRemaining,
  isChallengeActive,
} from "@/lib/challenges";

// ─── Test Fixtures ───────────────────────────────────────────────────────────

const baseChallenges: Challenge[] = [
  {
    id: "ch_1",
    title: "Submit 5 Clips",
    description: "Submit 5 approved clips.",
    type: "submit_clips",
    target: 5,
    rewardXp: 500,
    startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    createdAt: new Date().toISOString(),
  },
  {
    id: "ch_2",
    title: "100K Views",
    description: "Earn 100K views.",
    type: "earn_views",
    target: 100000,
    rewardXp: 750,
    startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    status: "active",
    createdAt: new Date().toISOString(),
  },
  {
    id: "ch_3",
    title: "Old Challenge",
    description: "This one expired.",
    type: "streak",
    target: 7,
    rewardXp: 1000,
    startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: "expired",
    createdAt: new Date().toISOString(),
  },
];

const baseProgress: ChallengeProgress[] = [
  { challengeId: "ch_1", userId: "user_1", progress: 3, completed: false },
  {
    challengeId: "ch_2",
    userId: "user_1",
    progress: 120000,
    completed: true,
    completedAt: new Date().toISOString(),
  },
];

// ─── Progress Calculation Tests ──────────────────────────────────────────────

describe("getProgressPercent", () => {
  it("returns 0 when no progress exists", () => {
    expect(getProgressPercent(baseChallenges[0]!, undefined)).toBe(0);
  });

  it("calculates correct percentage", () => {
    expect(getProgressPercent(baseChallenges[0]!, baseProgress[0])).toBe(60);
  });

  it("caps at 100%", () => {
    expect(getProgressPercent(baseChallenges[1]!, baseProgress[1])).toBe(100);
  });
});

describe("getProgressLabel", () => {
  it("shows 0 / target when no progress", () => {
    const label = getProgressLabel(baseChallenges[0]!, undefined);
    expect(label).toBe("0 / 5 clips");
  });

  it("shows progress / target for submit_clips", () => {
    const label = getProgressLabel(baseChallenges[0]!, baseProgress[0]);
    expect(label).toBe("3 / 5 clips");
  });

  it("formats view counts compactly", () => {
    const label = getProgressLabel(baseChallenges[1]!, baseProgress[1]);
    expect(label).toContain("120K");
    expect(label).toContain("100K");
  });
});

// ─── XP Calculation Tests ────────────────────────────────────────────────────

describe("calculateTotalXp", () => {
  it("sums XP for completed challenges only", () => {
    const total = calculateTotalXp(baseChallenges, baseProgress);
    // Only ch_2 is completed (750 XP)
    expect(total).toBe(750);
  });

  it("returns 0 when nothing is completed", () => {
    const incompleteProgress: ChallengeProgress[] = [
      { challengeId: "ch_1", userId: "user_1", progress: 1, completed: false },
    ];
    expect(calculateTotalXp(baseChallenges, incompleteProgress)).toBe(0);
  });

  it("sums all when everything is completed", () => {
    const allComplete: ChallengeProgress[] = baseChallenges.map((c) => ({
      challengeId: c.id,
      userId: "user_1",
      progress: c.target,
      completed: true,
    }));
    expect(calculateTotalXp(baseChallenges, allComplete)).toBe(
      500 + 750 + 1000,
    );
  });
});

describe("getXpLevel", () => {
  it("returns level 1 for 0 XP", () => {
    const result = getXpLevel(0);
    expect(result.level).toBe(1);
    expect(result.currentXp).toBe(0);
    expect(result.nextLevelXp).toBe(500);
  });

  it("returns level 2 for 500 XP", () => {
    const result = getXpLevel(500);
    expect(result.level).toBe(2);
    expect(result.currentXp).toBe(0);
  });

  it("returns level 3 for 1250 XP (500 + 750)", () => {
    const result = getXpLevel(1250);
    expect(result.level).toBe(3);
    expect(result.currentXp).toBe(0);
  });

  it("handles partial XP within a level", () => {
    const result = getXpLevel(300);
    expect(result.level).toBe(1);
    expect(result.currentXp).toBe(300);
    expect(result.nextLevelXp).toBe(500);
  });
});

// ─── Filtering Tests ─────────────────────────────────────────────────────────

describe("filterActiveChallenges", () => {
  it("returns only active challenges", () => {
    const active = filterActiveChallenges(baseChallenges);
    expect(active.length).toBe(2);
    active.forEach((c) => expect(c.status).toBe("active"));
  });
});

describe("filterCompletedChallenges", () => {
  it("returns challenges where progress is completed", () => {
    const completed = filterCompletedChallenges(baseChallenges, baseProgress);
    expect(completed.length).toBe(1);
    expect(completed[0]!.id).toBe("ch_2");
  });
});

describe("filterExpiredChallenges", () => {
  it("returns only expired challenges", () => {
    const expired = filterExpiredChallenges(baseChallenges);
    expect(expired.length).toBe(1);
    expect(expired[0]!.id).toBe("ch_3");
  });
});

// ─── Auto-Completion Check Tests ─────────────────────────────────────────────

describe("checkCompletionOnApproval", () => {
  it("detects newly completed challenges", () => {
    const progressAtTarget: ChallengeProgress[] = [
      { challengeId: "ch_1", userId: "user_1", progress: 5, completed: false },
    ];

    const results = checkCompletionOnApproval(baseChallenges, progressAtTarget);
    const ch1Result = results.find((r) => r.challengeId === "ch_1");

    expect(ch1Result?.completed).toBe(true);
    expect(ch1Result?.previouslyCompleted).toBe(false);
    expect(ch1Result?.xpAwarded).toBe(500);
  });

  it("does not re-award XP for already completed challenges", () => {
    const alreadyComplete: ChallengeProgress[] = [
      { challengeId: "ch_1", userId: "user_1", progress: 5, completed: true },
    ];

    const results = checkCompletionOnApproval(baseChallenges, alreadyComplete);
    const ch1Result = results.find((r) => r.challengeId === "ch_1");

    expect(ch1Result?.completed).toBe(true);
    expect(ch1Result?.previouslyCompleted).toBe(true);
    expect(ch1Result?.xpAwarded).toBe(0);
  });

  it("returns 0 XP for incomplete challenges", () => {
    const incomplete: ChallengeProgress[] = [
      { challengeId: "ch_1", userId: "user_1", progress: 2, completed: false },
    ];

    const results = checkCompletionOnApproval(baseChallenges, incomplete);
    const ch1Result = results.find((r) => r.challengeId === "ch_1");

    expect(ch1Result?.completed).toBe(false);
    expect(ch1Result?.xpAwarded).toBe(0);
  });

  it("only checks active challenges", () => {
    const results = checkCompletionOnApproval(baseChallenges, []);
    // Should not include ch_3 (expired)
    const expiredResult = results.find((r) => r.challengeId === "ch_3");
    expect(expiredResult).toBeUndefined();
  });
});

// ─── Time Helper Tests ───────────────────────────────────────────────────────

describe("getTimeRemaining", () => {
  it("returns 'Ended' for past dates", () => {
    const pastDate = new Date(Date.now() - 1000).toISOString();
    expect(getTimeRemaining(pastDate)).toBe("Ended");
  });

  it("returns days and hours for future dates", () => {
    const futureDate = new Date(
      Date.now() + 3 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000,
    ).toISOString();
    const result = getTimeRemaining(futureDate);
    expect(result).toContain("3d");
    expect(result).toContain("h left");
  });

  it("returns hours only when less than 1 day", () => {
    const fewHours = new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString();
    const result = getTimeRemaining(fewHours);
    expect(result).toMatch(/^\d+h left$/);
  });
});

describe("isChallengeActive", () => {
  it("returns true for active challenges in date range", () => {
    expect(isChallengeActive(baseChallenges[0]!)).toBe(true);
  });

  it("returns false for expired challenges", () => {
    expect(isChallengeActive(baseChallenges[2]!)).toBe(false);
  });

  it("returns false for challenges not yet started", () => {
    const futureChallenge: Challenge = {
      ...baseChallenges[0]!,
      startDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    expect(isChallengeActive(futureChallenge)).toBe(false);
  });
});

// ─── Store: Challenge CRUD Tests ─────────────────────────────────────────────

describe("useDB challenge actions", () => {
  beforeEach(() => {
    useDB.setState({
      challenges: [],
      challengeProgress: [],
    });
  });

  it("fetchChallenges populates the store", async () => {
    await useDB.getState().fetchChallenges();
    expect(useDB.getState().challenges.length).toBeGreaterThan(0);
  });

  it("createChallenge adds a new challenge optimistically", async () => {
    await useDB.getState().createChallenge({
      title: "Test Challenge",
      description: "Test description",
      type: "submit_clips",
      target: 10,
      rewardXp: 500,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    const challenges = useDB.getState().challenges;
    expect(challenges.length).toBe(1);
    expect(challenges[0]!.title).toBe("Test Challenge");
    expect(challenges[0]!.status).toBe("active");
  });

  it("deleteChallenge removes a challenge optimistically", async () => {
    // First create one
    await useDB.getState().createChallenge({
      title: "To Delete",
      description: "Will be deleted",
      type: "submit_clips",
      target: 5,
      rewardXp: 200,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    const id = useDB.getState().challenges[0]!.id;
    await useDB.getState().deleteChallenge(id);

    expect(useDB.getState().challenges.length).toBe(0);
  });

  it("updateChallenge modifies a challenge optimistically", async () => {
    await useDB.getState().createChallenge({
      title: "Original Title",
      description: "Original",
      type: "submit_clips",
      target: 5,
      rewardXp: 200,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    const id = useDB.getState().challenges[0]!.id;
    await useDB.getState().updateChallenge(id, { title: "Updated Title" });

    expect(useDB.getState().challenges[0]!.title).toBe("Updated Title");
  });

  it("fetchChallengeProgress populates progress", async () => {
    await useDB.getState().fetchChallengeProgress("current_user");
    expect(useDB.getState().challengeProgress.length).toBeGreaterThan(0);
  });
});
