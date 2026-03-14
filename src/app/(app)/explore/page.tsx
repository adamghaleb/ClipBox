"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useDB, type ExploreSortMode } from "@/lib/supabase/db";
import { ClipFeed } from "@/components/explore/clip-feed";
import { Search, TrendingUp, Clock, Eye, Layers } from "lucide-react";

const SORT_TABS: {
  mode: ExploreSortMode;
  label: string;
  icon: typeof Layers;
}[] = [
  { mode: "all", label: "All", icon: Layers },
  { mode: "trending", label: "Trending", icon: TrendingUp },
  { mode: "newest", label: "Newest", icon: Clock },
  { mode: "most_viewed", label: "Most Viewed", icon: Eye },
];

export default function ExplorePage() {
  const { exploreSortMode, setExploreSortMode, setExploreSearchQuery } =
    useDB();
  const [searchInput, setSearchInput] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  // Debounced search
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setExploreSearchQuery(value);
      }, 300);
    },
    [setExploreSearchQuery],
  );

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Explore</h1>
        <p className="mt-1 text-sm text-text-muted">
          Discover the best gaming clips from active campaigns
        </p>
      </div>

      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by game or campaign..."
            className="h-10 w-full rounded-xl border border-border bg-bg-elevated pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
          />
        </div>

        {/* Sort Tabs */}
        <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 w-fit">
          {SORT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = exploreSortMode === tab.mode;
            return (
              <button
                key={tab.mode}
                onClick={() => setExploreSortMode(tab.mode)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-brand text-white shadow-lg shadow-brand/20"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clip Feed */}
      <ClipFeed />
    </div>
  );
}
