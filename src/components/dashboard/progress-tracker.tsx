"use client";

import { cn } from "@/lib/utils";

type Milestone = {
  label: string;
  value: number;
};

type ProgressTrackerProps = {
  title: string;
  value: number;
  max: number;
  milestones?: Milestone[];
  color?: "brand" | "green" | "amber" | "purple";
  formatValue?: (v: number) => string;
};

const colorMap = {
  brand: {
    bar: "bg-brand",
    bg: "bg-brand/10",
    dot: "bg-brand",
    text: "text-brand",
  },
  green: {
    bar: "bg-status-green",
    bg: "bg-status-green/10",
    dot: "bg-status-green",
    text: "text-status-green",
  },
  amber: {
    bar: "bg-status-amber",
    bg: "bg-status-amber/10",
    dot: "bg-status-amber",
    text: "text-status-amber",
  },
  purple: {
    bar: "bg-status-purple",
    bg: "bg-status-purple/10",
    dot: "bg-status-purple",
    text: "text-status-purple",
  },
};

export function ProgressTracker({
  title,
  value,
  max,
  milestones = [],
  color = "brand",
  formatValue,
}: ProgressTrackerProps) {
  const percent = Math.min((value / max) * 100, 100);
  const colors = colorMap[color];
  const display = formatValue ? formatValue(value) : `${Math.round(percent)}%`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-text-primary">{title}</span>
        <span className={cn("text-sm font-semibold tabular-nums", colors.text)}>
          {display}
        </span>
      </div>

      {/* Progress bar */}
      <div className={cn("relative h-2 rounded-full", colors.bg)}>
        <div
          className={cn("h-full rounded-full progress-fill", colors.bar)}
          style={{ width: `${percent}%` }}
        />
        {/* Milestone markers */}
        {milestones.map((m) => {
          const pos = Math.min((m.value / max) * 100, 100);
          const reached = value >= m.value;
          return (
            <div
              key={m.label}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
              style={{ left: `${pos}%` }}
            >
              <div
                className={cn(
                  "h-3 w-3 rounded-full border-2 border-bg-card",
                  reached ? colors.dot : "bg-bg-elevated",
                )}
              />
            </div>
          );
        })}
      </div>

      {/* Milestone labels */}
      {milestones.length > 0 && (
        <div className="relative h-4">
          {milestones.map((m) => {
            const pos = Math.min((m.value / max) * 100, 100);
            const reached = value >= m.value;
            return (
              <span
                key={m.label}
                className={cn(
                  "absolute -translate-x-1/2 text-[10px] tabular-nums",
                  reached ? colors.text : "text-text-muted",
                )}
                style={{ left: `${pos}%` }}
              >
                {m.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
