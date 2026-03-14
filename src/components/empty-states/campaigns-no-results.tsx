"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Search, Sparkles } from "lucide-react";

type CampaignsNoResultsProps = {
  hasFilters: boolean;
  onClearFilters: () => void;
  /** Names of 1-3 popular campaigns to suggest */
  popularCampaigns?: { id: string; name: string; cpm: string }[];
  onCampaignClick?: (id: string) => void;
};

/**
 * Campaign search/filter empty state.
 * Suggests clearing filters and shows popular campaigns.
 */
export function CampaignsNoResults({
  hasFilters,
  onClearFilters,
  popularCampaigns,
  onCampaignClick,
}: CampaignsNoResultsProps) {
  return (
    <EmptyState
      icon={<Search className="h-6 w-6" />}
      title="No campaigns found"
      subtitle={
        hasFilters
          ? "Try adjusting your filters or search query to find more campaigns."
          : "There are no campaigns available right now. Check back soon!"
      }
      action={
        hasFilters
          ? {
              label: "Clear All Filters",
              onClick: onClearFilters,
            }
          : undefined
      }
    >
      {/* Popular campaign suggestions */}
      {popularCampaigns && popularCampaigns.length > 0 && (
        <div className="mt-2 w-full">
          <p className="mb-2 text-xs font-medium text-text-muted uppercase tracking-wider">
            Popular right now
          </p>
          <div className="flex flex-col gap-2">
            {popularCampaigns.map((campaign) => (
              <button
                key={campaign.id}
                onClick={() => onCampaignClick?.(campaign.id)}
                className="flex items-center gap-3 rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-left transition-colors hover:bg-bg-card-hover"
              >
                <Sparkles className="h-4 w-4 shrink-0 text-brand" />
                <span className="flex-1 text-sm font-medium text-text-primary truncate">
                  {campaign.name}
                </span>
                <span className="text-xs font-medium text-status-green">
                  {campaign.cpm} CPM
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </EmptyState>
  );
}
