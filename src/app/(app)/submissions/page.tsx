"use client";

import { useState } from "react";
import Link from "next/link";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { useDB } from "@/lib/supabase/db";
import type { SubmissionStatus } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber, formatTimeAgo, formatCurrency } from "@/lib/utils";
import { usePagination } from "@/hooks/use-pagination";
import { PaginationControls } from "@/components/ui/pagination-controls";

type FilterTab = "ALL" | SubmissionStatus;

const filterTabs: { value: FilterTab; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "FLAGGED", label: "Flagged" },
];

const statusBadgeMap: Record<
  SubmissionStatus,
  { label: string; variant: "green" | "amber" | "red" | "blue" | "gray" }
> = {
  PENDING: { label: "Pending Review", variant: "amber" },
  APPROVED: { label: "Approved", variant: "green" },
  REJECTED: { label: "Rejected", variant: "red" },
  FLAGGED: { label: "Flagged", variant: "red" },
  ADMIN_APPROVED: { label: "Admin Approved", variant: "blue" },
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

export default function SubmissionsPage() {
  const { currentUser, ready } = useProtectedRoute();
  const submissions = useDB((s) => s.submissions);
  const campaigns = useDB((s) => s.campaigns);

  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");

  if (!ready || !currentUser) {
    return null;
  }

  const userSubmissions = submissions.filter(
    (s) => s.userId === currentUser.id,
  );

  const filteredSubmissions =
    activeTab === "ALL"
      ? userSubmissions
      : userSubmissions.filter((s) => s.status === activeTab);

  const pagination = usePagination(filteredSubmissions, 10);

  function getCampaignName(campaignId: string): string {
    const campaign = campaigns.find((c) => c.id === campaignId);
    return campaign?.name ?? campaignId;
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            My Submissions
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Track the status of your submitted clips
          </p>
        </div>
        <Badge variant="blue">
          {userSubmissions.length} submission
          {userSubmissions.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 w-fit">
        {filterTabs.map((tab) => {
          const count =
            tab.value === "ALL"
              ? userSubmissions.length
              : userSubmissions.filter((s) => s.status === tab.value).length;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === tab.value
                  ? "bg-brand text-bg-base shadow-lg shadow-brand/20"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
              <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Submissions Table */}
      <Card className="overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-[auto_1.2fr_1fr_0.6fr_0.7fr_0.7fr_0.8fr] items-center gap-3 px-4 py-2.5 border-b border-border bg-bg-elevated/50 text-xs text-text-secondary font-medium uppercase tracking-wider">
          <span className="w-5" />
          <span>Video</span>
          <span>Campaign</span>
          <span className="text-right">Views</span>
          <span className="text-right">Earned</span>
          <span>Status</span>
          <span className="text-right">Submitted</span>
        </div>

        {/* Rows */}
        {pagination.items.map((submission) => {
          const badge = statusBadgeMap[submission.status];
          return (
            <div
              key={submission.id}
              className="grid grid-cols-[auto_1.2fr_1fr_0.6fr_0.7fr_0.7fr_0.8fr] items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 text-sm transition-colors hover:bg-brand/[0.03]"
            >
              <PlatformIcon platform={submission.platform} />
              <a
                href={submission.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-secondary hover:text-brand truncate transition-colors"
              >
                {truncateUrl(submission.videoUrl)}
              </a>
              <span className="text-text-secondary truncate">
                {getCampaignName(submission.campaignId)}
              </span>
              <span className="text-text-primary text-right font-medium tabular-nums">
                {formatNumber(submission.views)}
              </span>
              <span className="text-status-green text-right font-medium tabular-nums">
                {submission.estimatedEarnings > 0
                  ? formatCurrency(submission.estimatedEarnings)
                  : "--"}
              </span>
              <Badge variant={badge.variant}>{badge.label}</Badge>
              <span className="text-text-muted text-right text-xs">
                {formatTimeAgo(new Date(submission.submittedAt))}
              </span>
            </div>
          );
        })}

        {/* Empty State */}
        {pagination.items.length === 0 && (
          <div className="flex flex-col items-center gap-4 px-4 py-16 text-center">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-text-muted"
            >
              <path d="m15.2 16.9-.9-3h-4.6l-.9 3" />
              <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
              <path d="m2 12 5.1 1.8 1.7-4.6" />
              <path d="m22 12-5.1 1.8-1.7-4.6" />
            </svg>
            <div>
              <p className="text-sm font-medium text-text-secondary">
                {activeTab === "ALL"
                  ? "No submissions yet"
                  : `No ${activeTab.toLowerCase()} submissions`}
              </p>
              <p className="mt-1 text-xs text-text-muted">
                {activeTab === "ALL"
                  ? "Browse campaigns to get started."
                  : "Try a different filter to see other submissions."}
              </p>
            </div>
            {activeTab === "ALL" && (
              <Link href="/campaigns">
                <Button variant="primary" size="sm">
                  Browse Campaigns
                </Button>
              </Link>
            )}
          </div>
        )}
      </Card>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-text-muted">
            Showing {(pagination.currentPage - 1) * 10 + 1}--
            {Math.min(pagination.currentPage * 10, pagination.total)} of{" "}
            {pagination.total}
          </p>
          <PaginationControls
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={pagination.goToPage}
          />
        </div>
      )}
    </div>
  );
}
