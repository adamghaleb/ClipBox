"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type DraftBannerProps = {
  /** Whether to show the banner */
  visible: boolean;
  /** Resume the saved draft */
  onResume: () => void;
  /** Discard the saved draft and start fresh */
  onDiscard: () => void;
};

/**
 * "Welcome back! We saved your progress" banner shown when a draft exists.
 */
export function DraftBanner({
  visible,
  onResume,
  onDiscard,
}: DraftBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/10">
              <RotateCcw className="h-4 w-4 text-brand" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary">
                Welcome back! We saved your progress.
              </p>
              <p className="text-xs text-text-muted">
                Pick up where you left off or start fresh.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={onResume}>
              Resume
            </Button>
            <Button variant="ghost" size="sm" onClick={onDiscard}>
              Start fresh
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
