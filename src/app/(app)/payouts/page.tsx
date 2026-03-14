"use client";

import { mockSubmissions, mockPayouts } from "@/lib/mock-data";
import { EarningsSummary } from "@/components/payouts/earnings-summary";
import { EarningsTable } from "@/components/payouts/earnings-table";
import { PayoutHistory } from "@/components/payouts/payout-history";
import { StripeConnectCta } from "@/components/payouts/stripe-connect-cta";

// Derived data
const approvedSubmissions = mockSubmissions.filter(
  (s) => s.status === "APPROVED",
);
const pendingSubmissions = mockSubmissions.filter(
  (s) => s.status === "PENDING_REVIEW",
);

const availableBalance = approvedSubmissions.reduce(
  (sum, s) => sum + s.paidOut,
  0,
);
const pendingBalance =
  approvedSubmissions.reduce((sum, s) => sum + s.estimatedEarnings, 0) -
  availableBalance +
  pendingSubmissions.reduce((sum, s) => sum + s.estimatedEarnings, 0);
const lifetimeEarnings = mockSubmissions.reduce(
  (sum, s) => sum + s.estimatedEarnings,
  0,
);

export default function PayoutsPage() {
  const hasStripeSetup = false; // Show empty state by default

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary">Payouts</h1>
          <p className="text-sm text-text-muted mt-1">
            Track your earnings and manage withdrawals
          </p>
        </div>

        {/* Balance Cards */}
        <EarningsSummary
          availableBalance={availableBalance}
          pendingBalance={pendingBalance}
          lifetimeEarnings={lifetimeEarnings}
          onWithdrawClick={() => {
            /* withdrawal flow */
          }}
        />

        {/* Earnings Breakdown */}
        <EarningsTable approvedSubmissions={approvedSubmissions} />

        {/* Payout History */}
        <PayoutHistory payouts={mockPayouts} />

        {/* Set Up Payout Method CTA */}
        {!hasStripeSetup && <StripeConnectCta />}
      </div>
    </div>
  );
}
