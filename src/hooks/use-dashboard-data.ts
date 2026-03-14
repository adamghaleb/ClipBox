"use client";

import { useMemo } from "react";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { useDB } from "@/lib/supabase/db";
import type { User } from "@/lib/supabase/db";
import {
  mapStoreCampaignToUI,
  mapStoreSubmissionToUI,
  calculateCampaignStats,
} from "@/lib/mappers/campaign-mapper";
import type { CampaignStats } from "@/lib/mappers/campaign-mapper";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type {
  Submission as UISubmission,
  Campaign as UICampaign,
  SocialPlatform,
} from "@/types";
import type { BadgeCheckData } from "@/lib/progression";

// ─── Constants ──────────────────────────────────────────────

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// ─── Metric type ────────────────────────────────────────────

export type DashboardMetric = {
  label: string;
  value: string;
  sparklineColor?: string;
};

// ─── Return type ────────────────────────────────────────────

export type DashboardData = {
  // Auth state
  currentUser: User | null;
  ready: boolean;

  // Timestamps
  lastUpdated: Date;

  // Derived data
  submissions: UISubmission[];
  joinedCampaigns: UICampaign[];
  metricsBarData: DashboardMetric[];

  // Profile
  profileCompletion: number;

  // Progression / gamification
  badgeCheckData: BadgeCheckData;

  // Campaign stats lookup
  getCampaignStats: (campaignId: string) => CampaignStats;

  // Store actions
  requestWithdrawal: (amount: number) => Promise<void>;
};

// ─── Hook ───────────────────────────────────────────────────

export function useDashboardData(): DashboardData {
  const { currentUser, ready } = useProtectedRoute();
  const { campaigns, campaignMembers, getUserSubmissions, requestWithdrawal } =
    useDB();

  const lastUpdated = useMemo(() => new Date(), []);

  // Raw store submissions for the current user
  const storeSubmissions = useMemo(
    () => (ready && currentUser ? getUserSubmissions() : []),
    [ready, currentUser, getUserSubmissions],
  );

  // Map store submissions to UI submissions
  const submissions: UISubmission[] = useMemo(
    () => storeSubmissions.map(mapStoreSubmissionToUI),
    [storeSubmissions],
  );

  // IDs of campaigns the user has actively joined
  const joinedCampaignIds = useMemo(() => {
    if (!currentUser) return [];
    return campaignMembers
      .filter((m) => m.userId === currentUser.id && m.status === "active")
      .map((m) => m.campaignId);
  }, [currentUser, campaignMembers]);

  // Joined campaigns mapped to UI shape
  const joinedCampaigns: UICampaign[] = useMemo(() => {
    const joined = campaigns.filter((c) => joinedCampaignIds.includes(c.id));
    return joined.map(mapStoreCampaignToUI);
  }, [campaigns, joinedCampaignIds]);

  // Metrics bar data
  const metricsBarData: DashboardMetric[] = useMemo(() => {
    const totalViews = storeSubmissions.reduce((sum, s) => sum + s.views, 0);
    const weekAgo = Date.now() - ONE_WEEK_MS;
    const weeksEarnings = storeSubmissions
      .filter(
        (s) =>
          new Date(s.submittedAt).getTime() > weekAgo &&
          s.status === "APPROVED",
      )
      .reduce((sum, s) => sum + s.estimatedEarnings, 0);

    return [
      {
        label: "Total Views",
        value: formatNumber(totalViews),
        sparklineColor: "var(--color-sparkline-blue)",
      },
      {
        label: "Active Campaigns",
        value: joinedCampaignIds.length.toString(),
        sparklineColor: "var(--color-sparkline-brand)",
      },
      {
        label: "This Week",
        value: formatCurrency(weeksEarnings),
        sparklineColor: "var(--color-sparkline-green)",
      },
      {
        label: "Approval Rate",
        value: `${currentUser?.approvalRate ?? 0}%`,
        sparklineColor: "var(--color-sparkline-green)",
      },
    ];
  }, [storeSubmissions, joinedCampaignIds, currentUser]);

  // Profile completion (5 fields)
  const profileCompletion = useMemo(() => {
    if (!currentUser) return 0;
    const fields = [
      currentUser.username,
      currentUser.email,
      currentUser.stripeConnected,
      storeSubmissions.length > 0,
      joinedCampaignIds.length > 0,
    ];
    return fields.filter(Boolean).length;
  }, [currentUser, storeSubmissions, joinedCampaignIds]);

  // Campaign stats lookup (stable reference via closure over storeSubmissions)
  const getCampaignStats = useMemo(() => {
    return (campaignId: string) =>
      calculateCampaignStats(storeSubmissions, campaignId);
  }, [storeSubmissions]);

  // Badge check data for gamification
  const badgeCheckData: BadgeCheckData = useMemo(() => {
    const approvedSubs = storeSubmissions.filter(
      (s) => s.status === "APPROVED",
    );
    const approvedPlatforms = [
      ...new Set(approvedSubs.map((s) => s.platform)),
    ] as SocialPlatform[];
    const uniqueCampaignIds = [
      ...new Set(storeSubmissions.map((s) => s.campaignId)),
    ];

    return {
      approvedSubmissions: currentUser?.approvedSubmissions ?? 0,
      totalSubmissions: currentUser?.totalSubmissions ?? 0,
      approvalRate: currentUser?.approvalRate ?? 0,
      lifetimeEarnings: currentUser?.lifetimeEarnings ?? 0,
      approvedPlatforms,
      campaignCount: uniqueCampaignIds.length,
      submissionDates: storeSubmissions.map((s) => s.submittedAt),
    };
  }, [storeSubmissions, currentUser]);

  return {
    currentUser,
    ready,
    lastUpdated,
    submissions,
    joinedCampaigns,
    metricsBarData,
    profileCompletion,
    badgeCheckData,
    getCampaignStats,
    requestWithdrawal,
  };
}
