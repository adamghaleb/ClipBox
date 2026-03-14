"use client";

import { cn } from "@/lib/utils";
import { Button } from "./button";

type EmptyStateAction = {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "outline" | "ghost";
};

type EmptyStateStep = {
  number: number;
  label: string;
  description?: string;
  href?: string;
};

export type EmptyStateProps = {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  /** Primary CTA */
  action?: EmptyStateAction;
  /** Secondary CTA */
  secondaryAction?: EmptyStateAction;
  /** Multi-step walkthrough displayed below the title */
  steps?: EmptyStateStep[];
  /** Custom illustration or preview component rendered above the icon */
  illustration?: React.ReactNode;
  /** Optional badge or label displayed above the title */
  badge?: React.ReactNode;
  /** Additional content rendered after the title/subtitle area */
  children?: React.ReactNode;
  className?: string;
  /** Compact mode for inline empty states within cards */
  compact?: boolean;
};

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
  secondaryAction,
  steps,
  illustration,
  badge,
  children,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "py-8 px-4" : "py-12 px-4",
        className,
      )}
    >
      {/* Illustration (custom preview component) */}
      {illustration && <div className="mb-5">{illustration}</div>}

      {/* Icon */}
      {!illustration && (
        <div
          className={cn(
            "mb-4 flex items-center justify-center rounded-2xl bg-bg-elevated text-text-muted",
            compact ? "h-12 w-12" : "h-14 w-14",
          )}
        >
          {icon}
        </div>
      )}

      {/* Badge */}
      {badge && <div className="mb-3">{badge}</div>}

      {/* Title */}
      <h3
        className={cn(
          "font-semibold text-text-primary",
          compact ? "text-sm" : "text-base",
        )}
      >
        {title}
      </h3>

      {/* Subtitle */}
      {subtitle && (
        <p
          className={cn(
            "mt-1 text-text-muted",
            compact ? "max-w-xs text-xs" : "max-w-sm text-sm",
          )}
        >
          {subtitle}
        </p>
      )}

      {/* Multi-step walkthrough */}
      {steps && steps.length > 0 && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-6">
          {steps.map((step, i) => (
            <div key={step.number} className="flex items-center gap-3 sm:gap-2">
              {/* Step with connector */}
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                  {step.number}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-text-primary">
                    {step.href ? (
                      <a
                        href={step.href}
                        className="transition-colors hover:text-brand"
                      >
                        {step.label}
                      </a>
                    ) : (
                      step.label
                    )}
                  </p>
                  {step.description && (
                    <p className="text-xs text-text-muted">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
              {/* Connector arrow (not on last) */}
              {i < steps.length - 1 && (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="hidden text-text-muted sm:block"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Children (custom content) */}
      {children && <div className="mt-4 w-full max-w-md">{children}</div>}

      {/* Actions */}
      {(action || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {action && (
            <Button
              variant={action.variant ?? "primary"}
              size="sm"
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant={secondaryAction.variant ?? "ghost"}
              size="sm"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
