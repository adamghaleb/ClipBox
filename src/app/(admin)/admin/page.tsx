"use client";

import Link from "next/link";
import { mockCampaigns } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getStatusBadge } from "@/lib/status-config";

// Compute platform-level metrics from mock data
const totalDeposited = mockCampaigns.reduce(
  (sum, c) => sum + c.totalDeposited,
  0,
);
const totalPlatformFees = mockCampaigns.reduce(
  (sum, c) => sum + c.platformFee,
  0,
);
const totalCreatorPayouts = mockCampaigns.reduce(
  (sum, c) => sum + c.totalPaidOut,
  0,
);
const totalViews = mockCampaigns.reduce((sum, c) => sum + c.totalViews, 0);

// Mock admin-specific stats
const dailyRevenue = 1240;
const weeklyRevenue = 8420;
const allTimeRevenue = totalPlatformFees;
const activeFraudFlags = 3;
const newRegistrations = 47;
const supportTicketQueue = 12;

export default function AdminDashboardPage() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Platform overview and key metrics
        </p>
      </div>

      {/* Revenue Cards */}
      <div>
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-text-muted">
          Platform Revenue (20% Fees)
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard
            title="Daily Revenue"
            value={formatCurrency(dailyRevenue)}
            valueColor="green"
          />
          <StatCard
            title="Weekly Revenue"
            value={formatCurrency(weeklyRevenue)}
            valueColor="green"
          />
          <StatCard
            title="All-Time Revenue"
            value={formatCurrency(allTimeRevenue)}
            valueColor="green"
          />
          <StatCard
            title="Creator Payouts"
            value={formatCurrency(totalCreatorPayouts)}
            valueColor="blue"
          />
          <StatCard
            title="Fraud Flags"
            value={activeFraudFlags.toString()}
            valueColor="amber"
            subtitle="Active investigations"
          />
          <StatCard
            title="New Registrations"
            value={newRegistrations.toString()}
            valueColor="white"
            subtitle="This week"
          />
        </div>
      </div>

      {/* Extra quick metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          title="Total Deposited"
          value={formatCurrency(totalDeposited)}
          valueColor="white"
        />
        <StatCard
          title="Total Views"
          value={formatNumber(totalViews)}
          valueColor="white"
        />
        <StatCard
          title="Active Campaigns"
          value={mockCampaigns
            .filter((c) => c.status === "ACTIVE")
            .length.toString()}
          valueColor="green"
        />
        <StatCard
          title="Support Queue"
          value={supportTicketQueue.toString()}
          valueColor="amber"
          subtitle="Open tickets"
        />
      </div>

      {/* All Campaigns Table */}
      <Card>
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text-primary">
            All Campaigns
          </h2>
          <Link
            href="/admin/campaigns"
            className="text-sm font-medium text-brand hover:text-brand-light transition-colors"
          >
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Campaign
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Owner
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Deposited
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Fee (20%)
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Paid Out
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Views
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Creators
                </th>
              </tr>
            </thead>
            <tbody>
              {mockCampaigns.map((campaign) => {
                const status = getStatusBadge(campaign.status);
                return (
                  <tr
                    key={campaign.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <Badge
                        variant={status.color as "green" | "amber" | "gray"}
                      >
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 font-medium text-text-primary">
                      {campaign.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {campaign.ownerName}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatCurrency(campaign.totalDeposited)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-status-green">
                      {formatCurrency(campaign.platformFee)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatCurrency(campaign.totalPaidOut)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatNumber(campaign.totalViews)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatNumber(campaign.totalCreators)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
