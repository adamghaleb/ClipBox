"use client";

import { useMemo } from "react";
import {
  Award,
  Flame,
  Shield,
  Star,
  Trophy,
  Zap,
  Film,
  CheckCircle,
  Eye,
  DollarSign,
} from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  BADGE_DEFINITIONS,
  RANK_COLORS,
  RANK_BG_COLORS,
  getNextRankThreshold,
} from "@/lib/gamification";
import type { RankTier } from "@/lib/gamification";
import type { User } from "@/lib/supabase/db";

// ─── Rank Icon Map ─────────────────────────────────────────

const RANK_ICONS: Record<RankTier, typeof Shield> = {
  Rookie: Shield,
  Bronze: Award,
  Silver: Star,
  Gold: Trophy,
  Platinum: Zap,
  Diamond: Star,
};

// ─── Badge Icon Map ────────────────────────────────────────

const BADGE_ICONS: Record<string, typeof Film> = {
  film: Film,
  "check-circle": CheckCircle,
  eye: Eye,
  flame: Flame,
  "fire-extinguisher": Flame,
  "dollar-sign": DollarSign,
};

// ─── Props ─────────────────────────────────────────────────

type GamificationCardProps = {
  user: User;
};

export function GamificationCard({ user }: GamificationCardProps) {
  const rank = (user.rank || "Rookie") as RankTier;
  const RankIcon = RANK_ICONS[rank] || Shield;
  const rankColor = RANK_COLORS[rank] || RANK_COLORS.Rookie;
  const rankBg = RANK_BG_COLORS[rank] || RANK_BG_COLORS.Rookie;

  // XP progress to next rank
  const xpProgress = useMemo(() => {
    const next = getNextRankThreshold(user.xp);
    if (!next) return { percent: 100, label: "Max Rank" };

    // Find current rank threshold
    const currentThreshold =
      rank === "Rookie"
        ? 0
        : rank === "Bronze"
          ? 500
          : rank === "Silver"
            ? 2000
            : rank === "Gold"
              ? 5000
              : rank === "Platinum"
                ? 15000
                : 50000;

    const range = next.xpRequired - currentThreshold;
    const progress = user.xp - currentThreshold;
    const percent = Math.min(100, Math.round((progress / range) * 100));

    return {
      percent,
      label: `${user.xp.toLocaleString()} / ${next.xpRequired.toLocaleString()} XP to ${next.nextRank}`,
    };
  }, [user.xp, rank]);

  const earnedBadges = new Set(user.badges || []);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[11px] text-text-muted">
            Rank & Progress
          </h3>
          {/* Streak */}
          <div className="flex items-center gap-1.5">
            <Flame
              className={cn(
                "h-4 w-4",
                user.streak > 0
                  ? "text-orange-400"
                  : "text-text-muted opacity-40",
              )}
            />
            <span
              className={cn(
                "text-sm font-bold tabular-nums",
                user.streak > 0 ? "text-orange-400" : "text-text-muted",
              )}
            >
              {user.streak}
            </span>
            <span className="text-xs text-text-muted">day streak</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Rank Display */}
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-12 w-12 items-center justify-center rounded-xl",
              rankBg,
            )}
          >
            <RankIcon className={cn("h-6 w-6", rankColor)} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={cn("text-lg font-bold", rankColor)}>{rank}</p>
            <p className="text-xs text-text-muted">
              {user.xp.toLocaleString()} XP
            </p>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2 w-full rounded-full bg-bg-elevated overflow-hidden">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500 ease-out"
              style={{ width: `${xpProgress.percent}%` }}
            />
          </div>
          <p className="text-[11px] text-text-muted">{xpProgress.label}</p>
        </div>

        {/* Badge Grid */}
        <div>
          <p className="text-xs font-medium text-text-secondary mb-2">Badges</p>
          <div className="grid grid-cols-3 gap-2">
            {BADGE_DEFINITIONS.map((badge) => {
              const earned = earnedBadges.has(badge.id);
              const IconComponent = BADGE_ICONS[badge.icon] || Award;

              return (
                <div
                  key={badge.id}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border p-2.5 transition-all",
                    earned
                      ? "border-brand/30 bg-brand/5"
                      : "border-border bg-bg-elevated opacity-40",
                  )}
                  title={badge.description}
                >
                  <IconComponent
                    className={cn(
                      "h-4 w-4",
                      earned ? "text-brand" : "text-text-muted",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[10px] text-center leading-tight",
                      earned ? "text-text-primary" : "text-text-muted",
                    )}
                  >
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
