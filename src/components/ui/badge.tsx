import { cn } from "@/lib/utils";

type BadgeVariant = "green" | "amber" | "red" | "blue" | "purple" | "gray";

const variantStyles: Record<BadgeVariant, string> = {
  green: "bg-status-green-bg text-status-green border-status-green/20",
  amber: "bg-status-amber-bg text-status-amber border-status-amber/20",
  red: "bg-status-red-bg text-status-red border-status-red/20",
  blue: "bg-status-blue-bg text-status-blue border-status-blue/20",
  purple: "bg-status-purple-bg text-status-purple border-status-purple/20",
  gray: "bg-bg-elevated text-text-secondary border-border",
};

export function Badge({
  children,
  variant = "gray",
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium font-mono uppercase tracking-wider transition-all duration-200",
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
