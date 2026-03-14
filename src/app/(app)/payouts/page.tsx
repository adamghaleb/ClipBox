"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { StatCard } from "@/components/dashboard/stat-card";
import { PayoutsEmpty } from "@/components/empty-states";
import { ContextualTooltip } from "@/components/onboarding/contextual-tooltip";
import { useOnboardingTips } from "@/hooks/use-onboarding-tips";
import { useCelebrations } from "@/hooks/use-celebrations";
import { mockSubmissions, mockPayouts } from "@/lib/mock-data";
import { formatCurrency, formatNumber, formatTimeAgo } from "@/lib/utils";

// Derived data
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

type SortField = "views" | "earned";
type SortDirection = "asc" | "desc";

const payoutStatusConfig: Record<
  string,
  { label: string; variant: "green" | "amber" | "red" | "gray" }
> = {
  COMPLETED: { label: "Completed", variant: "green" },
  PROCESSING: { label: "Processing", variant: "amber" },
  PENDING: { label: "Pending", variant: "gray" },
  FAILED: { label: "Failed", variant: "red" },
};

function truncateUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname;
    if (path.length > 20) {
      return parsed.hostname + path.slice(0, 18) + "...";
    }
    return parsed.hostname + path;
  } catch {
    return url.length > 30 ? url.slice(0, 28) + "..." : url;
  }
}

