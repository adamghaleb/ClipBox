"use client";

import { useMemo, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { CelebrationModal } from "@/components/ui/celebration-modal";
import { Button } from "@/components/ui/button";
import {
  BADGES,
  calculateEarnedBadges,
  TIER_COLOR_MAP,
  type BadgeId,
  type BadgeCheckData,
  type AchievementBadge,
} from "@/lib/progression";
import { cn } from "@/lib/utils";
import {
  Swords,
  Flame,
  Globe,
  Target,
  DollarSign,
  Medal,
  Lock,
} from "lucide-react";

// ─── Badge Icon Mapping ─────────────────────────────────────────────────────

const BADGE_ICONS: Record<string, React.ElementType> = {
  Swords,
  Flame,
  Globe,
  Target,
  DollarSign,
  Medal,
};

// ─── Single Badge Item ──────────────────────────────────────────────────────

function BadgeItem({
  badge,
  earned,
  onClick,
}: {
  badge: AchievementBadge;
  earned: boolean;
  onClick?: () => void;
}) {
  const colors = TIER_COLOR_MAP[badge.color] || TIER_COLOR_MAP.gray;
  const Icon = BADGE_ICONS[badge.icon] || Medal;

  return (
    <button
      onClick={earned ? onClick : undefined}
      disabled={!earned}
      className={cn(
        "group flex flex-col items-center gap-2 rounded-xl border p-3 transition-all duration-200",
        earned
          ? cn(
              colors.border,
              "bg-bg-card hover:bg-bg-card-hover cursor-pointer",
            )
          : "border-border bg-bg-elevated/50 opacity-50 cursor-default",
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full border",
          earned
            ? cn(colors.bg, colors.border)
            : "bg-bg-elevated border-border",
        )}
      >
        {earned ? (
          <Icon className={cn("h-5 w-5", colors.text)} />
        ) : (
          <Lock className="h-4 w-4 text-text-muted" />
        )}
      </div>
      <div className="text-center">
        <p
          className={cn(
            "text-xs font-semibold",
            earned ? "text-text-primary" : "text-text-muted",
          )}
        >
          {badge.name}
        </p>
        <p className="text-[10px] text-text-muted leading-tight mt-0.5">
          {badge.description}
        </p>
      </div>
    </button>
  );
}

// ─── Badge Showcase ─────────────────────────────────────────────────────────

type BadgeShowcaseProps = {
  data: BadgeCheckData;
};

export function BadgeShowcase({ data }: BadgeShowcaseProps) {
  const earnedBadgeIds = useMemo(() => calculateEarnedBadges(data), [data]);
  const earnedSet = useMemo(() => new Set(earnedBadgeIds), [earnedBadgeIds]);

  const [celebrateBadge, setCelebrateBadge] = useState<AchievementBadge | null>(
    null,
  );

  const handleClose = useCallback(() => setCelebrateBadge(null), []);

  const allBadges = Object.values(BADGES);
  const earnedCount = earnedBadgeIds.length;
  const totalCount = allBadges.length;

  return (
    <>
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-text-primary">
            Achievements
          </h3>
          <span className="text-xs text-text-muted font-mono">
            {earnedCount}/{totalCount}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {allBadges.map((badge) => (
            <BadgeItem
              key={badge.id}
              badge={badge}
              earned={earnedSet.has(badge.id)}
              onClick={() => setCelebrateBadge(badge)}
            />
          ))}
        </div>
      </Card>

      {/* Badge detail celebration */}
      {celebrateBadge && (
        <CelebrationModal
          open={!!celebrateBadge}
          onClose={handleClose}
          title={celebrateBadge.name}
          subtitle={celebrateBadge.description}
          confetti={false}
          icon={(() => {
            const Icon = BADGE_ICONS[celebrateBadge.icon] || Medal;
            const colors =
              TIER_COLOR_MAP[celebrateBadge.color] || TIER_COLOR_MAP.gray;
            return <Icon className={cn("h-8 w-8", colors.text)} />;
          })()}
        >
          <Button variant="secondary" size="md" onClick={handleClose}>
            Close
          </Button>
        </CelebrationModal>
      )}
    </>
  );
}
