"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/utils";

type DataPoint = {
  date: string;
  earnings: number;
  campaignName: string;
};

type EarningsChartProps = {
  data: DataPoint[];
};

const CHART_WIDTH = 600;
const CHART_HEIGHT = 200;
const PADDING = { top: 20, right: 20, bottom: 40, left: 60 };

const INNER_WIDTH = CHART_WIDTH - PADDING.left - PADDING.right;
const INNER_HEIGHT = CHART_HEIGHT - PADDING.top - PADDING.bottom;

// Campaign colors for the bars
const CAMPAIGN_COLORS = [
  "var(--color-brand, #6366f1)",
  "#22c55e",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#8b5cf6",
];

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function EarningsChart({ data }: EarningsChartProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    earnings: number;
    campaignName: string;
  } | null>(null);

  const maxEarnings = Math.max(...data.map((d) => d.earnings), 0.01);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-text-muted">
          No earnings data for this period
        </p>
      </div>
    );
  }

  // Build unique campaign color mapping
  const campaignNames = [...new Set(data.map((d) => d.campaignName))];
  const campaignColorMap = new Map(
    campaignNames.map((name, i) => [
      name,
      CAMPAIGN_COLORS[i % CAMPAIGN_COLORS.length],
    ]),
  );

  const barWidth = Math.min((INNER_WIDTH / data.length) * 0.7, 30);
  const barGap = (INNER_WIDTH - barWidth * data.length) / (data.length + 1);

  // Y-axis ticks
  const yTicks = [0, maxEarnings / 2, maxEarnings];

  // X-axis tick indices
  const xTickCount = Math.min(data.length, 6);
  const xTickIndices = Array.from({ length: xTickCount }, (_, i) =>
    Math.round((i / Math.max(xTickCount - 1, 1)) * (data.length - 1)),
  );

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        <g transform={`translate(${PADDING.left}, ${PADDING.top})`}>
          {/* Grid lines */}
          {yTicks.map((tick, i) => (
            <line
              key={i}
              x1={0}
              y1={INNER_HEIGHT - (tick / maxEarnings) * INNER_HEIGHT}
              x2={INNER_WIDTH}
              y2={INNER_HEIGHT - (tick / maxEarnings) * INNER_HEIGHT}
              stroke="currentColor"
              strokeOpacity={0.08}
              strokeDasharray="4 4"
            />
          ))}

          {/* Bars */}
          {data.map((d, i) => {
            const barHeight = (d.earnings / maxEarnings) * INNER_HEIGHT;
            const x = barGap + i * (barWidth + barGap);
            const y = INNER_HEIGHT - barHeight;
            const color =
              campaignColorMap.get(d.campaignName) || CAMPAIGN_COLORS[0];

            return (
              <rect
                key={d.date + i}
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 1)}
                rx={3}
                fill={color}
                opacity={0.85}
                className="cursor-pointer transition-opacity hover:opacity-100"
                onMouseEnter={(e) => {
                  const svgRect = (
                    e.currentTarget.closest("svg") as SVGSVGElement
                  )?.getBoundingClientRect();
                  if (!svgRect) return;
                  const scaleX = svgRect.width / CHART_WIDTH;
                  const scaleY = svgRect.height / CHART_HEIGHT;
                  setTooltip({
                    x:
                      (x + barWidth / 2 + PADDING.left) * scaleX + svgRect.left,
                    y: (y + PADDING.top) * scaleY + svgRect.top - 50,
                    date: d.date,
                    earnings: d.earnings,
                    campaignName: d.campaignName,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
              />
            );
          })}

          {/* Y-axis labels */}
          {yTicks.map((tick, i) => (
            <text
              key={i}
              x={-8}
              y={INNER_HEIGHT - (tick / maxEarnings) * INNER_HEIGHT}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-text-muted text-[10px]"
            >
              {formatCurrency(tick)}
            </text>
          ))}

          {/* X-axis labels */}
          {xTickIndices.map((idx) => {
            const x = barGap + idx * (barWidth + barGap) + barWidth / 2;
            return (
              <text
                key={idx}
                x={x}
                y={INNER_HEIGHT + 20}
                textAnchor="middle"
                className="fill-text-muted text-[10px]"
              >
                {formatDateLabel(data[idx].date)}
              </text>
            );
          })}
        </g>
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 rounded-lg border border-border bg-bg-card px-3 py-2 text-xs shadow-lg pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: "translateX(-50%)",
          }}
        >
          <p className="text-text-muted">{formatDateLabel(tooltip.date)}</p>
          <p className="font-semibold text-status-green">
            {formatCurrency(tooltip.earnings)}
          </p>
          <p className="text-text-secondary truncate max-w-[150px]">
            {tooltip.campaignName}
          </p>
        </div>
      )}
    </div>
  );
}
