"use client";

import { useId, useState, useRef } from "react";

type SparklineProps = {
  data: number[];
  /** Optional date labels for each data point (for tooltips) */
  dates?: string[];
  color?: string;
  width?: number;
  height?: number;
};

export function Sparkline({
  data,
  dates,
  color = "var(--color-sparkline-green)",
  width = 80,
  height = 24,
}: SparklineProps) {
  const id = useId();
  const gradientId = `sparkline-grad-${id}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const padding = 2;

  // Compute points
  const pointCoords = data.map((value, i) => {
    const x = (i / (data.length - 1)) * (width - padding * 2) + padding;
    const y =
      height - padding - ((value - min) / range) * (height - padding * 2);
    return { x, y, value };
  });

  const points = pointCoords.map((p) => `${p.x},${p.y}`).join(" ");

  const lastPoint = pointCoords[pointCoords.length - 1];

  // Fill area path
  const firstX = padding;
  const fillPath = `M ${firstX},${height} L ${points
    .split(" ")
    .map((p) => p)
    .join(" L ")} L ${lastPoint.x},${height} Z`;

  function handleMouseMove(e: React.MouseEvent<SVGSVGElement>) {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relativeX = e.clientX - rect.left;
    const dataIndex = Math.round(
      ((relativeX - padding) / (width - padding * 2)) * (data.length - 1),
    );
    const clampedIndex = Math.max(0, Math.min(data.length - 1, dataIndex));
    setHoveredIndex(clampedIndex);
    setTooltipPos({
      x: pointCoords[clampedIndex].x,
      y: pointCoords[clampedIndex].y,
    });
  }

  function handleMouseLeave() {
    setHoveredIndex(null);
  }

  function handleFocus() {
    // Show last point on focus for keyboard accessibility
    setHoveredIndex(data.length - 1);
    setTooltipPos({
      x: pointCoords[data.length - 1].x,
      y: pointCoords[data.length - 1].y,
    });
  }

  function handleBlur() {
    setHoveredIndex(null);
  }

  const hoveredPoint = hoveredIndex !== null ? pointCoords[hoveredIndex] : null;
  const hoveredDate = hoveredIndex !== null ? dates?.[hoveredIndex] : null;

  return (
    <div className="relative inline-block">
      <svg
        ref={svgRef}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="shrink-0 cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        tabIndex={0}
        role="img"
        aria-label={`Sparkline chart, range ${min} to ${max}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={fillPath} fill={`url(#${gradientId})`} />
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Last point dot */}
        <circle cx={lastPoint.x} cy={lastPoint.y} r={2} fill={color} />

        {/* Hovered point indicator */}
        {hoveredPoint && (
          <>
            {/* Vertical crosshair line */}
            <line
              x1={hoveredPoint.x}
              y1={0}
              x2={hoveredPoint.x}
              y2={height}
              stroke={color}
              strokeWidth={0.5}
              strokeDasharray="2,2"
              opacity={0.5}
            />
            {/* Hovered dot */}
            <circle
              cx={hoveredPoint.x}
              cy={hoveredPoint.y}
              r={3}
              fill={color}
              stroke="var(--color-bg-card)"
              strokeWidth={1.5}
            />
          </>
        )}
      </svg>

      {/* Tooltip */}
      {hoveredIndex !== null && hoveredPoint && (
        <div
          className="absolute bottom-full mb-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-border-strong bg-bg-elevated px-2 py-1 text-[10px] text-text-secondary shadow-lg z-30 pointer-events-none"
          style={{ left: tooltipPos.x }}
        >
          <span className="text-text-primary font-semibold tabular-nums">
            {typeof hoveredPoint.value === "number" &&
            hoveredPoint.value >= 1000
              ? hoveredPoint.value.toLocaleString()
              : hoveredPoint.value}
          </span>
          {hoveredDate && (
            <span className="ml-1.5 text-text-muted">{hoveredDate}</span>
          )}
        </div>
      )}
    </div>
  );
}
