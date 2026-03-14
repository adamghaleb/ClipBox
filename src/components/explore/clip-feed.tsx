"use client";

import { useEffect, useRef, useCallback } from "react";
import { useDB } from "@/lib/supabase/db";
import { ClipCard } from "@/components/explore/clip-card";
import type { GamingReaction } from "@/lib/supabase/db";

export function ClipFeed() {
  const {
    exploreClips,
    exploreLoading,
    exploreHasMore,
    fetchExploreClips,
    addReaction,
  } = useDB();

  const sentinelRef = useRef<HTMLDivElement>(null);

  // Initial load
  useEffect(() => {
    if (exploreClips.length === 0) {
      fetchExploreClips(true);
    }
  }, [exploreClips.length, fetchExploreClips]);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && exploreHasMore && !exploreLoading) {
          fetchExploreClips();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [exploreHasMore, exploreLoading, fetchExploreClips]);

  const handleReact = useCallback(
    (clipId: string, reaction: GamingReaction) => {
      addReaction(clipId, reaction);
    },
    [addReaction],
  );

  return (
    <div className="space-y-6">
      {/* Clip Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {exploreClips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} onReact={handleReact} />
        ))}
      </div>

      {/* Loading indicator */}
      {exploreLoading && (
        <div className="flex items-center justify-center py-8">
          <div className="flex items-center gap-3 text-text-muted text-sm">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            Loading clips...
          </div>
        </div>
      )}

      {/* End of feed */}
      {!exploreHasMore && exploreClips.length > 0 && (
        <div className="text-center py-8 text-text-muted text-sm">
          You have reached the end of the feed.
        </div>
      )}

      {/* Empty state */}
      {!exploreLoading && exploreClips.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 mb-4">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-brand"
            >
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-1">
            No clips found
          </h3>
          <p className="text-sm text-text-muted max-w-sm">
            Try adjusting your search or filters to discover more content.
          </p>
        </div>
      )}

      {/* Intersection observer sentinel */}
      <div ref={sentinelRef} className="h-1" />
    </div>
  );
}
