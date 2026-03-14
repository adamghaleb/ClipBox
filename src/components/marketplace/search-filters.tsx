"use client";

import { useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MARKETPLACE_GAMES,
  MARKETPLACE_PLATFORMS,
  VIEW_THRESHOLDS,
} from "@/lib/marketplace-data";
import type { LicenseTier } from "@/types";
import type { MarketplaceFilters } from "@/lib/marketplace-store";
import { Search, SlidersHorizontal, X } from "lucide-react";

const TIER_OPTIONS: { label: string; value: LicenseTier }[] = [
  { label: "Standard ($50)", value: "standard" },
  { label: "Premium ($150)", value: "premium" },
  { label: "Exclusive ($500)", value: "exclusive" },
];

export function SearchFilters({
  onFiltersChange,
}: {
  onFiltersChange: (filters: MarketplaceFilters) => void;
}) {
  const [search, setSearch] = useState("");
  const [game, setGame] = useState("");
  const [platform, setPlatform] = useState("");
  const [minViews, setMinViews] = useState(0);
  const [tier, setTier] = useState<LicenseTier | "">("");
  const [showFilters, setShowFilters] = useState(false);

  const applyFilters = useCallback(
    (overrides?: Partial<MarketplaceFilters>) => {
      const filters: MarketplaceFilters = {
        search: overrides?.search ?? search,
        game: (overrides?.game ?? game) || undefined,
        platform: (overrides?.platform ?? platform) || undefined,
        minViews: (overrides?.minViews ?? minViews) || undefined,
        tier: ((overrides?.tier ?? tier) || undefined) as
          | LicenseTier
          | undefined,
      };
      onFiltersChange(filters);
    },
    [search, game, platform, minViews, tier, onFiltersChange],
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    applyFilters({ search: value });
  };

  const handleGameChange = (value: string) => {
    setGame(value);
    applyFilters({ game: value || undefined });
  };

  const handlePlatformChange = (value: string) => {
    setPlatform(value);
    applyFilters({ platform: value || undefined });
  };

  const handleMinViewsChange = (value: number) => {
    setMinViews(value);
    applyFilters({ minViews: value || undefined });
  };

  const handleTierChange = (value: LicenseTier | "") => {
    setTier(value);
    applyFilters({ tier: (value || undefined) as LicenseTier | undefined });
  };

  const clearFilters = () => {
    setSearch("");
    setGame("");
    setPlatform("");
    setMinViews(0);
    setTier("");
    onFiltersChange({});
  };

  const activeFilterCount = [game, platform, minViews > 0, tier].filter(
    Boolean,
  ).length;

  return (
    <div className="space-y-4">
      {/* Search Bar Row */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search clips by title, game, or creator..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="h-10 w-full rounded-xl border border-border bg-bg-elevated pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
          />
        </div>

        <Button
          variant={showFilters ? "primary" : "outline"}
          size="md"
          onClick={() => setShowFilters(!showFilters)}
          className="relative shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="rounded-2xl border border-border bg-bg-card p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Game Filter */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Game
              </label>
              <select
                value={game}
                onChange={(e) => handleGameChange(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-bg-elevated px-3 text-sm text-text-primary outline-none transition-colors focus:border-brand/50"
              >
                <option value="">All Games</option>
                {MARKETPLACE_GAMES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Platform Filter */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => handlePlatformChange(e.target.value)}
                className="h-9 w-full rounded-lg border border-border bg-bg-elevated px-3 text-sm text-text-primary outline-none transition-colors focus:border-brand/50"
              >
                <option value="">All Platforms</option>
                {MARKETPLACE_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Views Filter */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Minimum Views
              </label>
              <select
                value={minViews}
                onChange={(e) => handleMinViewsChange(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-border bg-bg-elevated px-3 text-sm text-text-primary outline-none transition-colors focus:border-brand/50"
              >
                {VIEW_THRESHOLDS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tier Filter */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Price Tier
              </label>
              <select
                value={tier}
                onChange={(e) =>
                  handleTierChange(e.target.value as LicenseTier | "")
                }
                className="h-9 w-full rounded-lg border border-border bg-bg-elevated px-3 text-sm text-text-primary outline-none transition-colors focus:border-brand/50"
              >
                <option value="">All Tiers</option>
                {TIER_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters + Clear */}
          {activeFilterCount > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <span className="text-xs text-text-muted">Active:</span>
              {game && (
                <Badge variant="blue">
                  {game}
                  <button
                    onClick={() => handleGameChange("")}
                    className="ml-1 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {platform && (
                <Badge variant="blue">
                  {platform}
                  <button
                    onClick={() => handlePlatformChange("")}
                    className="ml-1 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {minViews > 0 && (
                <Badge variant="blue">
                  {VIEW_THRESHOLDS.find((t) => t.value === minViews)?.label}
                  <button
                    onClick={() => handleMinViewsChange(0)}
                    className="ml-1 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {tier && (
                <Badge variant="blue">
                  {TIER_OPTIONS.find((t) => t.value === tier)?.label}
                  <button
                    onClick={() => handleTierChange("")}
                    className="ml-1 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              <button
                onClick={clearFilters}
                className={cn(
                  "ml-auto text-xs font-medium text-text-muted transition-colors hover:text-text-primary",
                )}
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
