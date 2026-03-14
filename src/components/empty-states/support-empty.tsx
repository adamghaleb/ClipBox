"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock } from "lucide-react";

/**
 * Support tickets empty state: "No tickets - you're all set" with response time info.
 */
export function SupportEmpty() {
  return (
    <EmptyState
      icon={<CheckCircle2 className="h-6 w-6 text-status-green" />}
      title="No tickets -- you're all set!"
      subtitle="If you ever need help, submit a ticket above and we'll respond within 24 hours."
      badge={
        <Badge variant="green">
          <Clock className="h-3 w-3" />
          Avg. response: under 12 hours
        </Badge>
      }
      compact
    />
  );
}
