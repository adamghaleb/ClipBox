"use client";

import { useState, useCallback } from "react";
import { formatNumber } from "@/lib/utils";

type DataPoint = {
  date: string;
  views: number;
};

type ViewsTrendChartProps = {
  data: DataPoint[];
};

const CHART_WIDTH = 600;
const CHART_HEIGHT = 200;
const PADDING = { top: 20, right: 20, bottom: 40, left: 60 };

const INNER_WIDTH = CHART_WIDTH - PADDING.left - PADDING.right;
const INNER_HEIGHT = CHART_HEIGHT - PADDING.top - PADDING.bottom;

function formatDateLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ViewsTrendChart({ data }: ViewsTrendChartProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    date: string;
    views: number;
  } | null>(null);

  const maxViews = Math.max(...data.map((d) => d.views), 1);
  const minViews = 0;
  const range = maxViews - minViews || 1;

  const getX = useCallback(
    (index: number) => {
      if (data.length <= 1) return INNER_WIDTH / 2;
      return (index / (data.length - 1)) * INNER_WIDTH;
    },
    [data.length],
  );

  const getY = useCallback(
    (value: number) => {
      return INNER_HEIGHT - ((value - minViews) / range) * INNER_HEIGHT;
    },
    [range],
  );

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-sm text-text-muted">No view data for this period</p>
      </div>
    );
  }

  // Build the SVG line path
  const linePath = data
    .map((d, i) => {
      const x = getX(i);
      const y = getY(d.views);
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  // Build the area path (fill below the line)
  const areaPath = `${linePath} L ${getX(data.length - 1)} ${INNER_HEIGHT} L ${getX(0)} ${INNER_HEIGHT} Z`;

  // Y-axis tick values
  const yTicks = [0, Math.round(maxViews / 2), maxViews];

  // X-axis tick indices (show ~5 labels max)
  const xTickCount = Math.min(data.length, 5);
  const xTickIndices = Array.from({ length: xTickCount }, (_, i) =>
    Math.round((i / (xTickCount - 1)) * (data.length - 1)),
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
          {yTicks.map((tick) => (
            <line
              key={tick}
              x1={0}
              y1={getY(tick)}
              x2={INNER_WIDTH}
              y2={getY(tick)}
              stroke="currentColor"
              strokeOpacity={0.08}
              strokeDasharray="4 4"
            />
          ))}

          {/* Area fill */}
          <path d={areaPath} fill="url(#viewsGradient)" opacity={0.3} />

          {/* Line */}
          <path
            d={linePath}
            fill="none"
            stroke="var(--color-brand, #6366f1)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points (interactive) */}
          {data.map((d, i) => (
            <circle
              key={d.date}
              cx={getX(i)}
              cy={getY(d.views)}
              r={4}
              fill="var(--color-brand, #6366f1)"
              stroke="var(--color-bg-card, #1a1a2e)"
              strokeWidth={2}
              className="cursor-pointer transition-all hover:r-6"
              onMouseEnter={(e) => {
                const svgRect = (
                  e.currentTarget.closest("svg") as SVGSVGElement
                )?.getBoundingClientRect();
                if (!svgRect) return;
                const scaleX = svgRect.width / CHART_WIDTH;
                const scaleY = svgRect.height / CHART_HEIGHT;
                setTooltip({
                  x: (getX(i) + PADDING.left) * scaleX + svgRect.left,
                  y: (getY(d.views) + PADDING.top) * scaleY + svgRect.top - 40,
                  date: d.date,
                  views: d.views,
                });
              }}
              onMouseLeave={() => setTooltip(null)}
            />
          ))}

          {/* Y-axis labels */}
          {yTicks.map((tick) => (
            <text
              key={tick}
              x={-8}
              y={getY(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-text-muted text-[10px]"
            >
              {formatNumber(tick)}
            </text>
          ))}

          {/* X-axis labels */}
          {xTickIndices.map((idx) => (
            <text
              key={idx}
              x={getX(idx)}
              y={INNER_HEIGHT + 20}
              textAnchor="middle"
              className="fill-text-muted text-[10px]"
            >
              {formatDateLabel(data[idx].date)}
            </text>
          ))}

          {/* Gradient definition */}
          <defs>
            <linearGradient id="viewsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--color-brand, #6366f1)"
                stopOpacity={0.4}
              />
              <stop
                offset="100%"
                stopColor="var(--color-brand, #6366f1)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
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
          <p className="font-semibold text-text-primary">
            {formatNumber(tooltip.views)} views
          </p>
        </div>
      )}
    </div>
  );
}
