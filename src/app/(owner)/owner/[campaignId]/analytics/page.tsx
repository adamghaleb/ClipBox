"use client";

import { use, useMemo, useState } from "react";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatCurrency, formatNumber } from "@/lib/utils";
type SortField = "views" | "earnings";

export default function CampaignAnalyticsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = use(params);
  const campaigns = useDB((s) => s.campaigns);
  const allSubmissions = useDB((s) => s.submissions);
  const users = useDB((s) => s.users);

  const [clipSort, setClipSort] = useState<SortField>("views");

  const campaign = campaigns.find((c) => c.id === campaignId);

  // All submissions for this campaign
  const campaignSubmissions = useMemo(
    () => allSubmissions.filter((s) => s.campaignId === campaignId),
    [allSubmissions, campaignId],
  );

  // Derived metrics
  const metrics = useMemo(() => {
    const approvedSubs = campaignSubmissions.filter(
      (s) => s.status === "APPROVED",
    );
    const totalViews = approvedSubs.reduce((sum, s) => sum + s.views, 0);
    const totalPaid = approvedSubs.reduce(
      (sum, s) => sum + s.estimatedEarnings,
      0,
    );
    const effectiveCpm = totalViews > 0 ? (totalPaid / totalViews) * 1000 : 0;
    const totalSubmissionCount = campaignSubmissions.length;
    const approvedCount = approvedSubs.length;
    const approvalRate =
      totalSubmissionCount > 0
        ? Math.round((approvedCount / totalSubmissionCount) * 100)
        : 0;
    const activeCreators = new Set(campaignSubmissions.map((s) => s.userId))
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
  }, [campaignSubmissions, campaign]);

  // Top performing clips — approved submissions sorted by views
  const topClips = useMemo(() => {
    const approved = campaignSubmissions.filter(
      (s) => s.status === "APPROVED" || s.status === "PENDING",
    );
    return [...approved]
      .sort((a, b) =>
        clipSort === "views"
          ? b.views - a.views
          : b.estimatedEarnings - a.estimatedEarnings,
      )
      .slice(0, 10);
  }, [campaignSubmissions, clipSort]);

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

    for (const sub of campaignSubmissions) {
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
  }, [campaignSubmissions]);

  if (!campaign) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-text-muted">Campaign not found</p>
      </div>
    );
  }

  // SVG chart — generate fake daily views from seed data for visual purposes
  const mockViewsOverTime = useMemo(() => {
    const totalViews = metrics.totalViews || campaign.totalViews;
    const days = 14;
    const data: number[] = [];
    let cumulative = 0;
    for (let i = 0; i < days; i++) {
      const progress = (i + 1) / days;
      const daily =
        (totalViews / days) * (0.5 + progress) * (0.8 + Math.random() * 0.4);
      cumulative += daily;
      data.push(Math.round(cumulative));
    }
    return data;
  }, [metrics.totalViews, campaign.totalViews]);

  const chartWidth = 800;
  const chartHeight = 200;
  const maxViews = Math.max(...mockViewsOverTime);
  const points = mockViewsOverTime
    .map((v, i) => {
      const x = (i / (mockViewsOverTime.length - 1)) * chartWidth;
      const y = chartHeight - (v / maxViews) * (chartHeight - 20);
      return `${x},${y}`;
    })
    .join(" ");
  const areaPoints = `0,${chartHeight} ${points} ${chartWidth},${chartHeight}`;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <p className="text-sm text-text-muted">Campaign Analytics</p>
        <h1 className="text-2xl font-bold text-text-primary">
          {campaign.name}
        </h1>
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

      {/* Views Over Time Chart */}
      <Card className="p-6">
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
            {mockViewsOverTime.map((v, i) => {
              const x = (i / (mockViewsOverTime.length - 1)) * chartWidth;
              const y = chartHeight - (v / maxViews) * (chartHeight - 20);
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
            <span>14 days ago</span>
            <span>Today</span>
          </div>
        </div>
      </Card>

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
