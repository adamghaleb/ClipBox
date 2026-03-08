import Link from "next/link";
import type { Campaign } from "@/types";
import { formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PlatformIconRow } from "@/components/ui/platform-icon";

const gradients = [
  "from-brand/30 to-status-purple/20",
  "from-status-purple/30 to-brand/20",
  "from-status-green/20 to-brand/20",
  "from-status-amber/20 to-status-red/10",
  "from-brand/20 to-status-blue/20",
];

export function LandingCampaignCard({
  campaign,
  index,
}: {
  campaign: Campaign;
  index: number;
}) {
  const budgetUsed = Math.round(
    (campaign.totalPaidOut / campaign.creatorBudget) * 100,
  );
  const gradient = gradients[index % gradients.length];

  return (
    <Link href="#" className="block flex-shrink-0 w-[280px] group">
      <div className="rounded-2xl border border-border bg-bg-card card-glow transition-all duration-200 hover:bg-bg-card-hover overflow-hidden">
        {/* Thumbnail placeholder */}
        <div
          className={`h-36 w-full bg-gradient-to-br ${gradient} relative overflow-hidden`}
        >
          <div className="absolute inset-0 bg-bg-base/20" />
          <div className="absolute bottom-3 left-3">
            <Badge
              variant={campaign.status === "ENDING_SOON" ? "amber" : "green"}
            >
              {campaign.status === "ENDING_SOON" ? "Ending Soon" : "Active"}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div>
            <p className="text-xs text-text-muted mb-1">{campaign.ownerName}</p>
            <h3 className="font-semibold text-text-primary text-sm leading-snug line-clamp-1 group-hover:text-brand transition-colors">
              {campaign.name}
            </h3>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-brand">
              ${campaign.cpmRate.toFixed(2)}/1M views
            </span>
            <PlatformIconRow platforms={campaign.platforms} />
          </div>

          {/* Budget progress */}
          <div className="space-y-1.5">
            <Progress value={budgetUsed} />
            <div className="flex items-center justify-between text-xs text-text-muted">
              <span>
                ${formatNumber(campaign.totalPaidOut)} / $
                {formatNumber(campaign.creatorBudget)}
              </span>
              <span>{budgetUsed}% used</span>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-3 text-xs text-text-secondary pt-1">
            <span>{formatNumber(campaign.totalViews)} views</span>
            <span className="text-border-strong">|</span>
            <span>{formatNumber(campaign.totalCreators)} creators</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export function SummaryCard({
  totalEarnings,
  totalCampaigns,
}: {
  totalEarnings: string;
  totalCampaigns: number;
}) {
  return (
    <Link href="#" className="block flex-shrink-0 w-[280px] group">
      <div className="rounded-2xl border border-border bg-bg-elevated h-full flex flex-col items-center justify-center p-6 text-center card-glow transition-all duration-200 hover:bg-bg-card-hover min-h-[340px]">
        <div className="text-3xl font-bold text-text-primary mb-2">
          {totalEarnings}
        </div>
        <p className="text-sm text-text-secondary mb-4">
          earned from {totalCampaigns} campaigns
        </p>
        <span className="text-sm font-medium text-brand group-hover:underline">
          Browse all campaigns &rarr;
        </span>
      </div>
    </Link>
  );
}
