"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { SubmissionRow } from "@/components/dashboard/submission-row";
import { ActiveCampaignCard } from "@/components/dashboard/active-campaign-card";
import { mockCampaigns, mockSubmissions } from "@/lib/mock-data";
import { formatCurrency, formatTimeAgo } from "@/lib/utils";
import {
  useOnboardingStore,
  useRecentlyViewedStore,
  useSubmissionDraftStore,
} from "@/lib/store";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  FileVideo,
  Sparkles,
} from "lucide-react";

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

// Simulate "joined" campaigns -- first 3 active ones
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
  const [currentPage, setCurrentPage] = useState(1);
  const completedOnboarding = useOnboardingStore((s) => s.completedOnboarding);
  const lastOnboardingStep = useOnboardingStore((s) => s.lastOnboardingStep);
  const recentCampaigns = useRecentlyViewedStore((s) => s.recentCampaigns);
  const drafts = useSubmissionDraftStore((s) => s.drafts);

  const totalPages = Math.ceil(mockSubmissions.length / ITEMS_PER_PAGE);
  const paginatedSubmissions = mockSubmissions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  // Find campaigns with saved drafts
  const draftEntries = Object.entries(drafts);
  const hasDrafts = draftEntries.length > 0;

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

        {/* Incomplete Onboarding Nudge */}
        {!completedOnboarding && lastOnboardingStep > 0 && (
          <div className="mb-6">
            <Card className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-status-amber/5 via-transparent to-transparent pointer-events-none" />
              <div className="relative flex items-center gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-amber-bg">
                  <AlertTriangle className="h-5 w-5 text-status-amber" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-text-primary">
                    Complete Your Profile Setup
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    You left onboarding at step {lastOnboardingStep} of 6.
                    Finish setup to get recommended for campaigns.
                  </p>
                </div>
                <Link href="/onboarding">
                  <Button variant="outline" size="sm" className="shrink-0">
                    Resume Setup
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        )}

        {/* Incomplete Submission Drafts */}
        {hasDrafts && (
          <div className="mb-6">
            <Card className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-brand/5 via-transparent to-transparent pointer-events-none" />
              <div className="relative flex items-center gap-4 p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10">
                  <FileVideo className="h-5 w-5 text-brand" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-text-primary">
                    Resume Incomplete Submission
                    {draftEntries.length > 1 ? "s" : ""}
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    You have {draftEntries.length} saved draft
                    {draftEntries.length > 1 ? "s" : ""}. Pick up where you left
                    off.
                  </p>
                </div>
                <div className="flex gap-2">
                  {draftEntries.slice(0, 2).map(([campaignId, draft]) => {
                    const campaign = mockCampaigns.find(
                      (c) => c.id === campaignId,
                    );
                    return (
                      <Link key={campaignId} href={`/submit/${campaignId}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="shrink-0"
                        >
                          {campaign?.name
                            ? campaign.name.slice(0, 20) +
                              (campaign.name.length > 20 ? "..." : "")
                            : "Resume"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Summary Metrics Bar */}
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

        {/* Recently Viewed Campaigns */}
        {recentCampaigns.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-text-muted" />
                <h2 className="text-lg font-semibold text-text-primary">
                  Recently Viewed
                </h2>
              </div>
              <Link
                href="/campaigns"
                className="text-xs font-medium text-brand hover:text-brand-light transition-colors"
              >
                Browse all
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
              {recentCampaigns.slice(0, 5).map((recent) => {
                const campaign = mockCampaigns.find((c) => c.id === recent.id);
                if (!campaign) return null;
                return (
                  <Link
                    key={recent.id}
                    href={`/campaigns/${campaign.slug}`}
                    className="flex shrink-0 items-center gap-3 rounded-xl border border-border bg-bg-card px-4 py-3 transition-colors hover:bg-bg-card-hover min-w-[220px]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-bg-elevated">
                      <Sparkles className="h-4 w-4 text-brand" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">
                        {recent.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-text-muted">
                          {recent.ownerName}
                        </p>
                        <span className="text-[10px] text-text-muted">
                          {formatTimeAgo(new Date(recent.viewedAt))}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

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
                No submissions yet. Join a campaign and submit your first video.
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
              {/* Discord Icon */}
              <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-[#5865F2]/20">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#5865F2">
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
      </div>
    </div>
  );
}
