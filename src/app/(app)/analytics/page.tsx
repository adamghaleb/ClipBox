"use client";

import { useEffect } from "react";
import { useDB } from "@/lib/supabase/db";
import type { CreatorAnalytics } from "@/lib/supabase/db";
import { ViewsTrendChart } from "@/components/analytics/views-trend-chart";
import { EarningsChart } from "@/components/analytics/earnings-chart";
import { PlatformBreakdown } from "@/components/analytics/platform-breakdown";
import { BestClips } from "@/components/analytics/best-clips";
import { formatNumber, formatCurrency } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Eye,
  DollarSign,
  Minus,
} from "lucide-react";

function MonthComparison({
  label,
  current,
  previous,
  formatter,
}: {
  label: string;
  current: number;
  previous: number;
  formatter: (v: number) => string;
}) {
  const diff =
    previous > 0
      ? ((current - previous) / previous) * 100
      : current > 0
        ? 100
        : 0;
  const isUp = diff > 0;
  const isFlat = diff === 0;

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4">
      <p className="text-xs text-text-muted mb-1">{label}</p>
      <p className="text-xl font-bold text-text-primary">
        {formatter(current)}
      </p>
      <div className="mt-2 flex items-center gap-1.5">
        {isFlat ? (
          <Minus className="h-3.5 w-3.5 text-text-muted" />
        ) : isUp ? (
          <TrendingUp className="h-3.5 w-3.5 text-status-green" />
        ) : (
          <TrendingDown className="h-3.5 w-3.5 text-status-red" />
        )}
        <span
          className={`text-xs font-medium ${
            isFlat
              ? "text-text-muted"
              : isUp
                ? "text-status-green"
                : "text-status-red"
          }`}
        >
          {isFlat ? "No change" : `${isUp ? "+" : ""}${diff.toFixed(1)}%`}
        </span>
        <span className="text-xs text-text-muted">vs last month</span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const currentUser = useDB((s) => s.currentUser);
  const creatorAnalytics = useDB((s) => s.creatorAnalytics);
  const fetchCreatorAnalytics = useDB((s) => s.fetchCreatorAnalytics);
  const hydrated = useDB((s) => s.hydrated);

  useEffect(() => {
    if (currentUser?.id) {
      fetchCreatorAnalytics(currentUser.id);
    }
  }, [currentUser?.id, fetchCreatorAnalytics]);

  if (!hydrated || !currentUser) {
    return null;
  }

  const analytics = creatorAnalytics;
  const isLoading = !analytics;

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-brand" />
            Analytics
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Track your performance, views, and earnings over the last 30 days
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
              <span className="text-sm text-text-muted">
                Loading analytics...
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Month comparison cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MonthComparison
                label="Views this month"
                current={analytics.currentMonthViews}
                previous={analytics.previousMonthViews}
                formatter={(v) => formatNumber(v)}
              />
              <MonthComparison
                label="Earnings this month"
                current={analytics.currentMonthEarnings}
                previous={analytics.previousMonthEarnings}
                formatter={(v) => formatCurrency(v)}
              />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Views trend */}
              <div className="rounded-2xl border border-border bg-bg-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Eye className="h-4 w-4 text-brand" />
                  <h2 className="text-sm font-semibold text-text-primary">
                    Views Trend
                  </h2>
                </div>
                <ViewsTrendChart data={analytics.viewsByDay} />
              </div>

              {/* Earnings chart */}
              <div className="rounded-2xl border border-border bg-bg-card p-5">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="h-4 w-4 text-status-green" />
                  <h2 className="text-sm font-semibold text-text-primary">
                    Daily Earnings
                  </h2>
                </div>
                <EarningsChart data={analytics.earningsByDay} />
              </div>
            </div>

            {/* Platform breakdown + Best clips */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Platform breakdown */}
              <div className="rounded-2xl border border-border bg-bg-card p-5">
                <h2 className="text-sm font-semibold text-text-primary mb-4">
                  Platform Breakdown
                </h2>
                <PlatformBreakdown data={analytics.platformBreakdown} />
              </div>

              {/* Best clips */}
              <div className="rounded-2xl border border-border bg-bg-card p-5">
                <h2 className="text-sm font-semibold text-text-primary mb-4">
                  Best Performing Clips
                </h2>
                <BestClips clips={analytics.bestClips} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
