"use client";

import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getStatusBadge } from "@/lib/status-config";
export default function OwnerBudgetPage() {
  const currentUser = useDB((s) => s.currentUser);
  const allCampaigns = useDB((s) => s.campaigns);

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-text-muted text-sm">Please log in to continue.</p>
      </div>
    );
  }

  // Match the same owner-filtering logic as the owner dashboard page.
  // In a real app this would filter by campaign.ownerId. For the mock DB
  // we match on ownerName, falling back to all campaigns for demo accounts.
  const campaigns =
    allCampaigns.filter(
      (c) => c.ownerName.toLowerCase() === currentUser.username.toLowerCase(),
    ).length > 0
      ? allCampaigns.filter(
          (c) =>
            c.ownerName.toLowerCase() === currentUser.username.toLowerCase(),
        )
      : allCampaigns;

  const totalDeposited = campaigns.reduce(
    (sum, c) => sum + c.totalDeposited,
    0,
  );
  const totalPaidOut = campaigns.reduce((sum, c) => sum + c.totalPaidOut, 0);
  const platformFees = totalDeposited * 0.2;
  const remainingBudget = totalDeposited - totalPaidOut - platformFees;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Budget & Billing
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Overview of campaign deposits, spending, and remaining budgets
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Deposited"
          value={formatCurrency(totalDeposited)}
          valueColor="white"
          subtitle={`Across ${campaigns.length} campaign${campaigns.length !== 1 ? "s" : ""}`}
        />
        <StatCard
          title="Total Spent"
          value={formatCurrency(totalPaidOut)}
          valueColor="green"
          subtitle="Paid out to creators"
        />
        <StatCard
          title="Platform Fees (20%)"
          value={formatCurrency(platformFees)}
          valueColor="amber"
          tooltip="ClipBox charges a 20% platform fee on all campaign deposits. This covers moderation, fraud detection, and payouts infrastructure."
        />
        <StatCard
          title="Remaining Budget"
          value={formatCurrency(remainingBudget)}
          valueColor="blue"
          subtitle="Available for creator payouts"
        />
      </div>

      {/* Campaign Budget Table */}
      <Card className="overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            Budget by Campaign
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Campaign
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Deposited
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Spent
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Remaining
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  % Used
                </th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => {
                const status = getStatusBadge(campaign.status);
                const fee = campaign.totalDeposited * 0.2;
                const creatorBudget = campaign.totalDeposited - fee;
                const remaining = creatorBudget - campaign.totalPaidOut;
                const percentUsed =
                  creatorBudget > 0
                    ? Math.round((campaign.totalPaidOut / creatorBudget) * 100)
                    : 0;

                return (
                  <tr
                    key={campaign.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-text-primary">
                      {campaign.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <Badge
                        variant={status.color as "green" | "amber" | "gray"}
                      >
                        {status.label}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary tabular-nums">
                      {formatCurrency(campaign.totalDeposited)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-status-green tabular-nums">
                      {formatCurrency(campaign.totalPaidOut)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary tabular-nums">
                      {formatCurrency(remaining)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Progress
                          value={percentUsed}
                          className="w-20"
                          barClassName={
                            percentUsed >= 90
                              ? "bg-status-red"
                              : percentUsed >= 70
                                ? "bg-status-amber"
                                : "bg-brand"
                          }
                          aria-label={`${percentUsed}% budget used`}
                        />
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            percentUsed >= 90
                              ? "text-status-red"
                              : percentUsed >= 70
                                ? "text-status-amber"
                                : "text-text-secondary"
                          }`}
                        >
                          {percentUsed}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {campaigns.length === 0 && (
          <div className="px-5 py-12 text-center text-text-muted text-sm">
            No campaigns found.
          </div>
        )}
      </Card>
    </div>
  );
}
