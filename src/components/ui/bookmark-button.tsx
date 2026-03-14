"use client";

import { motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { duration, easing } from "@/lib/motion";

export function BookmarkButton({ campaignId }: { campaignId: string }) {
  const isBookmarked = useAppStore((s) =>
    s.bookmarkedCampaignIds.has(campaignId),
  );
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);

  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        toggleBookmark(campaignId);
      }}
      whileTap={{ scale: 0.85 }}
      transition={{ duration: duration.instant, ease: easing.default }}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-[var(--duration-instant)] ease-[var(--easing-default)]",
        isBookmarked
          ? "bg-brand/15 text-brand"
          : "bg-black/40 text-white/60 hover:text-white/90 backdrop-blur-sm",
      )}
      aria-label={isBookmarked ? "Remove bookmark" : "Bookmark campaign"}
    >
      <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
    </motion.button>
  );
}
