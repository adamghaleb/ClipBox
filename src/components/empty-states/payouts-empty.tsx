"use client";

import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Wallet, TrendingUp } from "lucide-react";

/**
 * Payouts page empty state when user has no earnings yet.
 * Shows earnings potential message with campaign link.
 */
export function PayoutsEmpty() {
  const router = useRouter();

  return (
    <EmptyState
      icon={<Wallet className="h-6 w-6" />}
      title="No earnings yet"
      subtitle="Start earning by submitting clips to campaigns. Top creators earn $100-500+ per month."
      badge={
        <Badge variant="green">
          <TrendingUp className="h-3 w-3" />
          Earning potential: $2-8 CPM
        </Badge>
      }
      action={{
        label: "Find Campaigns to Join",
        onClick: () => router.push("/campaigns"),
      }}
      secondaryAction={{
        label: "How Payouts Work",
        onClick: () => router.push("/faq"),
        variant: "ghost",
      }}
    />
  );
}
