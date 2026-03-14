import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber } from "@/lib/utils";
import type { SocialPlatform } from "@/types";
import { ExternalLink, Eye, Film } from "lucide-react";

export type PortfolioClip = {
  id: string;
  videoUrl: string;
  platform: SocialPlatform;
  views: number;
  submittedAt: string;
  campaignName: string;
};

export function ClipsPortfolio({ clips }: { clips: PortfolioClip[] }) {
  if (clips.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <Film
          className="mx-auto mb-3 h-10 w-10 text-text-muted"
          strokeWidth={1.5}
        />
        <p className="text-sm text-text-muted">No approved clips yet.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-text-primary">
        Approved Clips
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {clips.map((clip) => (
          <ClipPortfolioCard key={clip.id} clip={clip} />
        ))}
      </div>
    </div>
  );
}

function ClipPortfolioCard({ clip }: { clip: PortfolioClip }) {
  const date = new Date(clip.submittedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Card hover className="overflow-hidden">
      {/* Thumbnail placeholder with platform branding */}
      <div className="relative h-36 w-full bg-gradient-to-br from-brand/20 to-status-purple/10">
        <div className="absolute bottom-3 left-3">
          <PlatformIcon platform={clip.platform} />
        </div>
        <div className="absolute bottom-3 right-3">
          <Badge variant="gray">
            <Eye className="h-3 w-3" strokeWidth={2} />
            {formatNumber(clip.views)}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <p
          className="truncate text-sm font-medium text-text-primary"
          title={clip.campaignName}
        >
          {clip.campaignName}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-text-muted">{date}</span>
          <a
            href={clip.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand transition-colors hover:text-brand/80"
          >
            Watch
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </Card>
  );
}
