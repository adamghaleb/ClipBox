import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import type { SocialPlatform } from "@/types";

export interface ConnectedPlatformsProps {
  verifiedPlatforms: SocialPlatform[];
}

export function ConnectedPlatforms({
  verifiedPlatforms,
}: ConnectedPlatformsProps) {
  return (
    <Card className="p-5">
      <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-text-muted">
        Verified Platforms
      </h2>
      <div className="flex items-center gap-4">
        {verifiedPlatforms.map((platform) => (
          <div
            key={platform}
            className="flex items-center gap-2 rounded-xl border border-border bg-bg-elevated px-4 py-2.5"
          >
            <PlatformIcon platform={platform} showLabel />
            <Badge variant="green">Verified</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}
