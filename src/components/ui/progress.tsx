import { cn } from "@/lib/utils";

export function Progress({
  value,
  max = 100,
  className,
  barClassName,
}: {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
}) {
  const percent = Math.min((value / max) * 100, 100);

  return (
    <div
      className={cn(
        "h-1.5 w-full rounded-full bg-white/5 overflow-hidden",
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
