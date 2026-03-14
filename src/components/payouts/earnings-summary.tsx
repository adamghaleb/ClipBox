import { StatCard } from "@/components/dashboard/stat-card";
import { formatCurrency } from "@/lib/utils";

export interface EarningsSummaryProps {
  availableBalance: number;
  pendingBalance: number;
  lifetimeEarnings: number;
  onWithdrawClick: () => void;
}

export function EarningsSummary({
  availableBalance,
  pendingBalance,
  lifetimeEarnings,
  onWithdrawClick,
}: EarningsSummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <StatCard
        title="Available Balance"
        value={formatCurrency(availableBalance)}
        valueColor="green"
        action={{
          label: "Withdraw",
          onClick: onWithdrawClick,
        }}
      />
      <StatCard
        title="Pending Balance"
        value={formatCurrency(pendingBalance)}
        valueColor="amber"
        tooltip="Approved earnings still in the 7-day clearing window. Once cleared, they move to your available balance."
      />
      <StatCard
        title="Lifetime Earnings"
        value={formatCurrency(lifetimeEarnings)}
        valueColor="white"
      />
    </div>
  );
}
