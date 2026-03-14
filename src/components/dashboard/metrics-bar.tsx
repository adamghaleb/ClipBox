"use client";

import { Card } from "@/components/ui/card";
import { DeltaIndicator } from "./delta-indicator";
import { Sparkline } from "./sparkline";
import { formatTimeAgo } from "@/lib/utils";

type Metric = {
  label: string;
  value: string;
  delta?: number;
  previousAbsolute?: string;
  currentAbsolute?: string;
  sparklineData?: number[];
  sparklineDates?: string[];
  sparklineColor?: string;
  reverseColor?: boolean;
  tooltip?: string;
};

type MetricsBarProps = {
  metrics: Metric[];
  lastUpdated?: Date;
  isPaused?: boolean;
  onTogglePause?: () => void;
  pendingUpdates?: number;
  onApplyUpdates?: () => void;
};

export function MetricsBar({
  metrics,
  lastUpdated,
  isPaused = false,
  onTogglePause,
  pendingUpdates = 0,
  onApplyUpdates,
}: MetricsBarProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-4 overflow-x-auto">
        {metrics.map((metric, i) => (
          <div
            key={metric.label}
            className={`flex items-center gap-3 min-w-0 flex-1 ${
              i > 0 ? "border-l border-border pl-4" : ""
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-text-muted font-mono uppercase tracking-wider truncate">
                {metric.label}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-semibold text-text-primary tabular-nums">
                  {metric.value}
                </span>
                {metric.delta !== undefined && (
                  <DeltaIndicator
                    value={metric.delta}
                    reverseColor={metric.reverseColor}
                    previousAbsolute={metric.previousAbsolute}
                    currentAbsolute={metric.currentAbsolute}
                  />
                )}
              </div>
            </div>
            {metric.sparklineData && metric.sparklineData.length >= 2 && (
              <Sparkline
                data={metric.sparklineData}
                dates={metric.sparklineDates}
                color={metric.sparklineColor || "var(--color-sparkline-green)"}
                width={64}
                height={20}
              />
            )}
          </div>
        ))}
      </div>

      {/* Footer: freshness indicator + pause/resume */}
      <div className="flex items-center justify-between mt-2">
        {/* Pending updates banner */}
        {pendingUpdates > 0 && isPaused && (
          <button
            type="button"
            onClick={onApplyUpdates}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 border border-brand/20 px-2.5 py-0.5 text-[10px] font-medium text-brand hover:bg-brand/20 transition-colors"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-brand" />
            </span>
            {pendingUpdates} new update{pendingUpdates !== 1 ? "s" : ""}
          </button>
        )}
        {!(pendingUpdates > 0 && isPaused) && <span />}

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <p className="text-[10px] text-text-muted font-mono tabular-nums">
              {isPaused ? "PAUSED" : `SYNC ${formatTimeAgo(lastUpdated)}`}
            </p>
          )}

          {/* Pause/Resume button */}
          {onTogglePause && (
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center justify-center w-5 h-5 rounded-md text-text-muted hover:text-text-secondary hover:bg-bg-card-hover transition-colors focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none"
              aria-label={isPaused ? "Resume live data" : "Pause live data"}
              title={isPaused ? "Resume live data" : "Pause live data"}
            >
              {isPaused ? (
                // Play icon
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              ) : (
                // Pause icon
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
