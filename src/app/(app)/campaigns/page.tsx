"use client";

import { useState, useMemo, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDB } from "@/lib/supabase/db";
import { cn } from "@/lib/utils";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { CampaignDetailDrawer } from "@/components/campaigns/campaign-detail-drawer";
import { Badge } from "@/components/ui/badge";
import type { Campaign, SocialPlatform } from "@/lib/supabase/db";
import type { Campaign as CampaignView } from "@/types";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  X as XIcon,
} from "lucide-react";
import { usePagination } from "@/hooks/use-pagination";
import { PaginationControls } from "@/components/ui/pagination-controls";

// ─── Filter Pill ───────────────────────────────────────────────────────────────

function FilterPill({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 min-h-11",
        selected
          ? "bg-brand/10 border border-brand text-brand"
          : "bg-bg-elevated border border-transparent text-text-secondary hover:text-text-primary hover:bg-bg-card-hover",
      )}
    >
      {label}
    </button>
  );
}

// ─── Sort Dropdown ─────────────────────────────────────────────────────────────

type SortOption = "newest" | "cpm_high" | "cpm_low" | "views" | "creators";

const sortLabels: Record<SortOption, string> = {
  newest: "Newest",
  cpm_high: "Highest CPM",
  cpm_low: "Lowest CPM",
  views: "Most Views",
  creators: "Most Creators",
};

function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (v: SortOption) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-xl border border-border bg-bg-elevated px-3.5 py-2 text-xs font-medium text-text-secondary transition-colors hover:bg-bg-card-hover hover:text-text-primary min-h-11"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        {sortLabels[value]}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-xl border border-border bg-bg-surface p-1 shadow-xl">
            {(Object.keys(sortLabels) as SortOption[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium transition-colors min-h-11",
                  value === key
                    ? "bg-brand/10 text-brand"
                    : "text-text-secondary hover:bg-bg-elevated hover:text-text-primary",
                )}
              >
                {sortLabels[key]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: "TIKTOK", label: "TikTok" },
  { value: "YOUTUBE", label: "YouTube" },
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "FACEBOOK", label: "Facebook" },
];

const CAMPAIGN_TYPES = [
  { value: "GAMEPLAY", label: "Gameplay" },
  { value: "EXISTING_CONTENT", label: "Existing Content" },
  { value: "SCRIPTED_VOICEOVER", label: "Voiceover" },
  { value: "LIGHT_INTEGRATION", label: "Brand Integration" },
];

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "ENDING_SOON", label: "Ending Soon" },
  { value: "ENDED", label: "Ended" },
];

const GAME_CATEGORIES = [
  { value: "minecraft", label: "Minecraft" },
  { value: "roblox", label: "Roblox" },
  { value: "fps_competitive", label: "FPS" },
  { value: "social_party_games", label: "Party Games" },
  { value: "youtube_content", label: "YouTube Content" },
  { value: "pc_singleplayer", label: "PC Singleplayer" },
];

// ─── Page Component ────────────────────────────────────────────────────────────

