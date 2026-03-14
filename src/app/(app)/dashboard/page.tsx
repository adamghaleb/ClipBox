"use client";

import { useRealtimeNotifications } from "@/hooks/use-realtime";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { DashboardMetricsSection } from "@/components/dashboard/dashboard-metrics-section";
import { ActiveCampaignsSection } from "@/components/dashboard/active-campaigns-section";
import { SubmissionsFeedSection } from "@/components/dashboard/submissions-feed-section";
import { DiscordCtaBanner } from "@/components/dashboard/discord-cta-banner";
import { ProgressionCard } from "@/components/dashboard/progression-card";
import { BadgeShowcase } from "@/components/ui/badge-showcase";

// ─── Section Header ─────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-text-muted">
        {children}
      </h2>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

// ─── Page Component ─────────────────────────────────────────────────────────

export default function DashboardPage() {
  // Subscribe to realtime notifications
  useRealtimeNotifications();

  const {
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
  } = useDashboardData();

  if (!ready || !currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-muted mt-1">
            Track your campaigns, submissions, and earnings
          </p>
        </div>

        {/* ── Earnings & Views (Primary) ─────────────────────────── */}
        <SectionLabel>Earnings & Views</SectionLabel>

        <DashboardMetricsSection
          currentUser={currentUser}
          metricsBarData={metricsBarData}
          lastUpdated={lastUpdated}
          profileCompletion={profileCompletion}
          onWithdraw={() => requestWithdrawal(currentUser.availableBalance)}
        />

        {/* ── Performance ────────────────────────────────────────── */}
        <SectionLabel>Performance</SectionLabel>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <ProgressionCard
            approvedClips={currentUser.approvedSubmissions}
            lifetimeEarnings={currentUser.lifetimeEarnings}
          />
          <BadgeShowcase data={badgeCheckData} />
        </div>

        {/* ── Activity ───────────────────────────────────────────── */}
        <SectionLabel>Activity</SectionLabel>

        <ActiveCampaignsSection
          campaigns={joinedCampaigns}
          getCampaignStats={getCampaignStats}
        />

        <SubmissionsFeedSection submissions={submissions} />

        <DiscordCtaBanner />
      </div>
    </div>
  );
}
