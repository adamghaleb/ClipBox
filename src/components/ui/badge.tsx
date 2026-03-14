import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  Clock,
  X,
  AlertTriangle,
  CircleDot,
  CircleOff,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type BadgeVariant = "green" | "amber" | "red" | "blue" | "purple" | "gray";

type StatusType =
  | "approved"
  | "pending"
  | "rejected"
  | "flagged"
  | "active"
  | "ended";

const variantStyles: Record<BadgeVariant, string> = {
  green: "bg-status-green-bg text-status-green",
  amber: "bg-status-amber-bg text-status-amber",
  red: "bg-status-red-bg text-status-red",
  blue: "bg-status-blue-bg text-status-blue",
  purple: "bg-status-purple-bg text-status-purple",
  gray: "bg-white/5 text-text-muted",
};

const statusIconMap: Record<StatusType, LucideIcon> = {
  approved: CheckCircle2,
  pending: Clock,
  rejected: X,
  flagged: AlertTriangle,
  active: CircleDot,
  ended: CircleOff,
};

const statusAriaMap: Record<StatusType, string> = {
  approved: "Status: Approved",
  pending: "Status: Pending",
  rejected: "Status: Rejected",
  flagged: "Status: Flagged",
  active: "Status: Active",
  ended: "Status: Ended",
};

export function Badge({
  children,
  variant = "gray",
  status,
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  status?: StatusType;
  className?: string;
}) {
  const StatusIcon = status ? statusIconMap[status] : null;
  const ariaLabel = status ? statusAriaMap[status] : undefined;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className,
      )}
      role={status ? "status" : undefined}
      aria-label={ariaLabel}
    >
      {StatusIcon && <StatusIcon className="h-3 w-3 shrink-0" />}
      {children}
    </span>
  );
}

export type { BadgeVariant, StatusType };
