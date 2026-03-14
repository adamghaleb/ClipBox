"use client";

import { useState, useRef, useId } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";

type DisabledTooltipProps = {
  children: React.ReactNode;
  disabled: boolean;
  reason: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
};

export function DisabledTooltip({
  children,
  disabled,
  reason,
  actionLabel,
  actionHref,
  className,
}: DisabledTooltipProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);

  if (!disabled) {
    return <>{children}</>;
  }

  return (
    <div
      ref={wrapperRef}
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onFocus={() => setShowTooltip(true)}
      onBlur={() => setShowTooltip(false)}
    >
      <div aria-describedby={showTooltip ? tooltipId : undefined}>
        {children}
      </div>

      {showTooltip && (
        <div
          id={tooltipId}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-xl border border-border-strong bg-bg-elevated px-3.5 py-2.5 shadow-xl"
        >
          <p className="text-xs leading-relaxed text-text-secondary">
            {reason}
          </p>
          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brand transition-colors hover:text-brand-light"
            >
              {actionLabel}
              <span aria-hidden="true">&rarr;</span>
            </Link>
          )}
          <div className="absolute left-1/2 top-full -translate-x-1/2 border-4 border-transparent border-t-bg-elevated" />
        </div>
      )}
    </div>
  );
}
