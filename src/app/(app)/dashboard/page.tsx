"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { SubmissionRow } from "@/components/dashboard/submission-row";
import { ActiveCampaignCard } from "@/components/dashboard/active-campaign-card";
import { DashboardEmpty } from "@/components/empty-states";
import { ContextualTooltip } from "@/components/onboarding/contextual-tooltip";
import { useOnboardingTips } from "@/hooks/use-onboarding-tips";
import { useCelebrations } from "@/hooks/use-celebrations";
import { mockCampaigns, mockSubmissions } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

// Derived data from mock submissions
const approvedSubmissions = mockSubmissions.filter(
  (s) => s.status === "APPROVED",
);
const pendingSubmissions = mockSubmissions.filter(
  (s) => s.status === "PENDING_REVIEW",
);

const availableBalance = approvedSubmissions.reduce(
  (sum, s) => sum + s.paidOut,
  0,
);
const pendingBalance =
  approvedSubmissions.reduce((sum, s) => sum + s.estimatedEarnings, 0) -
  availableBalance +
  pendingSubmissions.reduce((sum, s) => sum + s.estimatedEarnings, 0);
const lifetimeEarnings = mockSubmissions.reduce(
  (sum, s) => sum + s.estimatedEarnings,
  0,
);
const approvalRate = Math.round(
  (approvedSubmissions.length / mockSubmissions.length) * 100,
);

// Simulate "joined" campaigns — first 3 active ones
const joinedCampaigns = mockCampaigns
  .filter((c) => c.status === "ACTIVE")
  .slice(0, 3);

// Per-campaign stats from submissions
function getCampaignStats(campaignId: string) {
  const subs = mockSubmissions.filter((s) => s.campaignId === campaignId);
  return {
    views: subs.reduce((sum, s) => sum + s.viewCount, 0),
    earnings: subs.reduce((sum, s) => sum + s.estimatedEarnings, 0),
    count: subs.length,
  };
}

const ITEMS_PER_PAGE = 10;

export default function DashboardPage() {
  const pathname = usePathname();
  const [currentPage, setCurrentPage] = useState(1);

  const { getActiveTip, dismissTip, dismissAllTips, recordVisit } =
    useOnboardingTips();
  const { triggerMilestone } = useCelebrations();

  // Record page visit for progressive tip schedule
  useEffect(() => {
    recordVisit(pathname);
  }, [pathname, recordVisit]);

  // Check for milestone celebrations
  useEffect(() => {
    // 10 submissions milestone
    if (mockSubmissions.length >= 10) {
      triggerMilestone("ten-submissions");
    }
  }, [triggerMilestone]);

  const totalPages = Math.ceil(mockSubmissions.length / ITEMS_PER_PAGE);
  const paginatedSubmissions = mockSubmissions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const activeTip = getActiveTip(pathname);

  // Show empty state when user has no submissions and no joined campaigns
  const isNewUser =
    mockSubmissions.length === 0 && joinedCampaigns.length === 0;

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

        {isNewUser ? (
          <DashboardEmpty />
        ) : (
          <>
            {/* Summary Metrics Bar */}
            <div className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard
                  title="Available Balance"
                  value={formatCurrency(availableBalance)}
                  valueColor="green"
                  action={{
                    label: "Withdraw",
                    onClick: () => {
                      /* navigate to payouts */
                    },
                  }}
                />
                <StatCard
                  title="Pending Balance"
                  value={formatCurrency(pendingBalance)}
                  valueColor="amber"
                  tooltip="Earning but in 7-day clearing window"
                />
                <StatCard
                  title="Lifetime Earnings"
                  value={formatCurrency(lifetimeEarnings)}
                  valueColor="white"
                />
                <StatCard
                  title="Approval Rate"
                  value={`${approvalRate}%`}
                  valueColor={approvalRate >= 70 ? "green" : "amber"}
                  subtitle={`Based on ${mockSubmissions.length} submissions`}
                />
              </div>
              {/* Contextual tooltip for dashboard sparklines */}
              {activeTip?.id === "dashboard-sparkline" && (
                <ContextualTooltip
                  tip={activeTip}
                  onDismiss={dismissTip}
                  onDismissAll={dismissAllTips}
                  position="bottom"
                  className="left-4"
                />
              )}
            </div>

            {/* Active Campaigns Row */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">
                  Active Campaigns
                </h2>
                <span className="text-xs text-text-muted">
                  {joinedCampaigns.length} joined
                </span>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
                {joinedCampaigns.map((campaign) => {
                  const stats = getCampaignStats(campaign.id);
                  return (
                    <ActiveCampaignCard
                      key={campaign.id}
                      campaign={campaign}
                      yourViews={stats.views}
                      estEarnings={stats.earnings}
                      submissionCount={stats.count}
                    />
                  );
                })}
              </div>
            </div>

            {/* Submissions Feed */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">
                  Submissions
                </h2>
                <Badge variant="gray">{mockSubmissions.length} total</Badge>
              </div>

              <Card className="overflow-hidden">
                {/* Table Header */}
                <div className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] md:grid-cols-[1.5fr_1fr_0.7fr_0.7fr_0.7fr_0.7fr] items-center gap-3 px-4 py-2.5 border-b border-border bg-bg-elevated/50 text-xs text-text-muted font-medium uppercase tracking-wider">
                  <span>Video</span>
                  <span>Campaign</span>
                  <span>Date</span>
                  <span>Status</span>
                  <span className="text-right">Views</span>
                  <span className="text-right">Earnings</span>
                </div>

                {/* Rows */}
                {paginatedSubmissions.map((submission) => (
                  <SubmissionRow key={submission.id} submission={submission} />
                ))}

                {/* Empty state */}
                {paginatedSubmissions.length === 0 && (
                  <div className="px-4 py-12 text-center text-text-muted text-sm">
                    No submissions yet. Join a campaign and submit your first
                    video.
                  </div>
                )}
              </Card>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <Button
                        key={page}
                        variant={page === currentPage ? "primary" : "ghost"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="w-8 h-8 p-0"
                      >
                        {page}
                      </Button>
                    ),
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>

            {/* Discord CTA Banner */}
            <Card className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#5865F2]/15 via-brand/10 to-transparent pointer-events-none" />
              <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-[#5865F2]/20">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="#5865F2"
                    >
                      <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      Join the ClipBox Discord
                    </h3>
                    <p className="text-sm text-text-muted mt-0.5">
                      Get new campaign alerts and tips from top clippers.
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 border-[#5865F2]/40 text-[#5865F2] hover:bg-[#5865F2]/10"
                  onClick={() =>
                    window.open("https://discord.gg/clipbox", "_blank")
                  }
                >
                  Join Discord
                </Button>
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
