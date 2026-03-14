"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";

type DraftSavedIndicatorProps = {
  /** Whether the indicator should be visible */
  visible: boolean;
};

/**
 * Subtle "Draft saved" indicator that fades in near the submit button area.
 */
export function DraftSavedIndicator({ visible }: DraftSavedIndicatorProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.2 }}
          className="flex items-center gap-1.5 text-xs text-text-muted"
        >
          <Check className="h-3 w-3 text-status-green" />
          Draft saved
        </motion.div>
      )}
    </AnimatePresence>
  );
}
