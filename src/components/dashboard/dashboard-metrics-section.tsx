"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { MetricsBar } from "@/components/dashboard/metrics-bar";
import { ProgressTracker } from "@/components/dashboard/progress-tracker";
import { formatCurrency } from "@/lib/utils";
import type { DashboardMetric } from "@/hooks/use-dashboard-data";
import type { User } from "@/lib/supabase/db";

type DashboardMetricsSectionProps = {
  currentUser: User;
  metricsBarData: DashboardMetric[];
  lastUpdated: Date;
  profileCompletion: number;
  onWithdraw: () => void;
};

export function DashboardMetricsSection({
  currentUser,
  metricsBarData,
  lastUpdated,
  profileCompletion,
  onWithdraw,
}: DashboardMetricsSectionProps) {
  const [withdrawing, setWithdrawing] = useState(false);

  function handleWithdraw() {
    if (currentUser.availableBalance < 10) return;
    setWithdrawing(true);
    onWithdraw();
    setTimeout(() => setWithdrawing(false), 1500);
  }

  return (
    <>
      {/* Metrics Bar */}
      <div className="mb-6">
        <MetricsBar lastUpdated={lastUpdated} metrics={metricsBarData} />
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Available Balance"
          value={formatCurrency(currentUser.availableBalance)}
          valueColor="green"
          sparklineColor="var(--color-sparkline-green)"
          action={{
            label: withdrawing ? "Withdrawing..." : "Withdraw",
            onClick: handleWithdraw,
          }}
        />
        <StatCard
          title="Pending Balance"
          value={formatCurrency(currentUser.pendingBalance)}
          valueColor="amber"
          sparklineColor="var(--color-sparkline-amber)"
          tooltip="Earning but in 7-day clearing window"
        />
        <StatCard
          title="Lifetime Earnings"
          value={formatCurrency(currentUser.lifetimeEarnings)}
          valueColor="white"
          sparklineColor="var(--color-sparkline-blue)"
        />
        <StatCard
          title="Approval Rate"
          value={`${currentUser.approvalRate}%`}
          valueColor={currentUser.approvalRate >= 70 ? "green" : "amber"}
          subtitle={`Based on ${currentUser.totalSubmissions} submissions`}
        />
      </div>

      {/* Progress Trackers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Card className="p-5">
          <ProgressTracker
            title="Profile Completion"
            value={profileCompletion}
            max={5}
            color="brand"
            milestones={[
              { label: "Basic", value: 2 },
              { label: "Stripe", value: 3 },
              { label: "Full", value: 5 },
            ]}
          />
        </Card>
        <Card className="p-5">
          <ProgressTracker
            title="Earnings Milestone"
            value={currentUser.lifetimeEarnings}
            max={1000}
            color="green"
            formatValue={(v) => formatCurrency(v)}
            milestones={[
              { label: "$100", value: 100 },
              { label: "$500", value: 500 },
              { label: "$1K", value: 1000 },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
