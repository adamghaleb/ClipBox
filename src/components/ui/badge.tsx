import { cn } from "@/lib/utils";

type BadgeVariant = "green" | "amber" | "red" | "blue" | "purple" | "gray";

const variantStyles: Record<BadgeVariant, string> = {
  green: "bg-status-green-bg text-status-green",
  amber: "bg-status-amber-bg text-status-amber",
  red: "bg-status-red-bg text-status-red",
  blue: "bg-status-blue-bg text-status-blue",
  purple: "bg-status-purple-bg text-status-purple",
  gray: "bg-white/5 text-text-muted",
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
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
