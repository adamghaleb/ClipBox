"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight } from "lucide-react";
import type { MilestoneConfig } from "@/hooks/use-celebrations";

type Props = {
  celebration: MilestoneConfig;
  onClose: () => void;
  onCta: () => void;
};

/**
 * Badge unlock with a subtle burst animation.
 * Used for: Profile 100% complete.
 * Features expanding rings that fade out.
 */
export function BadgeUnlock({ celebration, onClose, onCta }: Props) {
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
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-4 w-full max-w-sm rounded-2xl border border-status-purple/30 bg-bg-card p-8 text-center shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label={celebration.title}
      >
        {/* Badge with burst rings */}
        <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
          {/* Burst rings */}
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full border-2 border-status-purple/30"
              initial={{ scale: 0.5, opacity: 0.8 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{
                delay: 0.3 + i * 0.15,
                duration: 0.8,
                ease: "easeOut",
              }}
            />
          ))}

          {/* Badge */}
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              delay: 0.2,
              duration: 0.5,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-status-purple-bg border-2 border-status-purple/30"
          >
            <Shield className="h-9 w-9 text-status-purple" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <p className="mb-1 text-xs font-mono font-medium uppercase tracking-wider text-status-purple">
            Badge Unlocked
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
          transition={{ delay: 0.6 }}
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
