"use client";

import type { Submission } from "@/lib/supabase/db";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber, formatCurrency } from "@/lib/utils";

type BestClipsProps = {
  clips: Submission[];
};

export function BestClips({ clips }: BestClipsProps) {
  if (clips.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-sm text-text-muted">No clips to display</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {clips.map((clip, index) => (
        <div
          key={clip.id}
          className="flex items-center gap-3 rounded-xl border border-border bg-bg-elevated/50 p-3 transition-colors hover:bg-bg-elevated"
        >
          {/* Rank */}
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-sm font-bold text-brand">
            #{index + 1}
          </div>

          {/* Thumbnail placeholder */}
          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-bg-card border border-border overflow-hidden">
            <PlatformIcon platform={clip.platform} />
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <PlatformIcon platform={clip.platform} showLabel />
              <span className="text-xs text-text-muted truncate">
                {clip.campaignName}
              </span>
            </div>
            <a
              href={clip.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 block truncate text-xs text-brand hover:underline"
            >
              {clip.videoUrl}
            </a>
          </div>

          {/* Stats */}
          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold text-text-primary">
              {formatNumber(clip.views)}
              <span className="ml-1 text-xs font-normal text-text-muted">
                views
              </span>
            </p>
            <p className="text-xs text-status-green font-medium">
              {formatCurrency(clip.estimatedEarnings)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
