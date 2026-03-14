"use client";

import Link from "next/link";
import { mockCampaigns } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { StatusType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getStatusBadge } from "@/lib/status-config";
import type { Campaign } from "@/types";

const campaignStatusToStatusType: Record<string, StatusType> = {
  ACTIVE: "active",
  ENDING_SOON: "pending",
  ENDED: "ended",
  DRAFT: "ended",
  PAUSED: "pending",
  PENDING_DEPOSIT: "pending",
};

function getApprovalRateForCampaign(_campaign: Campaign): number {
  // Mock approval rate calculation
  const rates: Record<string, number> = {
    camp_1: 87,
    camp_2: 92,
    camp_3: 78,
    camp_4: 85,
    camp_5: 91,
  };
  return rates[_campaign.id] ?? 80;
}

export default function OwnerDashboardPage() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Campaign Dashboard
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Manage and monitor your campaigns
        </p>
      </div>

      {/* CTA Card */}
      <Card className="border-brand/20 bg-gradient-to-r from-brand/5 to-status-purple/5 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              Contact ClipBox to Launch a Campaign
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Our team will help you set up a custom campaign tailored to your
              game or brand. We handle moderation, payouts, and fraud detection.
            </p>
          </div>
          <Button size="lg" className="shrink-0">
            Get Started
          </Button>
        </div>
      </Card>

      {/* Campaign Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted">
                  Campaign
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Deposited
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Platform Fee
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Creator Budget
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Paid Out
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Remaining
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Views
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Approval
                </th>
                <th className="whitespace-nowrap px-5 py-4 font-medium text-text-muted text-right">
                  Creators
                </th>
              </tr>
            </thead>
            <tbody>
              {mockCampaigns.map((campaign) => {
                const status = getStatusBadge(campaign.status);
                const remaining =
                  campaign.creatorBudget - campaign.totalPaidOut;
                const approvalRate = getApprovalRateForCampaign(campaign);

                return (
                  <tr
                    key={campaign.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <Badge
                        variant={status.color as "green" | "amber" | "gray"}
                        status={campaignStatusToStatusType[campaign.status]}
                      >
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/owner/${campaign.id}/analytics`}
                        className="font-medium text-text-primary hover:text-brand transition-colors"
                      >
                        {campaign.name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatCurrency(campaign.totalDeposited)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-muted">
                      {formatCurrency(campaign.platformFee)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatCurrency(campaign.creatorBudget)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-status-green">
                      {formatCurrency(campaign.totalPaidOut)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatCurrency(remaining)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatNumber(campaign.totalViews)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <span
                        className={
                          approvalRate >= 85
                            ? "text-status-green"
                            : approvalRate >= 70
                              ? "text-status-amber"
                              : "text-status-red"
                        }
                        aria-label={`Approval rate: ${approvalRate}%`}
                      >
                        {approvalRate}%{" "}
                        <span className="text-text-muted text-xs">
                          {approvalRate >= 90
                            ? "Excellent"
                            : approvalRate >= 70
                              ? "Good"
                              : approvalRate >= 50
                                ? "Fair"
                                : "Low"}
                        </span>
                      </span>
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
