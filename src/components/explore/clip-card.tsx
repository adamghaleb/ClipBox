"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber, formatTimeAgo } from "@/lib/utils";
import {
  GAMING_REACTIONS,
  type ExploreClip,
  type GamingReaction,
} from "@/lib/supabase/db";
import { Eye, ExternalLink } from "lucide-react";

type ClipCardProps = {
  clip: ExploreClip;
  onReact: (clipId: string, reaction: GamingReaction) => void;
};

const reactionEmojis: Record<GamingReaction, string> = {
  GG: "GG",
  Clutch: "Clutch",
  Insane: "Insane",
  Clean: "Clean",
  Cracked: "Cracked",
  Goated: "Goated",
};

export function ClipCard({ clip, onReact }: ClipCardProps) {
  const [showReactions, setShowReactions] = useState(false);

  const totalReactions = Object.values(clip.reactions).reduce(
    (sum, count) => sum + (count ?? 0),
    0,
  );

  return (
    <Card hover className="group overflow-hidden">
      {/* Thumbnail / Video Preview */}
      <div className="relative aspect-[9/16] max-h-[320px] bg-bg-elevated overflow-hidden">
        {clip.thumbnailUrl ? (
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-elevated">
            <PlatformIcon platform={clip.platform} />
          </div>
        )}

        {/* Platform badge */}
        <div className="absolute top-2 left-2 z-10">
          <Badge
            variant={
              clip.platform === "TIKTOK"
                ? "purple"
                : clip.platform === "YOUTUBE"
                  ? "red"
                  : "blue"
            }
            className="backdrop-blur-sm"
          >
            <PlatformIcon platform={clip.platform} />
            {clip.platform.charAt(0) + clip.platform.slice(1).toLowerCase()}
          </Badge>
        </div>

        {/* View count overlay */}
        <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1.5 text-white text-xs font-medium">
          <Eye className="h-3.5 w-3.5" />
          {formatNumber(clip.viewCount)}
        </div>

        {/* External link */}
        <a
          href={clip.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-2 right-2 z-10 flex items-center justify-center w-7 h-7 rounded-lg bg-black/40 text-white/70 hover:text-white hover:bg-black/60 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
          aria-label="Open video"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Content */}
      <div className="p-3 space-y-2">
        {/* Creator + Campaign */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/20 text-[10px] font-bold text-brand">
              {clip.creatorUsername.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-text-primary truncate">
              {clip.creatorUsername}
            </span>
          </div>
          <span className="text-[10px] text-text-muted shrink-0">
            {formatTimeAgo(new Date(clip.createdAt))}
          </span>
        </div>

        {/* Campaign + Game */}
        <div className="flex items-center gap-1.5">
          <Badge variant="gray" className="text-[10px]">
            {clip.gameName}
          </Badge>
          <span className="text-[10px] text-text-muted truncate">
            {clip.campaignName}
          </span>
        </div>

        {/* Reaction Bar */}
        <div className="relative">
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Show top 3 reactions */}
            {Object.entries(clip.reactions)
              .sort(([, a], [, b]) => (b ?? 0) - (a ?? 0))
              .slice(0, 3)
              .map(([reaction, count]) => (
                <button
                  key={reaction}
                  onClick={() => onReact(clip.id, reaction as GamingReaction)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1 text-[10px] font-medium text-text-secondary hover:bg-brand/10 hover:text-brand transition-all cursor-pointer"
                >
                  {reactionEmojis[reaction as GamingReaction]}
                  <span className="text-text-muted">{count}</span>
                </button>
              ))}

            {/* Add reaction button */}
            <button
              onClick={() => setShowReactions(!showReactions)}
              className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-white/5 text-text-muted hover:bg-brand/10 hover:text-brand transition-all cursor-pointer text-xs"
              aria-label="Add reaction"
            >
              +
            </button>

            {totalReactions > 0 && (
              <span className="ml-auto text-[10px] text-text-muted">
                {formatNumber(totalReactions)}
              </span>
            )}
          </div>

          {/* Reaction picker dropdown */}
          {showReactions && (
            <div className="absolute bottom-full left-0 mb-1 z-20 flex flex-wrap gap-1 rounded-xl border border-border bg-bg-card p-2 shadow-lg">
              {GAMING_REACTIONS.map((reaction) => (
                <button
                  key={reaction}
                  onClick={() => {
                    onReact(clip.id, reaction);
                    setShowReactions(false);
                  }}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-text-secondary hover:bg-brand/10 hover:text-brand transition-all cursor-pointer"
                >
                  {reactionEmojis[reaction]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
