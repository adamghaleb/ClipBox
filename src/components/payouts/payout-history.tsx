import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatTimeAgo } from "@/lib/utils";
import { getPayoutStatusBadge } from "@/lib/status-config";
import type { PayoutRecord } from "@/types";

export interface PayoutHistoryProps {
  payouts: PayoutRecord[];
}

export function PayoutHistory({ payouts }: PayoutHistoryProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Payout History
        </h2>
        <Badge variant="gray">
          {payouts.length} withdrawal
          {payouts.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      <Card className="overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-[1fr_1fr_0.8fr_0.8fr] items-center gap-3 px-4 py-2.5 border-b border-border bg-bg-elevated/50 text-xs text-text-muted font-medium uppercase tracking-wider">
          <span>Date</span>
          <span>Amount</span>
          <span>Method</span>
          <span className="text-right">Status</span>
        </div>

        {/* Rows */}
        {payouts.map((payout) => {
          const config = getPayoutStatusBadge(payout.status);
          return (
            <div
              key={payout.id}
              className="grid grid-cols-[1fr_1fr_0.8fr_0.8fr] items-center gap-3 px-4 py-3 border-b border-border last:border-b-0 text-sm"
            >
              <span className="text-text-secondary">
                {formatTimeAgo(new Date(payout.createdAt))}
              </span>
              <span className="text-text-primary font-medium tabular-nums">
                {formatCurrency(payout.amount)}
              </span>
              <div className="flex items-center gap-1.5">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-[#635BFF]"
                >
                  <path
                    d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.918 3.757 7.043c0 4.125 2.516 5.915 6.6 7.458 2.593.98 3.495 1.696 3.495 2.773 0 .937-.769 1.493-2.215 1.493-1.905 0-4.88-.947-6.836-2.203L4 22.15C5.832 23.346 8.94 24 11.582 24c2.645 0 4.824-.647 6.357-1.872 1.668-1.337 2.503-3.28 2.503-5.622 0-4.236-2.581-5.986-6.466-7.356z"
                    fill="currentColor"
                  />
                </svg>
                <span className="text-text-muted text-xs">Stripe</span>
              </div>
              <div className="flex justify-end">
                <Badge
                  variant={config.color as "green" | "amber" | "red" | "gray"}
                >
                  {config.label}
                </Badge>
              </div>
            </div>
          );
        })}

        {payouts.length === 0 && (
          <div className="px-4 py-12 text-center text-text-muted text-sm">
            No payouts yet.
          </div>
        )}
      </Card>
    </div>
  );
}
