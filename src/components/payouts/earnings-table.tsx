"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { truncateUrl } from "@/lib/utils/url";
import {
  SortIcon,
  type SortField,
  type SortDirection,
} from "@/components/payouts/sort-icon";
import type { Submission } from "@/types";

export interface EarningsTableProps {
  approvedSubmissions: Submission[];
}

export function EarningsTable({ approvedSubmissions }: EarningsTableProps) {
  const [sortField, setSortField] = useState<SortField>("earned");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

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

  return (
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
            <SortIcon
              field="views"
              activeField={sortField}
              direction={sortDir}
            />
          </button>
          <button
            type="button"
            onClick={() => handleSort("earned")}
            className="text-right cursor-pointer hover:text-text-secondary transition-colors flex items-center justify-end"
          >
            Earned
            <SortIcon
              field="earned"
              activeField={sortField}
              direction={sortDir}
            />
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
            No approved earnings yet. Submit videos to campaigns to start
            earning.
          </div>
        )}
      </Card>
    </div>
  );
}
