"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TipConfig, TipId } from "@/hooks/use-onboarding-tips";

type ContextualTooltipProps = {
  tip: TipConfig | null;
  onDismiss: (tipId: TipId) => void;
  onDismissAll: () => void;
  /** Position relative to the anchor element */
  position?: "top" | "bottom" | "left" | "right";
  className?: string;
};

/**
 * A non-blocking, dismissable tooltip that shows one-time tips
 * at specific UI elements. Appears with a subtle entrance animation
 * and auto-dismisses after 15 seconds.
 */
export function ContextualTooltip({
  tip,
  onDismiss,
  onDismissAll,
  position = "bottom",
  className,
}: ContextualTooltipProps) {
  const [visible, setVisible] = useState(false);

  // Delay entrance to not overwhelm the user on page load
  useEffect(() => {
    if (!tip) {
      setVisible(false);
      return;
    }
    const showTimer = setTimeout(() => setVisible(true), 800);
    return () => clearTimeout(showTimer);
  }, [tip]);

  // Auto-dismiss after 15 seconds
  useEffect(() => {
    if (!visible || !tip) return;
    const timer = setTimeout(() => {
      onDismiss(tip.id);
      setVisible(false);
    }, 15000);
    return () => clearTimeout(timer);
  }, [visible, tip, onDismiss]);

  const positionClasses = {
    top: "bottom-full mb-2",
    bottom: "top-full mt-2",
    left: "right-full mr-2",
    right: "left-full ml-2",
  };

  return (
    <AnimatePresence>
      {visible && tip && (
        <motion.div
          initial={{ opacity: 0, y: position === "top" ? 8 : -8, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: position === "top" ? 8 : -8, scale: 0.95 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            "absolute z-40 w-72 rounded-xl border border-brand/20 bg-bg-card p-4 shadow-lg shadow-brand/5",
            positionClasses[position],
            className,
          )}
          role="status"
          aria-live="polite"
        >
          {/* Header */}
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand/10">
              <Lightbulb className="h-3.5 w-3.5 text-brand" />
            </div>
            <span className="text-xs font-semibold text-brand">
              {tip.title}
            </span>
            <button
              onClick={() => {
                onDismiss(tip.id);
                setVisible(false);
              }}
              className="ml-auto rounded-lg p-1 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
              aria-label="Dismiss tip"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Message */}
          <p className="text-sm leading-relaxed text-text-secondary">
            {tip.message}
          </p>

          {/* Actions */}
          <div className="mt-3 flex items-center justify-between">
            <button
              onClick={() => {
                onDismissAll();
                setVisible(false);
              }}
              className="text-xs text-text-muted transition-colors hover:text-text-secondary"
            >
              Dismiss all tips
            </button>
            <button
              onClick={() => {
                onDismiss(tip.id);
                setVisible(false);
              }}
              className="text-xs font-medium text-brand transition-colors hover:text-brand-hover"
            >
              Got it
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
