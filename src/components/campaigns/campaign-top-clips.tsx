import type { TopClip } from "@/types";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { Trophy, Play, Eye, ExternalLink } from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingVariant,
} from "./campaign-section-heading";

// ─── Top Clip Card (page variant — larger) ─────────────────────────────────────

function TopClipCardPage({ clip }: { clip: TopClip }) {
  return (
    <a
      href={clip.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group/clip flex items-center gap-4 rounded-xl border border-border bg-bg-card p-4 transition-colors hover:bg-bg-card-hover"
    >
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-bg-elevated">
        <Play className="h-6 w-6 text-text-muted" />
        <div className="absolute -right-1.5 -top-1.5">
          <PlatformIcon platform={clip.platform} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary">
          @{clip.creatorUsername}
        </p>
        <div className="mt-1 flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-xs text-text-secondary">
            <Eye className="h-3.5 w-3.5" />
            {formatNumber(clip.viewCount)} views
          </span>
          <span className="text-sm font-semibold text-status-green">
            {formatCurrency(clip.estimatedEarnings)}
          </span>
        </div>
      </div>

      <ExternalLink className="h-4 w-4 shrink-0 text-text-muted opacity-0 transition-opacity group-hover/clip:opacity-100" />
    </a>
  );
}

// ─── Top Clip Card (drawer variant — compact) ──────────────────────────────────

function TopClipCardDrawer({ clip }: { clip: TopClip }) {
  return (
    <a
      href={clip.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group/clip flex items-center gap-3 rounded-xl border border-border bg-bg-elevated p-3 transition-colors hover:bg-bg-card-hover"
    >
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-bg-card">
        <Play className="h-5 w-5 text-text-muted" />
        <div className="absolute -right-1 -top-1">
          <PlatformIcon platform={clip.platform} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">
          @{clip.creatorUsername}
        </p>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="flex items-center gap-1 text-xs text-text-secondary">
            <Eye className="h-3 w-3" />
            {formatNumber(clip.viewCount)}
          </span>
          <span className="text-xs font-medium text-status-green">
            {formatCurrency(clip.estimatedEarnings)}
          </span>
        </div>
      </div>

      <ExternalLink className="h-4 w-4 shrink-0 text-text-muted opacity-0 transition-opacity group-hover/clip:opacity-100" />
    </a>
  );
}

// ─── Top Clips Section ──────────────────────────────────────────────────────────

interface CampaignTopClipsProps {
  topClips: TopClip[];
  variant?: SectionHeadingVariant;
}

export function CampaignTopClips({
  topClips,
  variant = "page",
}: CampaignTopClipsProps) {
  if (topClips.length === 0) return null;

  const ClipCard = variant === "page" ? TopClipCardPage : TopClipCardDrawer;

  const content = (
    <>
      <SectionHeading icon={Trophy} variant={variant}>
        Top Performing Clips
      </SectionHeading>
      <div
        className={
          variant === "page" ? "flex flex-col gap-3" : "flex flex-col gap-2"
        }
      >
        {topClips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} />
        ))}
      </div>
    </>
  );

  if (variant === "drawer") {
    return <div>{content}</div>;
  }

  return (
    <section className="rounded-2xl border border-border bg-bg-card p-6">
      {content}
    </section>
  );
}
