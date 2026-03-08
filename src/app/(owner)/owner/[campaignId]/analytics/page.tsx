"use client";

import { use } from "react";
import { mockCampaigns, mockTopClips } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatCurrency, formatNumber } from "@/lib/utils";

// Mock creator leaderboard data
const mockCreatorLeaderboard = [
  {
    username: "clipmaster_pro",
    approvalRate: 96,
    views: 2_140_000,
    earnings: 4280,
    submissions: 24,
  },
  {
    username: "viral_edits",
    approvalRate: 91,
    views: 1_450_000,
    earnings: 2900,
    submissions: 18,
  },
  {
    username: "shorts_king",
    approvalRate: 88,
    views: 980_000,
    earnings: 1960,
    submissions: 15,
  },
  {
    username: "gamerclips_tv",
    approvalRate: 84,
    views: 720_000,
    earnings: 1440,
    submissions: 12,
  },
  {
    username: "reelmaker",
    approvalRate: 92,
    views: 610_000,
    earnings: 1220,
    submissions: 9,
  },
  {
    username: "hype_shorts",
    approvalRate: 79,
    views: 490_000,
    earnings: 980,
    submissions: 14,
  },
  {
    username: "cliplord_99",
    approvalRate: 87,
    views: 380_000,
    earnings: 760,
    submissions: 8,
  },
  {
    username: "edit_queen",
    approvalRate: 95,
    views: 310_000,
    earnings: 620,
    submissions: 6,
  },
];

// Mock views over time (last 14 days)
const mockViewsOverTime = [
  120_000, 280_000, 450_000, 380_000, 620_000, 840_000, 1_100_000, 950_000,
  1_300_000, 1_580_000, 1_420_000, 1_720_000, 1_900_000, 2_100_000,
];

export default function CampaignAnalyticsPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = use(params);
  const campaign = mockCampaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-text-muted">Campaign not found</p>
      </div>
    );
  }

  const budgetRemaining = campaign.creatorBudget - campaign.totalPaidOut;
  const effectiveCpm =
    campaign.totalViews > 0
      ? (campaign.totalPaidOut / campaign.totalViews) * 1000
      : 0;
  const totalSubmissions = 142; // mock
  const approvedCount = 118; // mock
  const approvalRate =
    totalSubmissions > 0
      ? Math.round((approvedCount / totalSubmissions) * 100)
      : 0;

  // SVG chart dimensions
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
          value={formatNumber(campaign.totalViews)}
          valueColor="white"
        />
        <StatCard
          title="Total Paid"
          value={formatCurrency(campaign.totalPaidOut)}
          valueColor="green"
        />
        <StatCard
          title="Platform Fee"
          value={formatCurrency(campaign.platformFee)}
          valueColor="amber"
        />
        <StatCard
          title="Effective CPM"
          value={`$${effectiveCpm.toFixed(2)}`}
          valueColor="blue"
        />
        <StatCard
          title="Total Submissions"
          value={totalSubmissions.toString()}
          valueColor="white"
        />
        <StatCard
          title="Approved"
          value={approvedCount.toString()}
          valueColor="green"
        />
        <StatCard
          title="Approval Rate"
          value={`${approvalRate}%`}
          valueColor="green"
        />
        <StatCard
          title="Active Creators"
          value={formatNumber(campaign.totalCreators)}
          valueColor="blue"
        />
        <StatCard
          title="Budget Remaining"
          value={formatCurrency(budgetRemaining)}
          valueColor={budgetRemaining < 1000 ? "amber" : "white"}
          subtitle={`of ${formatCurrency(campaign.creatorBudget)}`}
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
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            Top Performing Clips
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  #
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Platform
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Creator
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Views
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Earnings
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Link
                </th>
              </tr>
            </thead>
            <tbody>
              {mockTopClips
                .sort((a, b) => b.viewCount - a.viewCount)
                .slice(0, 10)
                .map((clip, i) => (
                  <tr
                    key={clip.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                  >
                    <td className="whitespace-nowrap px-5 py-3 text-text-muted">
                      {i + 1}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <PlatformIcon platform={clip.platform} showLabel />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-text-primary font-medium">
                      {clip.creatorUsername}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                      {formatNumber(clip.viewCount)}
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
                ))}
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
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Creator
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Approval Rate
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Views
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Earnings
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Submissions
                </th>
              </tr>
            </thead>
            <tbody>
              {mockCreatorLeaderboard.map((creator) => (
                <tr
                  key={creator.username}
                  className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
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
                    {formatNumber(creator.views)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                    {formatCurrency(creator.earnings)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                    {creator.submissions}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
