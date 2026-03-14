import { cn } from "@/lib/utils";

type DeltaIndicatorProps = {
  value: number;
  reverseColor?: boolean;
  size?: "sm" | "md";
};

export function DeltaIndicator({
  value,
  reverseColor = false,
  size = "sm",
}: DeltaIndicatorProps) {
  const isPositive = value >= 0;
  const isNeutral = Math.abs(value) < 0.5;

  const colorClass = isNeutral
    ? "text-text-muted"
    : (isPositive && !reverseColor) || (!isPositive && reverseColor)
      ? "text-status-green"
      : "text-status-red";

  const formatted = `${isPositive ? "+" : ""}${value.toFixed(1)}%`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        colorClass,
        size === "sm" ? "text-xs" : "text-sm",
      )}
    >
      {!isNeutral && (
        <svg
          width={size === "sm" ? 10 : 12}
          height={size === "sm" ? 10 : 12}
          viewBox="0 0 10 10"
          fill="currentColor"
          className={cn(!isPositive && "rotate-180")}
        >
          <path d="M5 2L8.5 7H1.5L5 2Z" />
        </svg>
      )}
      {formatted}
    </span>
  );
}
