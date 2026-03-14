// ─── Creator Progression System ─────────────────────────────────────────────
// Tier levels, badge definitions, and calculation helpers for gamification.
// ─────────────────────────────────────────────────────────────────────────────

import type { SocialPlatform } from "@/types";

// ─── Tier System ────────────────────────────────────────────────────────────

export type TierLevel = 1 | 2 | 3 | 4 | 5;

export type Tier = {
  level: TierLevel;
  name: string;
  color: string;
  icon: string;
  minApproved: number;
  minEarnings: number;
};

export const TIERS: Tier[] = [
  {
    level: 1,
    name: "Rookie",
    color: "gray",
    icon: "Shield",
    minApproved: 0,
    minEarnings: 0,
  },
  {
    level: 2,
    name: "Rising Star",
    color: "blue",
    icon: "Star",
    minApproved: 10,
    minEarnings: 0,
  },
  {
    level: 3,
    name: "Pro Clipper",
    color: "purple",
    icon: "Zap",
    minApproved: 50,
    minEarnings: 500,
  },
  {
    level: 4,
    name: "Elite",
    color: "amber",
    icon: "Crown",
    minApproved: 200,
    minEarnings: 2000,
  },
  {
    level: 5,
    name: "Legend",
    color: "green",
    icon: "Trophy",
    minApproved: 500,
    minEarnings: 5000,
  },
];

export function getCurrentTier(
  approvedClips: number,
  lifetimeEarnings: number,
): Tier {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    const tier = TIERS[i];
    if (
      approvedClips >= tier.minApproved &&
      lifetimeEarnings >= tier.minEarnings
    ) {
      return tier;
    }
  }
  return TIERS[0];
}

export function getNextTier(currentTier: Tier): Tier | null {
  if (currentTier.level >= 5) return null;
  return TIERS[currentTier.level]; // level is 1-indexed, array is 0-indexed
}

export type TierProgress = {
  currentTier: Tier;
  nextTier: Tier | null;
  /** 0-100 progress percentage toward next tier */
  progressPercent: number;
  /** Friendly description of what's needed */
  distanceLabel: string;
};

export function calculateTierProgress(
  approvedClips: number,
  lifetimeEarnings: number,
): TierProgress {
  const currentTier = getCurrentTier(approvedClips, lifetimeEarnings);
  const nextTier = getNextTier(currentTier);

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      progressPercent: 100,
      distanceLabel: "Max level reached!",
    };
  }

  // Calculate separate progress for approved clips and earnings
  const clipsRange = nextTier.minApproved - currentTier.minApproved;
  const earningsRange = nextTier.minEarnings - currentTier.minEarnings;

  const clipsProgress =
    clipsRange > 0
      ? Math.min((approvedClips - currentTier.minApproved) / clipsRange, 1)
      : 1;

  const earningsProgress =
    earningsRange > 0
      ? Math.min(
          (lifetimeEarnings - currentTier.minEarnings) / earningsRange,
          1,
        )
      : 1;

  // Overall progress is the average of both requirements
  const progressPercent = Math.round(
    ((clipsProgress + earningsProgress) / 2) * 100,
  );

  // Build distance label
  const parts: string[] = [];
  const clipsNeeded = nextTier.minApproved - approvedClips;
  const earningsNeeded = nextTier.minEarnings - lifetimeEarnings;

  if (clipsNeeded > 0) {
    parts.push(`${clipsNeeded} more clip${clipsNeeded !== 1 ? "s" : ""}`);
  }
  if (earningsNeeded > 0) {
    parts.push(`$${earningsNeeded.toLocaleString()} more earnings`);
  }

  const distanceLabel =
    parts.length > 0
      ? `${parts.join(" and ")} to ${nextTier.name}`
      : `Almost ${nextTier.name}!`;

  return { currentTier, nextTier, progressPercent, distanceLabel };
}

// ─── Badge / Achievement System ─────────────────────────────────────────────

export type BadgeId =
  | "first_blood"
  | "streak_master"
  | "multi_platform"
  | "perfect_score"
  | "big_earner"
  | "campaign_veteran";

