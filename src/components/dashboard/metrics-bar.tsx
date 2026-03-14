"use client";

import { Card } from "@/components/ui/card";
import { DeltaIndicator } from "./delta-indicator";
import { Sparkline } from "./sparkline";
import { formatTimeAgo } from "@/lib/utils";

type Metric = {
  label: string;
  value: string;
  delta?: number;
  sparklineData?: number[];
  sparklineColor?: string;
  reverseColor?: boolean;
};

type MetricsBarProps = {
  metrics: Metric[];
  lastUpdated?: Date;
};

export function MetricsBar({ metrics, lastUpdated }: MetricsBarProps) {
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
                  />
                )}
              </div>
            </div>
            {metric.sparklineData && (
              <Sparkline
                data={metric.sparklineData}
                color={metric.sparklineColor || "var(--color-sparkline-green)"}
                width={64}
                height={20}
              />
            )}
          </div>
        ))}
      </div>
      {lastUpdated && (
        <p className="mt-2 text-[10px] text-text-muted text-right font-mono">
          SYNC {formatTimeAgo(lastUpdated)}
        </p>
      )}
    </Card>
  );
}
