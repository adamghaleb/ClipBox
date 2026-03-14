"use client";

import { useDashboardData } from "@/hooks/use-dashboard-data";
import { DashboardMetricsSection } from "@/components/dashboard/dashboard-metrics-section";
import { ActiveCampaignsSection } from "@/components/dashboard/active-campaigns-section";
import { SubmissionsFeedSection } from "@/components/dashboard/submissions-feed-section";
import { DiscordCtaBanner } from "@/components/dashboard/discord-cta-banner";

export default function DashboardPage() {
  const {
    currentUser,
    ready,
    lastUpdated,
    submissions,
    joinedCampaigns,
    metricsBarData,
    profileCompletion,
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

        <DashboardMetricsSection
          currentUser={currentUser}
          metricsBarData={metricsBarData}
          lastUpdated={lastUpdated}
          profileCompletion={profileCompletion}
          onWithdraw={() =>
            requestWithdrawal(currentUser.availableBalance)
          }
        />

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
