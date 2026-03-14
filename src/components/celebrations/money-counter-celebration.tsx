"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DollarSign, ArrowRight } from "lucide-react";
import type { MilestoneConfig } from "@/hooks/use-celebrations";

type Props = {
  celebration: MilestoneConfig;
  onClose: () => void;
  onCta: () => void;
};

/**
 * Money counter animation celebration.
 * Used for: First payout.
 * Features a counting-up dollar amount animation.
 */
export function MoneyCounterCelebration({
  celebration,
  onClose,
  onCta,
}: Props) {
  const [displayAmount, setDisplayAmount] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const targetAmount = 10; // Symbolic first payout amount

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Counter animation
  useEffect(() => {
    const duration = 1500;
    const steps = 30;
    const increment = targetAmount / steps;
    let current = 0;
    let step = 0;

    intervalRef.current = setInterval(() => {
      step++;
      // Ease-out: fast at start, slow at end
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      current = targetAmount * eased;
      setDisplayAmount(Math.min(current, targetAmount));

      if (step >= steps) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplayAmount(targetAmount);
      }
    }, duration / steps);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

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
        className="relative mx-4 w-full max-w-sm rounded-2xl border border-status-green/30 bg-bg-card p-8 text-center shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label={celebration.title}
      >
        {/* Background shimmer */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -inset-1/2 rounded-full bg-status-green/5"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.1, 0.3],
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="relative">
          {/* Dollar icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              delay: 0.1,
              duration: 0.4,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-status-green/15"
          >
            <DollarSign className="h-8 w-8 text-status-green" />
          </motion.div>

          {/* Counter */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <p className="mb-1 text-xs font-mono font-medium uppercase tracking-wider text-status-green">
              First Payout
            </p>
            <p className="text-4xl font-bold tabular-nums text-status-green">
              ${displayAmount.toFixed(2)}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h2 className="mt-3 text-lg font-bold text-text-primary">
              {celebration.title}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              {celebration.subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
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
        </div>
      </motion.div>
    </div>
  );
}
