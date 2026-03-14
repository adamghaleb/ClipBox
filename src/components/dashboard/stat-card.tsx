"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DeltaIndicator } from "./delta-indicator";
import { Sparkline } from "./sparkline";
import { cn, formatTimeAgo } from "@/lib/utils";

type StatCardProps = {
  title: string;
  value: string;
  valueColor?: "green" | "amber" | "blue" | "white";
  subtitle?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  tooltip?: string;
  delta?: number;
  sparklineData?: number[];
  sparklineColor?: string;
  lastUpdated?: Date;
};

const valueColorMap: Record<string, string> = {
  green: "text-status-green",
  amber: "text-status-amber",
  blue: "text-status-blue",
  white: "text-text-primary",
};

export function StatCard({
  title,
  value,
  valueColor = "white",
  subtitle,
  action,
  tooltip,
  delta,
  sparklineData,
  sparklineColor,
  lastUpdated,
}: StatCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <Card className="relative flex flex-col gap-1 p-5 group hover:border-border-strong hover:bg-bg-card-hover transition-all duration-300">
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-text-muted font-mono uppercase tracking-wider text-[11px]">
            {title}
          </span>
          {tooltip && (
            <div className="relative">
              <button
                type="button"
                className="inline-flex items-center justify-center min-w-11 min-h-11 -m-3.5 rounded-full bg-brand/5 text-text-muted hover:text-brand hover:bg-brand/10 transition-colors cursor-help"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                onFocus={() => setShowTooltip(true)}
                onBlur={() => setShowTooltip(false)}
                aria-label={tooltip}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </button>
              {showTooltip && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-52 rounded-lg border border-brand/20 bg-bg-elevated px-3 py-2 text-xs text-text-secondary shadow-lg shadow-brand/5 z-10">
                  {tooltip}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-bg-elevated" />
                </div>
              )}
            </div>
          )}
        </div>
        {lastUpdated && (
          <span className="text-[10px] text-text-muted font-mono">
            {formatTimeAgo(lastUpdated)}
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-3xl font-bold tracking-tight animate-count",
                valueColorMap[valueColor],
              )}
            >
              {value}
            </span>
            {delta !== undefined && <DeltaIndicator value={delta} />}
          </div>
          {subtitle && (
            <span className="text-xs text-text-muted truncate">{subtitle}</span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {sparklineData && sparklineData.length >= 2 && (
            <Sparkline
              data={sparklineData}
              color={sparklineColor || "var(--color-sparkline-green)"}
            />
          )}
          {action && (
            <Button
              variant="primary"
              size="sm"
              onClick={action.onClick}
              className="shrink-0"
            >
              {action.label}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
