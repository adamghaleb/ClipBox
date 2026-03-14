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
  green: "bg-status-green-bg text-status-green border-status-green/20",
  amber: "bg-status-amber-bg text-status-amber border-status-amber/20",
  red: "bg-status-red-bg text-status-red border-status-red/20",
  blue: "bg-status-blue-bg text-status-blue border-status-blue/20",
  purple: "bg-status-purple-bg text-status-purple border-status-purple/20",
  gray: "bg-bg-elevated text-text-secondary border-border",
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
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium font-mono uppercase tracking-wider transition-all duration-200",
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
