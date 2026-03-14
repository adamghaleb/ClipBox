"use client";

import { useState, useCallback, useEffect, useRef } from "react";

// ─── Milestone types ───────────────────────────────────────

export type MilestoneId =
  | "onboarding-complete"
  | "first-approved-submission"
  | "first-payout"
  | "ten-submissions"
  | "profile-100-complete";

export type CelebrationVariant =
  | "fullscreen"
  | "achievement"
  | "money-counter"
  | "sparkle-notification"
  | "badge-unlock";

export type MilestoneConfig = {
  id: MilestoneId;
  variant: CelebrationVariant;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  /** Reduced-motion fallback text */
  reducedMotionText: string;
};

export const MILESTONES: MilestoneConfig[] = [
  {
    id: "onboarding-complete",
    variant: "fullscreen",
    title: "Welcome to ClipBox!",
    subtitle:
      "Your profile is set up. Time to find your first campaign and start earning.",
    ctaLabel: "Browse Campaigns",
    ctaHref: "/campaigns",
    reducedMotionText: "Onboarding complete! Browse campaigns to get started.",
  },
  {
    id: "first-approved-submission",
    variant: "achievement",
    title: "First Clip Approved!",
    subtitle:
      "Your submission has been approved and views are being tracked. Earnings start rolling in!",
    ctaLabel: "View Submissions",
    ctaHref: "/submissions",
    reducedMotionText: "Your first submission has been approved!",
  },
  {
    id: "first-payout",
    variant: "money-counter",
    title: "First Payout!",
    subtitle: "You just earned your first payment on ClipBox. Keep creating!",
    ctaLabel: "View Payouts",
    ctaHref: "/payouts",
    reducedMotionText: "Congratulations on your first payout!",
  },
  {
    id: "ten-submissions",
    variant: "sparkle-notification",
    title: "10 Submissions!",
    subtitle: "You've submitted 10 clips. You're becoming a ClipBox pro!",
    ctaLabel: "View Dashboard",
    ctaHref: "/dashboard",
    reducedMotionText: "Milestone reached: 10 submissions!",
  },
  {
    id: "profile-100-complete",
    variant: "badge-unlock",
    title: "Profile Complete!",
    subtitle:
      "Your profile is 100% complete. Brands are more likely to feature you now.",
    ctaLabel: "View Profile",
    ctaHref: "/profile",
    reducedMotionText: "Your profile is now 100% complete!",
  },
];

// ─── Storage ───────────────────────────────────────────────

const STORAGE_KEY = "clipbox_celebrations_fired";

function getFiredMilestones(): MilestoneId[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFiredMilestone(id: MilestoneId) {
  if (typeof window === "undefined") return;
  try {
    const current = getFiredMilestones();
    if (!current.includes(id)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...current, id]));
    }
  } catch {
    // silently ignore
  }
}

// ─── Hook ──────────────────────────────────────────────────

type CelebrationsReturn = {
  /** The currently active celebration to show (if any) */
  activeCelebration: MilestoneConfig | null;
  /** Close the current celebration */
  closeCelebration: () => void;
  /** Trigger a milestone celebration (only fires once per milestone) */
  triggerMilestone: (id: MilestoneId) => void;
  /** Check if a milestone has already been celebrated */
  hasCelebrated: (id: MilestoneId) => boolean;
  /** Whether the user prefers reduced motion */
  prefersReducedMotion: boolean;
};

export function useCelebrations(): CelebrationsReturn {
  const [activeCelebration, setActiveCelebration] =
    useState<MilestoneConfig | null>(null);
  const [fired, setFired] = useState<MilestoneId[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const queueRef = useRef<MilestoneConfig[]>([]);

  // Hydrate from localStorage
  useEffect(() => {
    setFired(getFiredMilestones());
    // Check prefers-reduced-motion
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const triggerMilestone = useCallback(
    (id: MilestoneId) => {
      // Only fire once per milestone ever
      if (fired.includes(id)) return;

      const config = MILESTONES.find((m) => m.id === id);
      if (!config) return;

      saveFiredMilestone(id);
      setFired((prev) => [...prev, id]);

      // If there's already a celebration showing, queue this one
      if (activeCelebration) {
        queueRef.current.push(config);
        return;
      }

      setActiveCelebration(config);
    },
    [fired, activeCelebration],
  );

  const closeCelebration = useCallback(() => {
    setActiveCelebration(null);
    // Show next queued celebration after a small delay
    if (queueRef.current.length > 0) {
      const next = queueRef.current.shift()!;
      setTimeout(() => setActiveCelebration(next), 500);
    }
  }, []);

  const hasCelebrated = useCallback(
    (id: MilestoneId) => fired.includes(id),
    [fired],
  );

  return {
    activeCelebration,
    closeCelebration,
    triggerMilestone,
    hasCelebrated,
    prefersReducedMotion,
  };
}
