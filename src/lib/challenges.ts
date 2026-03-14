import type {
  Challenge,
  ChallengeProgress,
  ChallengeType,
  ChallengeStatus,
} from "@/lib/supabase/db";

// ─── Challenge Type Metadata ─────────────────────────────────────────────────

export type ChallengeTypeInfo = {
  label: string;
  icon: string;
  description: string;
  unit: string;
};

export const CHALLENGE_TYPE_INFO: Record<ChallengeType, ChallengeTypeInfo> = {
  submit_clips: {
    label: "Submit Clips",
    icon: "video",
    description: "Submit approved clips",
    unit: "clips",
  },
  earn_views: {
    label: "Earn Views",
    icon: "eye",
    description: "Earn views on approved clips",
    unit: "views",
  },
  earn_approval: {
    label: "Approval Rate",
    icon: "check-circle",
    description: "Maintain a high approval rate",
    unit: "%",
  },
  streak: {
    label: "Streak",
    icon: "flame",
    description: "Maintain a daily submission streak",
    unit: "days",
  },
};

// ─── Status Helpers ──────────────────────────────────────────────────────────

export function getChallengeStatusInfo(status: ChallengeStatus) {
  const map: Record<
    ChallengeStatus,
    { label: string; color: "green" | "blue" | "amber" | "gray" }
  > = {
    active: { label: "Active", color: "green" },
    completed: { label: "Completed", color: "blue" },
    expired: { label: "Expired", color: "gray" },
  };
  return map[status] ?? { label: status, color: "gray" };
}

// ─── Progress Calculation ────────────────────────────────────────────────────

export function getProgressPercent(
  challenge: Challenge,
  progress: ChallengeProgress | undefined,
): number {
  if (!progress) return 0;
  return Math.min((progress.progress / challenge.target) * 100, 100);
}

export function getProgressLabel(
  challenge: Challenge,
  progress: ChallengeProgress | undefined,
): string {
  if (!progress) return `0 / ${formatTarget(challenge)}`;
  return `${formatProgressValue(challenge.type, progress.progress)} / ${formatTarget(challenge)}`;
}

function formatProgressValue(type: ChallengeType, value: number): string {
  if (type === "earn_views") return formatCompactNumber(value);
  if (type === "earn_approval") return `${value}%`;
  return value.toString();
}

function formatTarget(challenge: Challenge): string {
  const info = CHALLENGE_TYPE_INFO[challenge.type];
  if (challenge.type === "earn_views")
    return `${formatCompactNumber(challenge.target)} ${info.unit}`;
  if (challenge.type === "earn_approval")
    return `${challenge.target}${info.unit}`;
  return `${challenge.target} ${info.unit}`;
}

function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
  return num.toString();
}

// ─── XP Reward Calculations ──────────────────────────────────────────────────

export function calculateXpReward(challenge: Challenge): number {
  return challenge.rewardXp;
}

export function calculateTotalXp(
  challenges: Challenge[],
  progressList: ChallengeProgress[],
): number {
  return challenges.reduce((total, challenge) => {
    const progress = progressList.find((p) => p.challengeId === challenge.id);
    if (progress?.completed) {
      return total + challenge.rewardXp;
    }
    return total;
  }, 0);
}

export function getXpLevel(totalXp: number): {
  level: number;
  currentXp: number;
  nextLevelXp: number;
} {
  // Each level requires progressively more XP
  // Level 1: 0-500, Level 2: 500-1500, Level 3: 1500-3000, etc.
  let level = 1;
  let xpForLevel = 500;
  let accumulatedXp = 0;

  while (accumulatedXp + xpForLevel <= totalXp) {
    accumulatedXp += xpForLevel;
    level++;
    xpForLevel = Math.floor(xpForLevel * 1.5);
  }

  return {
    level,
    currentXp: totalXp - accumulatedXp,
    nextLevelXp: xpForLevel,
  };
}

// ─── Filtering Helpers ───────────────────────────────────────────────────────

export function filterActiveChallenges(challenges: Challenge[]): Challenge[] {
  return challenges.filter((c) => c.status === "active");
}

export function filterCompletedChallenges(
  challenges: Challenge[],
  progressList: ChallengeProgress[],
): Challenge[] {
  return challenges.filter((c) => {
    const progress = progressList.find((p) => p.challengeId === c.id);
    return progress?.completed;
  });
}

export function filterExpiredChallenges(challenges: Challenge[]): Challenge[] {
  return challenges.filter((c) => c.status === "expired");
}

// ─── Time Helpers ────────────────────────────────────────────────────────────

export function getTimeRemaining(endDate: string): string {
  const end = new Date(endDate).getTime();
  const now = Date.now();
  const diff = end - now;

  if (diff <= 0) return "Ended";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) return `${days}d ${hours}h left`;
  return `${hours}h left`;
}

export function isChallengeActive(challenge: Challenge): boolean {
  if (challenge.status !== "active") return false;
  const now = Date.now();
  const start = new Date(challenge.startDate).getTime();
  const end = new Date(challenge.endDate).getTime();
  return now >= start && now <= end;
}

// ─── Auto-Completion Check ───────────────────────────────────────────────────

export type CompletionCheckResult = {
  challengeId: string;
  completed: boolean;
  previouslyCompleted: boolean;
  xpAwarded: number;
};

/**
 * Checks whether any active challenges are now completed based on
 * the user's current progress. Called after a submission is approved.
 */
export function checkCompletionOnApproval(
  challenges: Challenge[],
  progressList: ChallengeProgress[],
): CompletionCheckResult[] {
  const active = filterActiveChallenges(challenges);

  return active.map((challenge) => {
    const progress = progressList.find((p) => p.challengeId === challenge.id);
    const wasCompleted = progress?.completed ?? false;
    const isNowCompleted = (progress?.progress ?? 0) >= challenge.target;

    return {
      challengeId: challenge.id,
      completed: isNowCompleted,
      previouslyCompleted: wasCompleted,
      xpAwarded: isNowCompleted && !wasCompleted ? challenge.rewardXp : 0,
    };
  });
}
