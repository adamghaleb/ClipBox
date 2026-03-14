"use client";

import { cn } from "@/lib/utils";
import { useAnimatedNumber } from "@/hooks/use-animated-number";

type AnimatedValueProps = {
  /** The current numeric value */
  value: number;
  /** Format function to display the value */
  format: (value: number) => string;
  /** Additional CSS classes */
  className?: string;
  /** Whether animation is enabled */
  enabled?: boolean;
};

/**
 * Renders a numeric value with count-up animation and flash highlight
 * when the value changes. Used for change blindness prevention (Issue #55).
 */
export function AnimatedValue({
  value,
  format,
  className,
  enabled = true,
}: AnimatedValueProps) {
  const { displayValue, isFlashing } = useAnimatedNumber(value, { enabled });

  return (
    <span
      className={cn(
        "transition-all duration-300",
        isFlashing && "kpi-flash",
        className,
      )}
    >
      {format(displayValue)}
    </span>
  );
}
