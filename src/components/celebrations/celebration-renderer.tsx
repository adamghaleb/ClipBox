"use client";

import { useRouter } from "next/navigation";
import type { MilestoneConfig } from "@/hooks/use-celebrations";
import { FullscreenCelebration } from "./fullscreen-celebration";
import { AchievementUnlock } from "./achievement-unlock";
import { MoneyCounterCelebration } from "./money-counter-celebration";
import { SparkleNotification } from "./sparkle-notification";
import { BadgeUnlock } from "./badge-unlock";
import { ReducedMotionCelebration } from "./reduced-motion-celebration";

type CelebrationRendererProps = {
  celebration: MilestoneConfig | null;
  onClose: () => void;
  prefersReducedMotion: boolean;
};

/**
 * Top-level renderer that picks the right celebration component
 * based on the milestone's variant. Renders nothing when celebration is null.
 */
export function CelebrationRenderer({
  celebration,
  onClose,
  prefersReducedMotion,
}: CelebrationRendererProps) {
  const router = useRouter();

  if (!celebration) return null;

  function handleCta() {
    onClose();
    router.push(celebration!.ctaHref);
  }

  // Reduced motion: text-only for accessibility
  if (prefersReducedMotion) {
    return (
      <ReducedMotionCelebration
        celebration={celebration}
        onClose={onClose}
        onCta={handleCta}
      />
    );
  }

  switch (celebration.variant) {
    case "fullscreen":
      return (
        <FullscreenCelebration
          celebration={celebration}
          onClose={onClose}
          onCta={handleCta}
        />
      );
    case "achievement":
      return (
        <AchievementUnlock
          celebration={celebration}
          onClose={onClose}
          onCta={handleCta}
        />
      );
    case "money-counter":
      return (
        <MoneyCounterCelebration
          celebration={celebration}
          onClose={onClose}
          onCta={handleCta}
        />
      );
    case "sparkle-notification":
      return (
        <SparkleNotification
          celebration={celebration}
          onClose={onClose}
          onCta={handleCta}
        />
      );
    case "badge-unlock":
      return (
        <BadgeUnlock
          celebration={celebration}
          onClose={onClose}
          onCta={handleCta}
        />
      );
    default:
      return null;
  }
}
