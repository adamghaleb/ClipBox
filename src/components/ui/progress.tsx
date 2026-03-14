import { cn } from "@/lib/utils";

export function Progress({
  value,
  max = 100,
  className,
  barClassName,
  "aria-label": ariaLabel,
}: {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  "aria-label"?: string;
}) {
  const percent = Math.min((value / max) * 100, 100);

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={ariaLabel}
      className={cn(
        "h-1.5 w-full rounded-full bg-brand/10 overflow-hidden",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full progress-fill bg-brand",
          barClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