export default function CampaignsPage() {
  // Store data
  const campaigns = useDB((s) => s.campaigns);
  const currentUser = useDB((s) => s.currentUser);

  // Filter state
  const [search, setSearch] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>(
    [],
  );
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Progressive disclosure state
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(
    null,
  );

  // Pre-populate filters from creator's onboarding preferences
  useEffect(() => {
    if (!currentUser) return;

    // Map verified platforms to filter platforms
    if (
      currentUser.verifiedPlatforms &&
      currentUser.verifiedPlatforms.length > 0
    ) {
      setSelectedPlatforms(currentUser.verifiedPlatforms);
    }
  }, [currentUser]);

  // Toggle helpers
  function togglePlatform(p: SocialPlatform) {
    setSelectedPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  function toggleType(t: string) {
    setSelectedTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );
  }

  function toggleCategory(c: string) {
    setSelectedCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  }

  function toggleStatus(s: string) {
    setSelectedStatuses((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  }

  // Filtered + sorted campaigns
  const filteredCampaigns = useMemo(() => {
    let result = [...campaigns];

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.ownerName.toLowerCase().includes(q),
      );
    }

    // Platform filter
    if (selectedPlatforms.length > 0) {
      result = result.filter((c) =>
        selectedPlatforms.some((p) => c.platforms.includes(p)),
      );
    }

    // Type filter
    if (selectedTypes.length > 0) {
      result = result.filter((c) => selectedTypes.includes(c.type));
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter((c) =>
        c.gameCategory.some((cat) => selectedCategories.includes(cat)),
      );
    }

    // Status filter
    if (selectedStatuses.length > 0) {
      result = result.filter((c) => selectedStatuses.includes(c.status));
    }

    // Sort
    switch (sortBy) {
      case "newest":
        result.sort(
          (a, b) =>
            new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
        );
        break;
      case "cpm_high":
        result.sort((a, b) => b.cpmRate - a.cpmRate);
        break;
      case "cpm_low":
        result.sort((a, b) => a.cpmRate - b.cpmRate);
        break;
      case "views":
        result.sort((a, b) => b.totalViews - a.totalViews);
        break;
      case "creators":
        result.sort((a, b) => b.totalCreators - a.totalCreators);
        break;
    }

    return result;
  }, [
    campaigns,
    search,
    selectedPlatforms,
    selectedTypes,
    selectedCategories,
    selectedStatuses,
    sortBy,
  ]);

  const pagination = usePagination(filteredCampaigns, 12);

  // Count of active advanced filters
  const advancedFilterCount =
    selectedTypes.length + selectedCategories.length + selectedStatuses.length;

  const hasAnyFilters = selectedPlatforms.length > 0 || advancedFilterCount > 0;

  function clearFilters() {
    setSelectedPlatforms([]);
    setSelectedTypes([]);
    setSelectedCategories([]);
    setSelectedStatuses([]);
    setSearch("");
  }

  function openDrawer(campaign: Campaign) {
    setSelectedCampaign(campaign);
    setDrawerOpen(true);
  }

  // Advanced filters content (shared between desktop and mobile)
  const advancedFiltersContent = (
    <div className="space-y-3">
      {/* Type pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-text-muted">Type</span>
        {CAMPAIGN_TYPES.map((t) => (
          <FilterPill
            key={t.value}
            label={t.label}
            selected={selectedTypes.includes(t.value)}
            onClick={() => toggleType(t.value)}
          />
        ))}
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-text-muted">Game</span>
        {GAME_CATEGORIES.map((c) => (
          <FilterPill
            key={c.value}
            label={c.label}
            selected={selectedCategories.includes(c.value)}
            onClick={() => toggleCategory(c.value)}
          />
        ))}
      </div>

      {/* Status pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium text-text-muted">Status</span>
        {STATUS_OPTIONS.map((s) => (
          <FilterPill
            key={s.value}
            label={s.label}
            selected={selectedStatuses.includes(s.value)}
            onClick={() => toggleStatus(s.value)}
          />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary">
            Browse Campaigns
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Find campaigns that match your content style and start earning.
          </p>
        </div>

        {/* ── Primary Filters (always visible) ─────────────────── */}
        <div className="mb-4 space-y-4">
          {/* Search bar + Sort */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-lg">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by campaign name or brand..."
                className="h-10 w-full rounded-xl border border-border bg-bg-elevated pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
              />
            </div>
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          {/* Platform pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-medium text-text-muted">
              Platform
            </span>
            {PLATFORMS.map((p) => (
              <FilterPill
                key={p.value}
                label={p.label}
                selected={selectedPlatforms.includes(p.value)}
                onClick={() => togglePlatform(p.value)}
              />
            ))}
          </div>
        </div>

        {/* ── More Filters Toggle + Clear All ──────────────────── */}
        <div className="mb-4 flex items-center gap-3">
          {/* Desktop: More Filters toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={cn(
              "hidden sm:inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-200",
              showAdvanced
                ? "border-brand bg-brand/10 text-brand"
                : "border-border bg-bg-elevated text-text-secondary hover:bg-bg-card-hover hover:text-text-primary",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            More Filters
            {advancedFilterCount > 0 && (
              <Badge variant="blue" className="ml-1 text-[10px] px-1.5 py-0">
                {advancedFilterCount}
              </Badge>
            )}
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                showAdvanced && "rotate-180",
              )}
            />
          </button>

          {/* Mobile: More Filters bottom sheet trigger */}
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className={cn(
              "sm:hidden inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all duration-200",
              advancedFilterCount > 0
                ? "border-brand bg-brand/10 text-brand"
                : "border-border bg-bg-elevated text-text-secondary",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            More Filters
            {advancedFilterCount > 0 && (
              <Badge variant="blue" className="ml-1 text-[10px] px-1.5 py-0">
                {advancedFilterCount}
              </Badge>
            )}
          </button>

          {/* Clear all — only shown when filters are active */}
          {hasAnyFilters && (
            <button
              onClick={clearFilters}
              className="text-xs font-medium text-brand transition-colors hover:text-brand-light"
            >
              Clear all
            </button>
          )}
        </div>

        {/* ── Desktop: Advanced Filters (expandable) ───────────── */}
        <AnimatePresence initial={false}>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
              className="hidden sm:block overflow-hidden mb-6"
            >
              <div className="rounded-xl border border-border bg-bg-card p-4">
                {advancedFiltersContent}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results count */}
        <div className="mb-4">
          <p className="text-xs text-text-muted">
            {filteredCampaigns.length} campaign
            {filteredCampaigns.length !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* Campaign grid */}
        {pagination.items.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pagination.items.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign as unknown as CampaignView}
                onClick={() => openDrawer(campaign)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-bg-card py-16">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-bg-elevated">
              <Search className="h-5 w-5 text-text-muted" />
            </div>
            <p className="text-sm font-medium text-text-primary">
              No campaigns found
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Try adjusting your filters or search query.
            </p>
            {hasAnyFilters && (
              <button
                onClick={clearFilters}
                className="mt-3 text-sm font-medium text-brand transition-colors hover:text-brand-light"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between">
            <p className="text-xs text-text-muted">
              Showing {(pagination.currentPage - 1) * 12 + 1}--
              {Math.min(pagination.currentPage * 12, pagination.total)} of{" "}
              {pagination.total} campaigns
            </p>
            <PaginationControls
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={pagination.goToPage}
            />
          </div>
        )}
      </div>

      {/* ── Mobile: Bottom Sheet for Advanced Filters ───────────── */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 sm:hidden"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-border bg-bg-surface p-5 pb-8 sm:hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-text-primary">
                  More Filters
                </h3>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-1.5 text-text-muted hover:bg-bg-elevated"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>
              {advancedFiltersContent}
              <div className="mt-5 flex gap-3">
                {hasAnyFilters && (
                  <button
                    onClick={() => {
                      clearFilters();
                      setMobileFiltersOpen(false);
                    }}
                    className="flex-1 rounded-xl border border-border py-2.5 text-xs font-medium text-text-secondary"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 rounded-xl bg-brand py-2.5 text-xs font-semibold text-white"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Campaign Detail Drawer */}
      <CampaignDetailDrawer
        campaign={selectedCampaign as unknown as CampaignView | null}
        topClips={[]}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </>
  );
}
