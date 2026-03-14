/**
 * Gamification engine — XP, ranks, badges, and streaks.
 *
 * Pure functions with no side effects. Used by store actions
 * to calculate XP gains, determine rank, and check badge eligibility.
 */

// ─── Rank Tiers ──────────────────────────────────────────────

export type RankTier =
  | "Rookie"
  | "Bronze"
  | "Silver"
  | "Gold"
  | "Platinum"
  | "Diamond";

export const RANK_THRESHOLDS: { rank: RankTier; minXp: number }[] = [
  { rank: "Diamond", minXp: 50_000 },
  { rank: "Platinum", minXp: 15_000 },
  { rank: "Gold", minXp: 5_000 },
  { rank: "Silver", minXp: 2_000 },
  { rank: "Bronze", minXp: 500 },
  { rank: "Rookie", minXp: 0 },
];

/**
 * Determine rank from XP. Thresholds are checked top-down so the
 * highest qualifying rank is returned first.
 */
export function calculateRank(xp: number): RankTier {
  for (const tier of RANK_THRESHOLDS) {
    if (xp >= tier.minXp) return tier.rank;
  }
  return "Rookie";
}

/**
 * Get the XP required to reach the next rank tier.
 * Returns `null` if the user is already Diamond (max rank).
 */
export function getNextRankThreshold(
  xp: number,
): { nextRank: RankTier; xpRequired: number } | null {
  const currentRank = calculateRank(xp);
  if (currentRank === "Diamond") return null;

  // Find the next rank above the current one
  const currentIdx = RANK_THRESHOLDS.findIndex((t) => t.rank === currentRank);
  const nextTier = RANK_THRESHOLDS[currentIdx - 1];
  if (!nextTier) return null;

  return { nextRank: nextTier.rank, xpRequired: nextTier.minXp };
}

// ─── XP Events ───────────────────────────────────────────────

export type XpEvent =
  | "submission_approved"
  | "views_milestone"
  | "daily_streak";

const XP_VALUES: Record<XpEvent, number> = {
  submission_approved: 100,
  views_milestone: 50, // per 1K views
  daily_streak: 25,
};

/**
 * Calculate XP gained for a given event.
 * - `submission_approved`: flat +100 XP
 * - `views_milestone`: +50 XP per 1K views (pass `{ views: number }`)
 * - `daily_streak`: flat +25 XP
 */
export function calculateXpGain(
  event: XpEvent,
  data?: { views?: number },
): number {
  switch (event) {
    case "submission_approved":
      return XP_VALUES.submission_approved;
    case "views_milestone": {
      const views = data?.views ?? 0;
      const milestones = Math.floor(views / 1000);
      return milestones * XP_VALUES.views_milestone;
    }
    case "daily_streak":
      return XP_VALUES.daily_streak;
    default:
      return 0;
  }
}

// ─── Badges ──────────────────────────────────────────────────

export type BadgeId =
  | "first_clip"
  | "10_approved"
  | "100k_views"
  | "7_day_streak"
  | "30_day_streak"
  | "top_earner";

export type BadgeDefinition = {
  id: BadgeId;
  label: string;
  description: string;
  icon: string; // emoji or icon name
};

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: "first_clip",
    label: "First Clip",
    description: "Submit your first clip",
    icon: "film",
  },
  {
    id: "10_approved",
    label: "10 Approved",
    description: "Get 10 submissions approved",
    icon: "check-circle",
  },
  {
    id: "100k_views",
    label: "100K Views",
    description: "Reach 100,000 total views",
    icon: "eye",
  },
  {
    id: "7_day_streak",
    label: "7-Day Streak",
    description: "Submit clips 7 days in a row",
    icon: "flame",
  },
  {
    id: "30_day_streak",
    label: "30-Day Streak",
    description: "Submit clips 30 days in a row",
    icon: "fire-extinguisher",
  },
  {
    id: "top_earner",
    label: "Top Earner",
    description: "Earn over $1,000 lifetime",
    icon: "dollar-sign",
  },
];

export type BadgeEligibilityInput = {
  totalSubmissions: number;
  approvedSubmissions: number;
  totalViews?: number;
  streak: number;
  lifetimeEarnings: number;
};

/**
 * Check which badges the user is eligible for based on their stats.
 * Returns an array of badge IDs that the user qualifies for.
 */
export function checkBadgeEligibility(user: BadgeEligibilityInput): BadgeId[] {
  const earned: BadgeId[] = [];

  if (user.totalSubmissions >= 1) earned.push("first_clip");
  if (user.approvedSubmissions >= 10) earned.push("10_approved");
  if ((user.totalViews ?? 0) >= 100_000) earned.push("100k_views");
  if (user.streak >= 7) earned.push("7_day_streak");
  if (user.streak >= 30) earned.push("30_day_streak");
  if (user.lifetimeEarnings >= 1000) earned.push("top_earner");

  return earned;
}

// ─── Streak Logic ────────────────────────────────────────────

/**
 * Determine the updated streak value based on the last submission date.
 *
 * - Same day as last submission: streak unchanged (already counted today)
 * - Consecutive day (yesterday): streak + 1
 * - More than 1 day gap: streak resets to 1
 * - No previous submission: streak = 1
 *
 * Uses UTC dates to avoid timezone issues.
 */
export function calculateStreak(
  currentStreak: number,
  lastSubmissionDate: string | undefined,
  todayIso?: string, // injectable for testing
): { streak: number; isNewDay: boolean } {
  const today = todayIso
    ? todayIso.split("T")[0]
    : new Date().toISOString().split("T")[0];

  if (!lastSubmissionDate) {
    return { streak: 1, isNewDay: true };
  }

  const lastDate = lastSubmissionDate.split("T")[0];

  // Same day — no change
  if (lastDate === today) {
    return { streak: currentStreak, isNewDay: false };
  }

  // Check if it's the consecutive day
  const lastMs = new Date(lastDate + "T00:00:00Z").getTime();
  const todayMs = new Date(today + "T00:00:00Z").getTime();
  const diffDays = Math.round((todayMs - lastMs) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return { streak: currentStreak + 1, isNewDay: true };
  }

  // Gap > 1 day — reset
  return { streak: 1, isNewDay: true };
}

// ─── Rank Display Helpers ────────────────────────────────────

export const RANK_COLORS: Record<RankTier, string> = {
  Rookie: "text-text-muted",
  Bronze: "text-amber-600",
  Silver: "text-slate-400",
  Gold: "text-yellow-400",
  Platinum: "text-cyan-400",
  Diamond: "text-violet-400",
};

export const RANK_BG_COLORS: Record<RankTier, string> = {
  Rookie: "bg-text-muted/10",
  Bronze: "bg-amber-600/10",
  Silver: "bg-slate-400/10",
  Gold: "bg-yellow-400/10",
  Platinum: "bg-cyan-400/10",
  Diamond: "bg-violet-400/10",
};
