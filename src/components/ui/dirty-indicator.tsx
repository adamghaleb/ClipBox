"use client";

import { cn } from "@/lib/utils";

type DirtyIndicatorProps = {
  /** Whether the form has unsaved changes */
  isDirty: boolean;
  className?: string;
};

/**
 * A subtle pulsing dot rendered next to a page title when unsaved changes exist.
 */
export function DirtyIndicator({ isDirty, className }: DirtyIndicatorProps) {
  if (!isDirty) return null;

  return (
    <span
      className={cn(
        "inline-block h-2 w-2 rounded-full bg-status-amber animate-pulse",
        className,
      )}
      aria-label="Unsaved changes"
      title="Unsaved changes"
    />
  );
}