export type AchievementBadge = {
  id: BadgeId;
  name: string;
  description: string;
  icon: string;
  color: string;
};

export const BADGES: Record<BadgeId, AchievementBadge> = {
  first_blood: {
    id: "first_blood",
    name: "First Blood",
    description: "First approved submission",
    icon: "Swords",
    color: "red",
  },
  streak_master: {
    id: "streak_master",
    name: "Streak Master",
    description: "7 consecutive days with submissions",
    icon: "Flame",
    color: "amber",
  },
  multi_platform: {
    id: "multi_platform",
    name: "Multi-Platform",
    description: "Approved clips on 3+ platforms",
    icon: "Globe",
    color: "blue",
  },
  perfect_score: {
    id: "perfect_score",
    name: "Perfect Score",
    description: "100% approval rate with 10+ submissions",
    icon: "Target",
    color: "green",
  },
  big_earner: {
    id: "big_earner",
    name: "Big Earner",
    description: "First $100 earned",
    icon: "DollarSign",
    color: "green",
  },
  campaign_veteran: {
    id: "campaign_veteran",
    name: "Campaign Veteran",
    description: "Participated in 10+ campaigns",
    icon: "Medal",
    color: "purple",
  },
};

export type BadgeCheckData = {
  approvedSubmissions: number;
  totalSubmissions: number;
  approvalRate: number;
  lifetimeEarnings: number;
  /** Unique platforms with approved clips */
  approvedPlatforms: SocialPlatform[];
  /** Count of unique campaigns participated in */
  campaignCount: number;
  /** Sorted submission dates (ISO strings) for streak calculation */
  submissionDates: string[];
};

/** Returns true if the user has earned a 7-day consecutive submission streak */
function hasSevenDayStreak(dates: string[]): boolean {
  if (dates.length < 7) return false;

  // Deduplicate by date string (YYYY-MM-DD)
  const uniqueDays = [...new Set(dates.map((d) => d.split("T")[0]))].sort();

  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(uniqueDays[i - 1]);
    const curr = new Date(uniqueDays[i]);
    const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays === 1) {
      streak++;
      if (streak >= 7) return true;
    } else {
      streak = 1;
    }
  }
  return false;
}

export function calculateEarnedBadges(data: BadgeCheckData): BadgeId[] {
  const earned: BadgeId[] = [];

  // First Blood — first approved submission
  if (data.approvedSubmissions >= 1) {
    earned.push("first_blood");
  }

  // Streak Master — 7 consecutive days with submissions
  if (hasSevenDayStreak(data.submissionDates)) {
    earned.push("streak_master");
  }

  // Multi-Platform — approved clips on 3+ platforms
  if (data.approvedPlatforms.length >= 3) {
    earned.push("multi_platform");
  }

  // Perfect Score — 100% approval rate with 10+ submissions
  if (data.totalSubmissions >= 10 && data.approvalRate >= 100) {
    earned.push("perfect_score");
  }

  // Big Earner — first $100 earned
  if (data.lifetimeEarnings >= 100) {
    earned.push("big_earner");
  }

  // Campaign Veteran — participated in 10+ campaigns
  if (data.campaignCount >= 10) {
    earned.push("campaign_veteran");
  }

  return earned;
}

// ─── Tier Color Utilities ───────────────────────────────────────────────────

export const TIER_COLOR_MAP: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  gray: {
    bg: "bg-bg-elevated",
    text: "text-text-secondary",
    border: "border-border",
  },
  blue: {
    bg: "bg-status-blue-bg",
    text: "text-status-blue",
    border: "border-status-blue/20",
  },
  purple: {
    bg: "bg-status-purple-bg",
    text: "text-status-purple",
    border: "border-status-purple/20",
  },
  amber: {
    bg: "bg-status-amber-bg",
    text: "text-status-amber",
    border: "border-status-amber/20",
  },
  green: {
    bg: "bg-status-green-bg",
    text: "text-status-green",
    border: "border-status-green/20",
  },
  red: {
    bg: "bg-status-red-bg",
    text: "text-status-red",
    border: "border-status-red/20",
  },
};
