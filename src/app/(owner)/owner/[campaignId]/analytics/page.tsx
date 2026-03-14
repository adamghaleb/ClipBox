"use client";

import { use, useMemo, useState } from "react";
import { useDB } from "@/lib/supabase/db";
import type { SocialPlatform } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { PlatformBreakdown } from "@/components/analytics/platform-breakdown";
import { formatCurrency, formatNumber } from "@/lib/utils";

type SortField = "views" | "earnings";
type DateRange = "7d" | "14d" | "30d" | "all";

const dateRangeOptions: { value: DateRange; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "14d", label: "Last 14 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "all", label: "All time" },
];

function getDaysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function CampaignAnalyticsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = use(params);
  const campaigns = useDB((s) => s.campaigns);
  const allSubmissions = useDB((s) => s.submissions);

  const [clipSort, setClipSort] = useState<SortField>("views");
  const [dateRange, setDateRange] = useState<DateRange>("14d");

  const campaign = campaigns.find((c) => c.id === campaignId);

  // All submissions for this campaign
  const campaignSubmissions = useMemo(
    () => allSubmissions.filter((s) => s.campaignId === campaignId),
    [allSubmissions, campaignId],
  );

  // Filter submissions by date range
  const filteredSubmissions = useMemo(() => {
    if (dateRange === "all") return campaignSubmissions;
    const daysMap: Record<string, number> = { "7d": 7, "14d": 14, "30d": 30 };
    const cutoff = getDaysAgo(daysMap[dateRange]);
    return campaignSubmissions.filter((s) => new Date(s.submittedAt) >= cutoff);
  }, [campaignSubmissions, dateRange]);

  // Derived metrics
  const metrics = useMemo(() => {
    const approvedSubs = filteredSubmissions.filter(
      (s) => s.status === "APPROVED",
    );
    const totalViews = approvedSubs.reduce((sum, s) => sum + s.views, 0);
    const totalPaid = approvedSubs.reduce(
      (sum, s) => sum + s.estimatedEarnings,
      0,
    );
    const effectiveCpm = totalViews > 0 ? (totalPaid / totalViews) * 1000 : 0;
    const totalSubmissionCount = filteredSubmissions.length;
    const approvedCount = approvedSubs.length;
    const approvalRate =
      totalSubmissionCount > 0
        ? Math.round((approvedCount / totalSubmissionCount) * 100)
        : 0;
    const activeCreators = new Set(filteredSubmissions.map((s) => s.userId))
      .size;
    const creatorBudget = campaign ? campaign.totalDeposited * 0.8 : 0;
    const budgetRemaining = creatorBudget - totalPaid;

    return {
      totalViews,
      totalPaid,
      effectiveCpm,
      totalSubmissionCount,
      approvedCount,
      approvalRate,
      activeCreators,
      creatorBudget,
      budgetRemaining,
    };
  }, [filteredSubmissions, campaign]);

  // Platform breakdown — aggregate views and earnings by platform
  const platformBreakdownData = useMemo(() => {
    const platforms: SocialPlatform[] = [
      "TIKTOK",
      "YOUTUBE",
      "INSTAGRAM",
      "FACEBOOK",
    ];
    const map = new Map<SocialPlatform, { views: number; earnings: number }>();

    for (const platform of platforms) {
      map.set(platform, { views: 0, earnings: 0 });
    }

    for (const sub of filteredSubmissions) {
      if (sub.status !== "APPROVED") continue;
      const entry = map.get(sub.platform);
      if (entry) {
        entry.views += sub.views;
        entry.earnings += sub.estimatedEarnings;
      }
    }

    return platforms
      .map((platform) => ({
        platform,
        views: map.get(platform)!.views,
        earnings: map.get(platform)!.earnings,
      }))
      .filter((d) => d.views > 0)
      .sort((a, b) => b.views - a.views);
  }, [filteredSubmissions]);

  // Real views-over-time chart data — group approved submissions by date
  const viewsOverTime = useMemo(() => {
    const daysMap: Record<string, number> = {
      "7d": 7,
      "14d": 14,
      "30d": 30,
    };
    const numDays = dateRange === "all" ? 30 : daysMap[dateRange];
    const now = new Date();

    // Create day buckets
    const dayBuckets: { date: string; views: number }[] = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      dayBuckets.push({ date: d.toISOString().split("T")[0], views: 0 });
    }

    // Aggregate approved submission views by submission date
    const approvedSubs = campaignSubmissions.filter(
      (s) => s.status === "APPROVED",
    );
    for (const sub of approvedSubs) {
      const subDate = new Date(sub.submittedAt).toISOString().split("T")[0];
      const bucket = dayBuckets.find((b) => b.date === subDate);
      if (bucket) {
        bucket.views += sub.views;
      }
    }

    // Convert to cumulative
    let cumulative = 0;
    return dayBuckets.map((b) => {
      cumulative += b.views;
      return { date: b.date, views: cumulative };
    });
  }, [campaignSubmissions, dateRange]);

  // Top performing clips — approved submissions sorted by views
  const topClips = useMemo(() => {
    const approved = filteredSubmissions.filter(
      (s) => s.status === "APPROVED" || s.status === "PENDING",
    );
    return [...approved]
      .sort((a, b) =>
        clipSort === "views"
          ? b.views - a.views
          : b.estimatedEarnings - a.estimatedEarnings,
      )
      .slice(0, 10);
  }, [filteredSubmissions, clipSort]);

  // Creator leaderboard — aggregate by userId
  const creatorLeaderboard = useMemo(() => {
    const creatorMap = new Map<
      string,
      {
        userId: string;
        username: string;
        totalViews: number;
        totalEarnings: number;
        submissionCount: number;
        approvedCount: number;
      }
    >();

    for (const sub of filteredSubmissions) {
      const existing = creatorMap.get(sub.userId);
      if (existing) {
        existing.totalViews += sub.status === "APPROVED" ? sub.views : 0;
        existing.totalEarnings +=
          sub.status === "APPROVED" ? sub.estimatedEarnings : 0;
        existing.submissionCount += 1;
        existing.approvedCount += sub.status === "APPROVED" ? 1 : 0;
      } else {
        creatorMap.set(sub.userId, {
          userId: sub.userId,
          username: sub.username,
          totalViews: sub.status === "APPROVED" ? sub.views : 0,
          totalEarnings: sub.status === "APPROVED" ? sub.estimatedEarnings : 0,
          submissionCount: 1,
          approvedCount: sub.status === "APPROVED" ? 1 : 0,
        });
      }
    }

    return [...creatorMap.values()]
      .sort((a, b) => b.totalViews - a.totalViews)
      .map((c) => ({
        ...c,
        approvalRate:
          c.submissionCount > 0
            ? Math.round((c.approvedCount / c.submissionCount) * 100)
            : 0,
      }));
  }, [filteredSubmissions]);

  if (!campaign) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-text-muted">Campaign not found</p>
      </div>
    );
  }

  // Chart dimensions and computation
  const chartWidth = 800;
  const chartHeight = 200;
  const chartData = viewsOverTime.map((d) => d.views);
  const maxChartViews = Math.max(...chartData, 1);
  const points = chartData
    .map((v, i) => {
      const x =
        chartData.length > 1
          ? (i / (chartData.length - 1)) * chartWidth
          : chartWidth / 2;
      const y = chartHeight - (v / maxChartViews) * (chartHeight - 20);
      return `${x},${y}`;
    })
    .join(" ");
  const areaPoints = `0,${chartHeight} ${points} ${chartWidth},${chartHeight}`;

  // Date range label for chart
  const daysMap: Record<string, number> = { "7d": 7, "14d": 14, "30d": 30 };
  const chartDays = dateRange === "all" ? 30 : daysMap[dateRange];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-text-muted">Campaign Analytics</p>
          <h1 className="text-2xl font-bold text-text-primary">
            {campaign.name}
          </h1>
        </div>

        {/* Date Range Selector */}
        <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 w-fit">
          {dateRangeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setDateRange(opt.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                dateRange === opt.value
                  ? "bg-brand text-white shadow-lg shadow-brand/20"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          title="Total Views"
          value={formatNumber(metrics.totalViews || campaign.totalViews)}
          valueColor="white"
        />
        <StatCard
          title="Total Paid"
          value={formatCurrency(metrics.totalPaid || campaign.totalPaidOut)}
          valueColor="green"
        />
        <StatCard
          title="Platform Fee (20%)"
          value={formatCurrency(campaign.totalDeposited * 0.2)}
          valueColor="amber"
        />
        <StatCard
          title="Effective CPM"
          value={`$${metrics.effectiveCpm.toFixed(2)}`}
          valueColor="blue"
        />
        <StatCard
          title="Total Submissions"
          value={(
            metrics.totalSubmissionCount || campaign.totalSubmissions
          ).toString()}
          valueColor="white"
        />
        <StatCard
          title="Approved"
          value={metrics.approvedCount.toString()}
          valueColor="green"
        />
        <StatCard
          title="Approval Rate"
          value={`${metrics.approvalRate || campaign.approvalRate}%`}
          valueColor="green"
        />
        <StatCard
          title="Active Creators"
          value={formatNumber(metrics.activeCreators || campaign.totalCreators)}
          valueColor="blue"
        />
        <StatCard
          title="Budget Remaining"
          value={formatCurrency(metrics.budgetRemaining)}
          valueColor={metrics.budgetRemaining < 1000 ? "amber" : "white"}
          subtitle={`of ${formatCurrency(metrics.creatorBudget)}`}
        />
      </div>

      {/* Views Over Time Chart + Platform Breakdown */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Views Over Time Chart */}
        <Card className="p-6 lg:col-span-2">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            Views Over Time
          </h2>
          <div className="relative w-full overflow-hidden rounded-xl bg-bg-elevated p-4">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-48 w-full"
              preserveAspectRatio="none"
            >
              {/* Grid lines */}
              {[0.25, 0.5, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1="0"
                  y1={chartHeight * ratio}
                  x2={chartWidth}
                  y2={chartHeight * ratio}
                  stroke="rgba(148,163,184,0.08)"
                  strokeWidth="1"
                />
              ))}
              {/* Area fill */}
              <polygon points={areaPoints} fill="url(#areaGradient)" />
              {/* Line */}
              <polyline
                points={points}
                fill="none"
                stroke="#1a56ff"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Dots */}
              {chartData.map((v, i) => {
                const x =
                  chartData.length > 1
                    ? (i / (chartData.length - 1)) * chartWidth
                    : chartWidth / 2;
                const y =
                  chartHeight - (v / maxChartViews) * (chartHeight - 20);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="3"
                    fill="#1a56ff"
                    stroke="#0a0e1a"
                    strokeWidth="1.5"
                  />
                );
              })}
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1a56ff" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#1a56ff" stopOpacity="0.02" />
                </linearGradient>
              </defs>
            </svg>
            <div className="mt-2 flex items-center justify-between text-xs text-text-muted">
              <span>{chartDays} days ago</span>
              <span>Today</span>
            </div>
          </div>
        </Card>

        {/* Platform Breakdown */}
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            Platform Breakdown
          </h2>
          <PlatformBreakdown data={platformBreakdownData} />
        </Card>
      </div>

      {/* Top Performing Clips */}
      <Card>
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">
            Top Performing Clips
          </h2>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setClipSort("views")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                clipSort === "views"
                  ? "bg-brand/10 text-brand"
                  : "text-text-muted hover:text-text-secondary"
              }`}
            >
              By Views
            </button>
            <button
              type="button"
              onClick={() => setClipSort("earnings")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                clipSort === "earnings"
                  ? "bg-brand/10 text-brand"
                  : "text-text-muted hover:text-text-secondary"
              }`}
            >
              By Earnings
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  #
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Platform
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Creator
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Views
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Earnings
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Link
                </th>
              </tr>
            </thead>
            <tbody>
              {topClips.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-8 text-center text-text-muted"
                  >
                    No submissions yet
                  </td>
                </tr>
              ) : (
                topClips.map((clip, i) => (
                  <tr
                    key={clip.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-text-muted">
                      {i + 1}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <PlatformIcon platform={clip.platform} showLabel />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-text-primary font-medium">
                      {clip.username}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <Badge
                        variant={
                          clip.status === "APPROVED"
                            ? "green"
                            : clip.status === "PENDING"
                              ? "amber"
                              : "gray"
                        }
                      >
                        {clip.status === "APPROVED"
                          ? "Approved"
                          : clip.status === "PENDING"
                            ? "Pending"
                            : clip.status}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                      {formatNumber(clip.views)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                      {formatCurrency(clip.estimatedEarnings)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <a
                        href={clip.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand hover:text-brand-light transition-colors text-xs"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Creator Leaderboard */}
      <Card>
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            Creator Leaderboard
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Creator
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Approval Rate
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Views
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Earnings
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Submissions
                </th>
              </tr>
            </thead>
            <tbody>
              {creatorLeaderboard.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-text-muted"
                  >
                    No creators yet
                  </td>
                </tr>
              ) : (
                creatorLeaderboard.map((creator) => (
                  <tr
                    key={creator.userId}
                    className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brand">
                          {creator.username.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-text-primary">
                          {creator.username}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <Badge
                        variant={
                          creator.approvalRate >= 90
                            ? "green"
                            : creator.approvalRate >= 80
                              ? "blue"
                              : "amber"
                        }
                      >
                        {creator.approvalRate}%
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                      {formatNumber(creator.totalViews)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                      {formatCurrency(creator.totalEarnings)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                      {creator.submissionCount}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
