"use client";

import { useState, useCallback, useEffect } from "react";

// ─── Tip IDs ───────────────────────────────────────────────
// Each tip has a unique ID, the page it belongs to, and the
// minimum visit count before it appears. This creates a progressive
// disclosure schedule: not all tips appear at once.

export type TipId =
  | "dashboard-sparkline"
  | "campaigns-filters"
  | "campaign-detail-requirements"
  | "submissions-track"
  | "payouts-withdraw"
  | "profile-complete";

export type TipConfig = {
  id: TipId;
  /** Path prefix that activates this tip */
  page: string;
  /** Minimum visit count to the page before showing */
  minVisits: number;
  /** The tip message */
  message: string;
  /** Short title */
  title: string;
};

export const ONBOARDING_TIPS: TipConfig[] = [
  {
    id: "dashboard-sparkline",
    page: "/dashboard",
    minVisits: 1,
    title: "Sparkline Trends",
    message:
      "This sparkline shows your view trend over the past 7 days. Green means growth!",
  },
  {
    id: "campaigns-filters",
    page: "/campaigns",
    minVisits: 1,
    title: "Smart Filters",
    message:
      "Use these filters to find campaigns that match your platform, content style, and game niche.",
  },
  {
    id: "campaign-detail-requirements",
    page: "/campaigns/",
    minVisits: 2,
    title: "Check Requirements",
    message:
      "Always review the requirements and hashtags before submitting. Missed details can lead to rejection.",
  },
  {
    id: "submissions-track",
    page: "/submissions",
    minVisits: 1,
    title: "Submission Tracking",
    message:
      "Track your clip's journey here -- from pending review to approved and paid. Views update daily.",
  },
  {
    id: "payouts-withdraw",
    page: "/payouts",
    minVisits: 2,
    title: "Withdrawals",
    message:
      "Once you earn $10+, you can withdraw to your connected Stripe account. Payouts process within 3-5 days.",
  },
  {
    id: "profile-complete",
    page: "/profile",
    minVisits: 1,
    title: "Complete Your Profile",
    message:
      "A complete profile helps brands find you. Add your social links and verify platforms to unlock more campaigns.",
  },
];

// ─── Local Storage Keys ────────────────────────────────────

const STORAGE_KEY_DISMISSED = "clipbox_tips_dismissed";
const STORAGE_KEY_VISITS = "clipbox_page_visits";
const STORAGE_KEY_ALL_DISMISSED = "clipbox_tips_all_dismissed";

// ─── Hook ──────────────────────────────────────────────────

type OnboardingTipsReturn = {
  /** Get the tip to show on the current page (or null if none/dismissed) */
  getActiveTip: (pathname: string) => TipConfig | null;
  /** Dismiss a single tip */
  dismissTip: (tipId: TipId) => void;
  /** Dismiss all tips (user clicked "Dismiss all") */
  dismissAllTips: () => void;
  /** Re-enable all tips (user wants to "Take a tour") */
  resetAllTips: () => void;
  /** Whether all tips have been globally dismissed */
  allDismissed: boolean;
  /** Record a page visit (call on page mount) */
  recordVisit: (pathname: string) => void;
};

function getFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setToStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

export function useOnboardingTips(): OnboardingTipsReturn {
  const [dismissed, setDismissed] = useState<TipId[]>([]);
  const [visits, setVisits] = useState<Record<string, number>>({});
  const [allDismissed, setAllDismissed] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    setDismissed(getFromStorage<TipId[]>(STORAGE_KEY_DISMISSED, []));
    setVisits(getFromStorage<Record<string, number>>(STORAGE_KEY_VISITS, {}));
    setAllDismissed(getFromStorage<boolean>(STORAGE_KEY_ALL_DISMISSED, false));
  }, []);

  const recordVisit = useCallback((pathname: string) => {
    setVisits((prev) => {
      const updated = { ...prev, [pathname]: (prev[pathname] || 0) + 1 };
      setToStorage(STORAGE_KEY_VISITS, updated);
      return updated;
    });
  }, []);

  const dismissTip = useCallback((tipId: TipId) => {
    setDismissed((prev) => {
      if (prev.includes(tipId)) return prev;
      const updated = [...prev, tipId];
      setToStorage(STORAGE_KEY_DISMISSED, updated);
      return updated;
    });
  }, []);

  const dismissAllTips = useCallback(() => {
    setAllDismissed(true);
    setToStorage(STORAGE_KEY_ALL_DISMISSED, true);
  }, []);

  const resetAllTips = useCallback(() => {
    setDismissed([]);
    setAllDismissed(false);
    setToStorage(STORAGE_KEY_DISMISSED, []);
    setToStorage(STORAGE_KEY_ALL_DISMISSED, false);
  }, []);

  const getActiveTip = useCallback(
    (pathname: string): TipConfig | null => {
      if (allDismissed) return null;

      // Find tips that match the current page path
      const matchingTips = ONBOARDING_TIPS.filter(
        (tip) => pathname.startsWith(tip.page) && !dismissed.includes(tip.id),
      );

      if (matchingTips.length === 0) return null;

      // Return the first tip whose minVisits threshold has been met
      const pageVisits = visits[pathname] || 0;
      return matchingTips.find((tip) => pageVisits >= tip.minVisits) ?? null;
    },
    [dismissed, visits, allDismissed],
  );

  return {
    getActiveTip,
    dismissTip,
    dismissAllTips,
    resetAllTips,
    allDismissed,
    recordVisit,
  };
}
