"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface CampaignDrawerShellProps {
  open: boolean;
  onClose: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function CampaignDrawerShell({
  open,
  onClose,
  footer,
  children,
}: CampaignDrawerShellProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-border bg-bg-surface shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 z-10 rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto">
              {children}
              {/* Bottom padding for sticky CTA */}
              <div className="h-24" />
            </div>

            {/* Sticky Footer */}
            {footer && (
              <div className="border-t border-border bg-bg-surface p-4">
                {footer}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
