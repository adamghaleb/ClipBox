"use client";

import { useMemo, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CelebrationModal } from "@/components/ui/celebration-modal";
import { Button } from "@/components/ui/button";
import {
  calculateTierProgress,
  TIER_COLOR_MAP,
  type TierProgress,
} from "@/lib/progression";
import { cn } from "@/lib/utils";
import { Shield, Star, Zap, Crown, Trophy, ChevronRight } from "lucide-react";

// ─── Tier Icon Mapping ──────────────────────────────────────────────────────

const TIER_ICONS: Record<string, React.ElementType> = {
  Shield,
  Star,
  Zap,
  Crown,
  Trophy,
};

// ─── Component ──────────────────────────────────────────────────────────────

type ProgressionCardProps = {
  approvedClips: number;
  lifetimeEarnings: number;
};

export function ProgressionCard({
  approvedClips,
  lifetimeEarnings,
}: ProgressionCardProps) {
  const progress: TierProgress = useMemo(
    () => calculateTierProgress(approvedClips, lifetimeEarnings),
    [approvedClips, lifetimeEarnings],
  );

  const [showCelebration, setShowCelebration] = useState(false);

  const { currentTier, nextTier, progressPercent, distanceLabel } = progress;
  const colors = TIER_COLOR_MAP[currentTier.color] || TIER_COLOR_MAP.gray;
  const TierIcon = TIER_ICONS[currentTier.icon] || Shield;

  const barColor =
    currentTier.color === "gray"
      ? "bg-text-muted"
      : currentTier.color === "blue"
        ? "bg-status-blue"
        : currentTier.color === "purple"
          ? "bg-status-purple"
          : currentTier.color === "amber"
            ? "bg-status-amber"
            : "bg-status-green";

  const handleClose = useCallback(() => setShowCelebration(false), []);

  return (
    <>
      <Card className="p-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl border",
                colors.bg,
                colors.border,
              )}
            >
              <TierIcon className={cn("h-4.5 w-4.5", colors.text)} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-text-primary">
                  Level {currentTier.level}
                </span>
                <Badge
                  variant={
                    currentTier.color as
                      | "green"
                      | "blue"
                      | "purple"
                      | "amber"
                      | "gray"
                  }
                  className="text-[10px]"
                >
                  {currentTier.name}
                </Badge>
              </div>
              <p className="text-[11px] text-text-muted mt-0.5">Creator Tier</p>
            </div>
          </div>

          {nextTier && (
            <div className="flex items-center gap-1 text-xs text-text-muted">
              <span>Next: {nextTier.name}</span>
              <ChevronRight className="h-3 w-3" />
            </div>
          )}
        </div>

        {/* Progress bar */}
        {nextTier ? (
          <div className="space-y-1.5">
            <Progress
              value={progressPercent}
              max={100}
              className="h-2"
              barClassName={barColor}
            />
            <p className="text-xs text-text-muted">{distanceLabel}</p>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-xl bg-status-green-bg border border-status-green/20 px-3 py-2">
            <Trophy className="h-4 w-4 text-status-green" />
            <span className="text-xs font-medium text-status-green">
              {distanceLabel}
            </span>
          </div>
        )}
      </Card>

      {/* Celebration modal for tier-ups */}
      <CelebrationModal
        open={showCelebration}
        onClose={handleClose}
        title={`Level Up! ${currentTier.name}`}
        subtitle={`You've reached Level ${currentTier.level}. Keep going!`}
        icon={<TierIcon className={cn("h-8 w-8", colors.text)} />}
      >
        <Button variant="primary" size="md" onClick={handleClose}>
          Awesome!
        </Button>
      </CelebrationModal>
    </>
  );
}

// ─── Inline Tier Badge (for use next to creator names) ──────────────────────

export function TierBadge({
  approvedClips,
  lifetimeEarnings,
  compact = false,
}: {
  approvedClips: number;
  lifetimeEarnings: number;
  compact?: boolean;
}) {
  const { currentTier } = useMemo(
    () => calculateTierProgress(approvedClips, lifetimeEarnings),
    [approvedClips, lifetimeEarnings],
  );

  const colors = TIER_COLOR_MAP[currentTier.color] || TIER_COLOR_MAP.gray;
  const TierIcon = TIER_ICONS[currentTier.icon] || Shield;

  if (compact) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5",
          colors.bg,
          colors.border,
        )}
        title={`${currentTier.name} (Level ${currentTier.level})`}
      >
        <TierIcon className={cn("h-3 w-3", colors.text)} />
      </span>
    );
  }

  return (
    <Badge
      variant={
        currentTier.color as "green" | "blue" | "purple" | "amber" | "gray"
      }
      className="text-[10px]"
    >
      <TierIcon className="h-3 w-3 mr-0.5" />
      {currentTier.name}
    </Badge>
  );
}
