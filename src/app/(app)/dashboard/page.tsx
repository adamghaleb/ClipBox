"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useRealtimeNotifications } from "@/hooks/use-realtime";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { DashboardMetricsSection } from "@/components/dashboard/dashboard-metrics-section";
import { ActiveCampaignsSection } from "@/components/dashboard/active-campaigns-section";
import { SubmissionsFeedSection } from "@/components/dashboard/submissions-feed-section";
import { DiscordCtaBanner } from "@/components/dashboard/discord-cta-banner";
import { DateRangeFilter } from "@/components/dashboard/date-range-filter";
import { ProgressionCard } from "@/components/dashboard/progression-card";
import { BadgeShowcase } from "@/components/ui/badge-showcase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardEmpty } from "@/components/empty-states";
import { ContextualTooltip } from "@/components/onboarding/contextual-tooltip";
import { useOnboardingTips } from "@/hooks/use-onboarding-tips";
import { useCelebrations } from "@/hooks/use-celebrations";
import { useDateRange } from "@/hooks/use-date-range";
import { useLiveData } from "@/hooks/use-live-data";
import {
  useOnboardingStore,
  useRecentlyViewedStore,
  useSubmissionDraftStore,
} from "@/lib/store";
import { mockCampaigns } from "@/lib/mock-data";
import { formatTimeAgo } from "@/lib/utils";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  FileVideo,
  Sparkles,
} from "lucide-react";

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
  const pathname = usePathname();
  const { getActiveTip, dismissTip, dismissAllTips, recordVisit } =
    useOnboardingTips();
  const { triggerMilestone } = useCelebrations();
  const dateRange = useDateRange();
  const liveData = useLiveData();

  // Record page visit for progressive tip schedule
  useEffect(() => {
    recordVisit(pathname);
  }, [pathname, recordVisit]);

  // Subscribe to realtime notifications
  useRealtimeNotifications();

  // Onboarding / drafts / recently viewed stores
  const completedOnboarding = useOnboardingStore((s) => s.completedOnboarding);
  const lastOnboardingStep = useOnboardingStore((s) => s.lastOnboardingStep);
  const recentCampaigns = useRecentlyViewedStore((s) => s.recentCampaigns);
  const drafts = useSubmissionDraftStore((s) => s.drafts);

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

  // Check for milestone celebrations
  useEffect(() => {
    if (submissions.length >= 10) {
      triggerMilestone("ten-submissions");
    }
  }, [submissions.length, triggerMilestone]);

  if (!ready || !currentUser) {
    return null;
  }

  // Find campaigns with saved drafts
  const draftEntries = Object.entries(drafts);
  const hasDrafts = draftEntries.length > 0;

  const activeTip = getActiveTip(pathname);

  // Show empty state when user has no submissions and no joined campaigns
  const isNewUser = submissions.length === 0 && joinedCampaigns.length === 0;

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* ═══ PAGE HEADER (F-pattern: top bar) ═══════════════ */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
            <p className="text-sm text-text-muted mt-1">
              Track your campaigns, submissions, and earnings
            </p>
          </div>
          <DateRangeFilter
            preset={dateRange.preset}
            label={dateRange.label}
            onPresetChange={dateRange.setPreset}
            onCustomRange={dateRange.setCustomRange}
          />
        </div>

        {isNewUser ? (
          <DashboardEmpty />
        ) : (
          <>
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
                        {draftEntries.length > 1 ? "s" : ""}. Pick up where you
                        left off.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {draftEntries.slice(0, 2).map(([campaignId]) => {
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

            {/* Recently Viewed Campaigns */}
            {recentCampaigns.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-text-muted" />
                    <h2 className="text-[11px] font-mono font-semibold uppercase tracking-widest text-text-muted">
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
                    const campaign = mockCampaigns.find(
                      (c) => c.id === recent.id,
                    );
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

            {/* ── Activity ───────────────────────────────────────────── */}
            <SectionLabel>Activity</SectionLabel>

            <ActiveCampaignsSection
              campaigns={joinedCampaigns}
              getCampaignStats={getCampaignStats}
            />

            <SubmissionsFeedSection submissions={submissions} />

            <DiscordCtaBanner />

            {/* Contextual tooltip for dashboard */}
            {activeTip?.id === "dashboard-sparkline" && (
              <ContextualTooltip
                tip={activeTip}
                onDismiss={dismissTip}
                onDismissAll={dismissAllTips}
                position="bottom"
                className="left-4"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
