"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, X } from "lucide-react";
import type { MilestoneConfig } from "@/hooks/use-celebrations";

type Props = {
  celebration: MilestoneConfig;
  onClose: () => void;
  onCta: () => void;
};

/**
 * Sparkle notification -- a non-modal toast-like notification
 * that slides in from the top-right. Used for: 10 submissions milestone.
 * Less intrusive than modal celebrations.
 */
export function SparkleNotification({ celebration, onClose, onCta }: Props) {
  // Auto-dismiss after 8 seconds
  useEffect(() => {
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-4 right-4 z-50">
      <motion.div
        initial={{ opacity: 0, x: 80, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 80, scale: 0.95 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-80 rounded-2xl border border-brand/20 bg-bg-card p-5 shadow-lg shadow-brand/5"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          {/* Sparkle icon with animation */}
          <motion.div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10"
            animate={{
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Sparkles className="h-5 w-5 text-brand" />
          </motion.div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-text-primary">
                {celebration.title}
              </p>
              <button
                onClick={onClose}
                className="rounded-lg p-1 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-0.5 text-xs text-text-secondary">
              {celebration.subtitle}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCta}
              className="mt-2 -ml-3 text-brand"
            >
              {celebration.ctaLabel}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
