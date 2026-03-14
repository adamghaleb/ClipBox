"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ActiveCampaignCard } from "@/components/dashboard/active-campaign-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Megaphone } from "lucide-react";
import type { Campaign as UICampaign } from "@/types";
import type { CampaignStats } from "@/lib/mappers/campaign-mapper";

type ActiveCampaignsSectionProps = {
  campaigns: UICampaign[];
  getCampaignStats: (campaignId: string) => CampaignStats;
};

export function ActiveCampaignsSection({
  campaigns,
  getCampaignStats,
}: ActiveCampaignsSectionProps) {
  const router = useRouter();

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Active Campaigns
        </h2>
        <span className="text-xs text-text-muted">
          {campaigns.length} joined
        </span>
      </div>
      {campaigns.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
          {campaigns.map((campaign) => {
            const stats = getCampaignStats(campaign.id);
            return (
              <ActiveCampaignCard
                key={campaign.id}
                campaign={campaign}
                yourViews={stats.views}
                estEarnings={stats.earnings}
                submissionCount={stats.count}
              />
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <EmptyState
            icon={<Megaphone className="h-6 w-6" />}
            title="No active campaigns"
            subtitle="Browse campaigns to start earning money for your clips"
            action={{
              label: "Browse Campaigns",
              onClick: () => router.push("/campaigns"),
            }}
          />
        </Card>
      )}
    </div>
  );
}
