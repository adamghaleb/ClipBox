"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type DeltaIndicatorProps = {
  /** The percentage change value */
  value: number;
  /** If true, positive = bad (e.g. rejection rate) */
  reverseColor?: boolean;
  size?: "sm" | "md";
  /** Absolute values to show on hover: "42,100 -> 47,350" */
  previousAbsolute?: string;
  currentAbsolute?: string;
};

export function DeltaIndicator({
  value,
  reverseColor = false,
  size = "sm",
  previousAbsolute,
  currentAbsolute,
}: DeltaIndicatorProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const isPositive = value >= 0;
  const isNeutral = Math.abs(value) < 0.5;

  const colorClass = isNeutral
    ? "text-text-muted"
    : (isPositive && !reverseColor) || (!isPositive && reverseColor)
      ? "text-status-green"
      : "text-status-red";

  const formatted = `${isPositive ? "+" : ""}${value.toFixed(1)}%`;
  const hasAbsoluteValues = previousAbsolute && currentAbsolute;

  return (
    <span className="relative inline-flex items-center">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium tabular-nums cursor-default",
          colorClass,
          size === "sm" ? "text-xs" : "text-sm",
        )}
        onMouseEnter={() => hasAbsoluteValues && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => hasAbsoluteValues && setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        tabIndex={hasAbsoluteValues ? 0 : undefined}
        role={hasAbsoluteValues ? "button" : undefined}
        aria-label={
          hasAbsoluteValues
            ? `${formatted}: ${previousAbsolute} to ${currentAbsolute}`
            : formatted
        }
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

      {/* Absolute value tooltip */}
      {showTooltip && hasAbsoluteValues && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap rounded-lg border border-border-strong bg-bg-elevated px-3 py-1.5 text-xs text-text-secondary shadow-lg z-20">
          <span className="text-text-muted">{previousAbsolute}</span>
          <span className="mx-1.5 text-text-muted">&rarr;</span>
          <span className="text-text-primary font-medium">
            {currentAbsolute}
          </span>
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-bg-elevated" />
        </div>
      )}
    </span>
  );
}
