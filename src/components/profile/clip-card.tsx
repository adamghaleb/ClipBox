import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatCurrency, formatNumber } from "@/lib/utils";
import type { TopClip } from "@/types";

export interface ClipCardProps {
  clip: TopClip;
}

export function ClipCard({ clip }: ClipCardProps) {
  return (
    <Card hover className="overflow-hidden">
      {/* Thumbnail placeholder */}
      <div className="relative h-40 w-full bg-gradient-to-br from-brand/20 to-status-purple/10">
        <div className="absolute bottom-3 left-3">
          <PlatformIcon platform={clip.platform} />
        </div>
        <div className="absolute bottom-3 right-3">
          <Badge variant="gray">{formatNumber(clip.viewCount)} views</Badge>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-status-green">
            {formatCurrency(clip.estimatedEarnings)}
          </span>
          <a
            href={clip.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand hover:text-brand-light transition-colors"
          >
            Watch
          </a>
        </div>
        <p className="mt-1 text-xs text-text-muted">
          {new Date(clip.postedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>
    </Card>
  );
}
