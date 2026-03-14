"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Confetti } from "@/components/ui/confetti";
import { Button } from "@/components/ui/button";
import { PartyPopper, ArrowRight } from "lucide-react";
import type { MilestoneConfig } from "@/hooks/use-celebrations";

type Props = {
  celebration: MilestoneConfig;
  onClose: () => void;
  onCta: () => void;
};

/**
 * Full-screen celebration overlay with confetti.
 * Used for: Onboarding complete.
 */
export function FullscreenCelebration({ celebration, onClose, onCta }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <>
      <Confetti trigger={true} pieces={60} />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-4 w-full max-w-md rounded-2xl border border-border bg-bg-card p-10 text-center shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-label={celebration.title}
        >
          {/* Animated icon */}
          <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
            <div className="absolute inset-0 pulse-ring rounded-full bg-brand/20" />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.2,
                duration: 0.4,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand/20"
            >
              <PartyPopper className="h-8 w-8 text-brand" />
            </motion.div>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-2xl font-bold text-text-primary"
          >
            {celebration.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-2 text-sm text-text-secondary"
          >
            {celebration.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center"
          >
            <Button size="lg" onClick={onCta} className="gap-2">
              {celebration.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="lg" onClick={onClose}>
              Maybe Later
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}
