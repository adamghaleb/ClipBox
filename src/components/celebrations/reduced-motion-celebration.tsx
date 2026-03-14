"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, X } from "lucide-react";
import type { MilestoneConfig } from "@/hooks/use-celebrations";

type Props = {
  celebration: MilestoneConfig;
  onClose: () => void;
  onCta: () => void;
};

/**
 * Reduced-motion celebration -- text-only, no animations.
 * Respects prefers-reduced-motion media query.
 * Shows as a simple banner notification.
 */
export function ReducedMotionCelebration({
  celebration,
  onClose,
  onCta,
}: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
      <div
        className="rounded-xl border border-brand/20 bg-bg-card p-5 shadow-lg"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="text-sm font-semibold text-text-primary">
              {celebration.title}
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              {celebration.reducedMotionText}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                onClick={onCta}
                className="gap-1.5"
              >
                {celebration.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                Dismiss
              </Button>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