export default function PayoutsPage() {
  const pathname = usePathname();
  const [sortField, setSortField] = useState<SortField>("earned");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const hasStripeSetup = false; // Show empty state by default

  const { getActiveTip, dismissTip, dismissAllTips, recordVisit } =
    useOnboardingTips();
  const { triggerMilestone } = useCelebrations();

  // Record page visit for progressive tip schedule
  useEffect(() => {
    recordVisit(pathname);
  }, [pathname, recordVisit]);

  // Check for first payout celebration
  useEffect(() => {
    if (mockPayouts.some((p) => p.status === "COMPLETED")) {
      triggerMilestone("first-payout");
    }
  }, [triggerMilestone]);

  const activeTip = getActiveTip(pathname);
  const isNewUser =
    approvedSubmissions.length === 0 && mockPayouts.length === 0;

  const sortedEarnings = [...approvedSubmissions].sort((a, b) => {
    const aVal = sortField === "views" ? a.viewCount : a.estimatedEarnings;
    const bVal = sortField === "views" ? b.viewCount : b.estimatedEarnings;
    return sortDir === "desc" ? bVal - aVal : aVal - bVal;
  });

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(sortDir === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  function SortIcon({ field }: { field: SortField }) {
    const isActive = sortField === field;
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`inline ml-1 transition-transform ${
          isActive ? "text-text-primary" : "text-text-muted"
        } ${isActive && sortDir === "asc" ? "rotate-180" : ""}`}
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    );
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary">Payouts</h1>
          <p className="text-sm text-text-muted mt-1">
            Track your earnings and manage withdrawals
          </p>
        </div>

        {isNewUser ? (
          <PayoutsEmpty />
        ) : (
          <>
            {/* Balance Cards */}
            <div className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <StatCard
                  title="Available Balance"
                  value={formatCurrency(availableBalance)}
                  valueColor="green"
                  action={{
                    label: "Withdraw",
                    onClick: () => {
                      /* withdrawal flow */
                    },
                  }}
                />
                <StatCard
                  title="Pending Balance"
                  value={formatCurrency(pendingBalance)}
                  valueColor="amber"
                  tooltip="Approved earnings still in the 7-day clearing window. Once cleared, they move to your available balance."
                />
                <StatCard
                  title="Lifetime Earnings"
                  value={formatCurrency(lifetimeEarnings)}
                  valueColor="white"
                />
              </div>
              {/* Contextual tooltip for payouts */}
              {activeTip?.id === "payouts-withdraw" && (
                <ContextualTooltip
                  tip={activeTip}
                  onDismiss={dismissTip}
                  onDismissAll={dismissAllTips}
                  position="bottom"
                  className="left-4"
                />
              )}
            </div>

            {/* Earnings Table */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">
                  Earnings Breakdown
                </h2>
                <Badge variant="green">
                  {approvedSubmissions.length} approved clip
                  {approvedSubmissions.length !== 1 ? "s" : ""}
                </Badge>
              </div>

              <Card className="overflow-hidden">
                {/* Table Header */}
                <div className="grid grid-cols-[1.5fr_1fr_0.8fr_0.8fr] items-center gap-3 px-4 py-2.5 border-b border-border bg-bg-elevated/50 text-xs text-text-muted font-medium uppercase tracking-wider">
                  <span>Video</span>
                  <span>Campaign</span>
                  <button
                    type="button"
                    onClick={() => handleSort("views")}
                    className="text-right cursor-pointer hover:text-text-secondary transition-colors flex items-center justify-end"
                  >
                    Views
                    <SortIcon field="views" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSort("earned")}
                    className="text-right cursor-pointer hover:text-text-secondary transition-colors flex items-center justify-end"
                  >
                    Earned
                    <SortIcon field="earned" />
                  </button>
                </div>

                {/* Rows */}
                {sortedEarnings.map((submission) => (
                  <div
                    key={submission.id}
                    className="grid grid-cols-[1.5fr_1fr_0.8fr_0.8fr] items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PlatformIcon platform={submission.platform} />
                      <a
                        href={submission.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-text-secondary hover:text-brand truncate transition-colors"
                      >
                        {truncateUrl(submission.videoUrl)}
                      </a>
                    </div>
                    <span className="text-text-secondary truncate">
                      {submission.campaignName}
                    </span>
                    <span className="text-text-primary text-right font-medium tabular-nums">
                      {formatNumber(submission.viewCount)}
                    </span>
                    <span className="text-status-green text-right font-medium tabular-nums">
                      {formatCurrency(submission.estimatedEarnings)}
                    </span>
                  </div>
                ))}

                {sortedEarnings.length === 0 && (
                  <div className="px-4 py-12 text-center text-text-muted text-sm">
                    No approved earnings yet. Submit videos to campaigns to
                    start earning.
                  </div>
                )}
              </Card>
            </div>

            {/* Payout History */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">
                  Payout History
                </h2>
                <Badge variant="gray">
                  {mockPayouts.length} withdrawal
                  {mockPayouts.length !== 1 ? "s" : ""}
                </Badge>
              </div>

              <Card className="overflow-hidden">
                {/* Table Header */}
                <div className="grid grid-cols-[1fr_1fr_0.8fr_0.8fr] items-center gap-3 px-4 py-2.5 border-b border-border bg-bg-elevated/50 text-xs text-text-muted font-medium uppercase tracking-wider">
                  <span>Date</span>
                  <span>Amount</span>
                  <span>Method</span>
                  <span className="text-right">Status</span>
                </div>

                {/* Rows */}
                {mockPayouts.map((payout) => {
                  const config =
                    payoutStatusConfig[payout.status] ||
                    payoutStatusConfig.PENDING;
                  return (
                    <div
                      key={payout.id}
                      className="grid grid-cols-[1fr_1fr_0.8fr_0.8fr] items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 text-sm"
                    >
                      <span className="text-text-secondary">
                        {formatTimeAgo(new Date(payout.createdAt))}
                      </span>
                      <span className="text-text-primary font-medium tabular-nums">
                        {formatCurrency(payout.amount)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="text-[#635BFF]"
                        >
                          <path
                            d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.918 3.757 7.043c0 4.125 2.516 5.915 6.6 7.458 2.593.98 3.495 1.696 3.495 2.773 0 .937-.769 1.493-2.215 1.493-1.905 0-4.88-.947-6.836-2.203L4 22.15C5.832 23.346 8.94 24 11.582 24c2.645 0 4.824-.647 6.357-1.872 1.668-1.337 2.503-3.28 2.503-5.622 0-4.236-2.581-5.986-6.466-7.356z"
                            fill="currentColor"
                          />
                        </svg>
                        <span className="text-text-muted text-xs">Stripe</span>
                      </div>
                      <div className="flex justify-end">
                        <Badge variant={config.variant}>{config.label}</Badge>
                      </div>
                    </div>
                  );
                })}

                {mockPayouts.length === 0 && (
                  <div className="px-4 py-12 text-center text-text-muted text-sm">
                    No payouts yet.
                  </div>
                )}
              </Card>
            </div>

            {/* Set Up Payout Method CTA */}
            {!hasStripeSetup && (
              <Card className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#635BFF]/10 via-transparent to-transparent pointer-events-none" />
                <div className="relative flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-8">
                  {/* Stripe Logo Area */}
                  <div className="shrink-0 flex items-center justify-center w-16 h-16 rounded-2xl bg-[#635BFF]/15 border border-[#635BFF]/20">
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-[#635BFF]"
                    >
                      <path
                        d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.918 3.757 7.043c0 4.125 2.516 5.915 6.6 7.458 2.593.98 3.495 1.696 3.495 2.773 0 .937-.769 1.493-2.215 1.493-1.905 0-4.88-.947-6.836-2.203L4 22.15C5.832 23.346 8.94 24 11.582 24c2.645 0 4.824-.647 6.357-1.872 1.668-1.337 2.503-3.28 2.503-5.622 0-4.236-2.581-5.986-6.466-7.356z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>

                  {/* Content */}
                  <div className="flex-1 text-center sm:text-left">
                    <h3 className="text-lg font-semibold text-text-primary">
                      Set Up Your Payout Method
                    </h3>
                    <p className="text-sm text-text-muted mt-1 max-w-md">
                      Connect your Stripe account to receive payouts. Once
                      connected, you can withdraw your available balance
                      directly to your bank account.
                    </p>
                    <div className="flex flex-wrap gap-3 mt-1.5 justify-center sm:justify-start">
                      <span className="text-xs text-text-muted flex items-center gap-1">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-status-green"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Instant setup
                      </span>
                      <span className="text-xs text-text-muted flex items-center gap-1">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-status-green"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Bank transfers in 2-3 days
                      </span>
                      <span className="text-xs text-text-muted flex items-center gap-1">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="text-status-green"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        No fees from ClipBox
                      </span>
                    </div>
                  </div>

                  {/* CTA */}
                  <Button
                    variant="primary"
                    size="lg"
                    className="shrink-0 bg-[#635BFF] hover:bg-[#5249E0] shadow-lg shadow-[#635BFF]/20"
                  >
                    Connect Stripe
                  </Button>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
