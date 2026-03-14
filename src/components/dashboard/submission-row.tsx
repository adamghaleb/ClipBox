"use client";

import { useState } from "react";
import type { Submission } from "@/types";
import { Badge } from "@/components/ui/badge";
import type { BadgeVariant, StatusType } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatCurrency, formatNumber, formatTimeAgo } from "@/lib/utils";

const statusConfig: Record<
  string,
  { label: string; variant: BadgeVariant; status: StatusType }
> = {
  PENDING_REVIEW: { label: "Pending", variant: "amber", status: "pending" },
  APPROVED: { label: "Approved", variant: "green", status: "approved" },
  REJECTED: { label: "Rejected", variant: "red", status: "rejected" },
  FLAGGED: { label: "Flagged", variant: "red", status: "flagged" },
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

export function SubmissionRow({ submission }: { submission: Submission }) {
  const [expanded, setExpanded] = useState(false);
  const config = statusConfig[submission.status] || statusConfig.PENDING_REVIEW;
  const hasExpandable =
    (submission.status === "REJECTED" && submission.rejectionReason) ||
    (submission.status === "FLAGGED" && submission.flagReason);

  return (
    <div className="border-b border-border last:border-b-0">
      <div
        className={`grid grid-cols-[1fr_1fr_auto_auto_auto_auto] md:grid-cols-[1.5fr_1fr_0.7fr_0.7fr_0.7fr_0.7fr] items-center gap-3 px-4 py-3 text-sm ${
          hasExpandable
            ? "cursor-pointer hover:bg-bg-card-hover transition-colors"
            : ""
        }`}
        onClick={hasExpandable ? () => setExpanded(!expanded) : undefined}
        role={hasExpandable ? "button" : undefined}
        tabIndex={hasExpandable ? 0 : undefined}
        onKeyDown={
          hasExpandable
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setExpanded(!expanded);
                }
              }
            : undefined
        }
      >
        {/* Platform + Video URL */}
        <div className="flex items-center gap-2 min-w-0">
          <PlatformIcon platform={submission.platform} />
          <a
            href={submission.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary hover:text-brand truncate transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            {truncateUrl(submission.videoUrl)}
          </a>
        </div>

        {/* Campaign */}
        <span className="text-text-secondary truncate">
          {submission.campaignName}
        </span>

        {/* Date */}
        <span className="text-text-muted text-xs whitespace-nowrap">
          {formatTimeAgo(new Date(submission.createdAt))}
        </span>

        {/* Status */}
        <div className="flex items-center gap-1.5">
          <Badge variant={config.variant} status={config.status}>
            {config.label}
          </Badge>
          {hasExpandable && (
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`text-text-muted transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          )}
        </div>

        {/* Views */}
        <span className="text-text-primary text-right font-medium tabular-nums">
          {formatNumber(submission.viewCount)}
        </span>

        {/* Earnings */}
        <span
          className={`text-right font-medium tabular-nums ${
            submission.estimatedEarnings > 0
              ? "text-status-green"
              : "text-text-muted"
          }`}
        >
          {submission.estimatedEarnings > 0
            ? formatCurrency(submission.estimatedEarnings)
            : "--"}
        </span>
      </div>

      {/* Expandable reason */}
      {expanded && hasExpandable && (
        <div className="px-4 pb-3 pl-10">
          {submission.status === "REJECTED" && submission.rejectionReason && (
            <div className="flex items-start gap-2 rounded-lg bg-status-red-bg border border-status-red/20 px-3 py-2">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-status-red mt-0.5 shrink-0"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <span className="text-xs text-status-red">
                {submission.rejectionReason}
              </span>
            </div>
          )}
          {submission.status === "FLAGGED" && (
            <div className="flex items-start gap-2 rounded-lg bg-status-amber-bg border border-status-amber/20 px-3 py-2">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-status-amber mt-0.5 shrink-0"
              >
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span className="text-xs text-status-amber">
                Under viewbot review — earning paused
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
