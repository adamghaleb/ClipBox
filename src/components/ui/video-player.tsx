"use client";

import { useState } from "react";
import { Play, ExternalLink } from "lucide-react";
import { getEmbedUrl } from "@/lib/video-embed";
import { VideoModal } from "@/components/ui/video-modal";
import { cn } from "@/lib/utils";

type VideoPlayerProps = {
  videoUrl: string;
  thumbnail?: string;
  className?: string;
};

export function VideoPlayer({
  videoUrl,
  thumbnail,
  className,
}: VideoPlayerProps) {
  const [showModal, setShowModal] = useState(false);
  const embed = getEmbedUrl(videoUrl);

  // If we can embed, show thumbnail with play overlay
  // If we can't embed, show "Open in new tab" fallback
  const canEmbed = embed !== null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canEmbed) {
            setShowModal(true);
          } else {
            window.open(videoUrl, "_blank", "noopener,noreferrer");
          }
        }}
        className={cn(
          "group relative flex items-center justify-center overflow-hidden rounded-lg bg-bg-elevated border border-border transition-all duration-200 hover:border-brand/30",
          className,
        )}
        aria-label={canEmbed ? "Play video" : "Open video in new tab"}
      >
        {/* Thumbnail */}
        {thumbnail ? (
          <img
            src={thumbnail}
            alt="Video thumbnail"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-bg-elevated to-bg-card">
            <div className="h-8 w-8 rounded-full bg-brand/10 flex items-center justify-center">
              <Play className="h-4 w-4 text-brand" />
            </div>
          </div>
        )}

        {/* Hover overlay with play icon or external link */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/40">
          <div className="scale-90 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100">
            {canEmbed ? (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand shadow-lg">
                <Play className="h-5 w-5 text-white fill-white" />
              </div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-lg bg-bg-card px-3 py-1.5 shadow-lg">
                <ExternalLink className="h-3.5 w-3.5 text-text-primary" />
                <span className="text-xs font-medium text-text-primary">
                  Open
                </span>
              </div>
            )}
          </div>
        </div>
      </button>

      {/* Video modal */}
      {canEmbed && (
        <VideoModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          embedUrl={embed.embedUrl}
        />
      )}
    </>
  );
}
