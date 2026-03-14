"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Trophy, ArrowRight } from "lucide-react";
import type { MilestoneConfig } from "@/hooks/use-celebrations";

type Props = {
  celebration: MilestoneConfig;
  onClose: () => void;
  onCta: () => void;
};

/**
 * Achievement unlock modal with a shield/trophy animation.
 * Used for: First approved submission.
 * Distinct from confetti modals -- uses a rotating shield glow.
 */
export function AchievementUnlock({ celebration, onClose, onCta }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0, rotateY: -15 }}
        animate={{ scale: 1, opacity: 1, rotateY: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-4 w-full max-w-sm rounded-2xl border border-status-amber/30 bg-bg-card p-8 text-center shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={celebration.title}
      >
        {/* Achievement shield */}
        <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
          {/* Rotating glow ring */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "conic-gradient(from 0deg, transparent, var(--color-status-amber), transparent, var(--color-status-amber), transparent)",
              opacity: 0.3,
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
          {/* Shield */}
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              delay: 0.2,
              duration: 0.5,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative flex h-18 w-18 items-center justify-center rounded-2xl bg-status-amber-bg border-2 border-status-amber/30"
          >
            <Trophy className="h-10 w-10 text-status-amber" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="mb-1 text-xs font-mono font-medium uppercase tracking-wider text-status-amber">
            Achievement Unlocked
          </p>
          <h2 className="text-xl font-bold text-text-primary">
            {celebration.title}
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            {celebration.subtitle}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 flex flex-col gap-2"
        >
          <Button size="md" onClick={onCta} className="w-full gap-2">
            {celebration.ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Dismiss
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
