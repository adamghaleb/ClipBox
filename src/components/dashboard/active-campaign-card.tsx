"use client";

import Link from "next/link";
import type { Campaign } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlatformIconRow } from "@/components/ui/platform-icon";
import { formatNumber, formatCurrency } from "@/lib/utils";

type ActiveCampaignCardProps = {
  campaign: Campaign;
  yourViews: number;
  estEarnings: number;
  submissionCount: number;
};

const gradientPresets = [
  "from-brand/20 via-status-blue/15 to-transparent",
  "from-brand/25 via-status-green/15 to-transparent",
  "from-status-amber/20 via-brand/10 to-transparent",
  "from-status-purple/20 via-brand/15 to-transparent",
  "from-status-blue/20 via-brand/10 to-transparent",
];

export function ActiveCampaignCard({
  campaign,
  yourViews,
  estEarnings,
  submissionCount,
}: ActiveCampaignCardProps) {
  const gradientIndex =
    Math.abs(
      campaign.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0),
    ) % gradientPresets.length;

  return (
    <Card className="group flex flex-col w-[300px] min-w-[300px] shrink-0 overflow-hidden transition-all duration-300 hover:border-brand/25 hover:shadow-md hover:scale-[1.02]">
      {/* Thumbnail gradient */}
      <div
        className={`relative h-28 bg-gradient-to-br ${gradientPresets[gradientIndex]} bg-bg-elevated`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-bg-card to-transparent" />
        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="text-sm font-semibold text-text-primary truncate">
            {campaign.name}
          </h3>
          <div className="mt-1">
            <PlatformIconRow platforms={campaign.platforms} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex flex-col gap-3 p-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
              Your views
            </p>
            <p className="text-sm font-semibold text-text-primary tabular-nums">
              {formatNumber(yourViews)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
              Est. earnings
            </p>
            <p className="text-sm font-semibold text-status-green tabular-nums">
              {formatCurrency(estEarnings)}
            </p>
          </div>
        </div>

        <p className="text-xs text-text-muted font-mono">
          {submissionCount} submission{submissionCount !== 1 ? "s" : ""}
        </p>

        <Link href={`/submit/${campaign.id}`}>
          <Button variant="primary" size="sm" className="w-full">
            Submit Video
          </Button>
        </Link>
      </div>
    </Card>
  );
}
