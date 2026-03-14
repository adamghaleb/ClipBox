"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp } from "lucide-react";

/**
 * Dashboard empty state for new users with zero data.
 * Shows a sample stat card preview to give users a taste of what they will see.
 */
export function DashboardEmpty() {
  const router = useRouter();

  return (
    <EmptyState
      icon={<BarChart3 className="h-6 w-6" />}
      title="Your dashboard is waiting for data"
      subtitle="Complete your first campaign to see real stats here. Here's a preview of what you'll unlock."
      illustration={<DashboardPreviewCard />}
      action={{
        label: "Browse Campaigns",
        onClick: () => router.push("/campaigns"),
      }}
      secondaryAction={{
        label: "Complete Profile",
        onClick: () => router.push("/profile"),
        variant: "outline",
      }}
    />
  );
}

/** A decorative sample stat card that shows what the dashboard will look like. */
function DashboardPreviewCard() {
  return (
    <Card className="pointer-events-none w-72 p-4 opacity-60">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
          Available Balance
        </span>
        <Badge variant="green">Sample</Badge>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <span className="text-2xl font-bold text-status-green">$127.40</span>
          <div className="mt-0.5 flex items-center gap-1 text-xs text-status-green">
            <TrendingUp className="h-3 w-3" />
            +12.3% this week
          </div>
        </div>
        {/* Mini sparkline placeholder */}
        <svg
          width="64"
          height="20"
          viewBox="0 0 64 20"
          className="shrink-0 text-status-green"
        >
          <polyline
            points="2,16 12,12 22,14 32,8 42,10 52,4 62,6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.6"
          />
        </svg>
      </div>
    </Card>
  );
}
