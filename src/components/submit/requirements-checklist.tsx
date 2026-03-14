"use client";

import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────

interface RequirementsChecklistProps {
  requirements: string[];
  hashtags: string[];
  checks: Record<string, boolean>;
  onToggle: (requirement: string) => void;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function RequirementsChecklist({
  requirements,
  hashtags,
  checks,
  onToggle,
}: RequirementsChecklistProps) {
  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-amber-bg">
            <AlertTriangle className="h-4 w-4 text-status-amber" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              Submission Checklist
            </h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Please ensure you adhere to all rules before submitting to
              maximize your chance of approval.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {requirements.map((req) => (
            <label
              key={req}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-4 py-3 transition-all duration-200 cursor-pointer",
                checks[req]
                  ? "border-brand/30 bg-brand/5"
                  : "border-border hover:border-border-strong hover:bg-bg-elevated",
              )}
            >
              <input
                type="checkbox"
                checked={!!checks[req]}
                onChange={() => onToggle(req)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
              />
              <span
                className={cn(
                  "text-sm transition-colors",
                  checks[req] ? "text-text-primary" : "text-text-secondary",
                )}
              >
                {req}
              </span>
            </label>
          ))}

          {/* Required hashtags */}
          {hashtags.length > 0 && (
            <div className="mt-3 rounded-xl border border-border bg-bg-elevated p-3">
              <p className="mb-1.5 text-xs font-medium text-text-muted uppercase tracking-wider">
                Required hashtags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
