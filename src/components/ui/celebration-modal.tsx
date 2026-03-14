"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { Confetti } from "./confetti";

type CelebrationModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  confetti?: boolean;
  children?: React.ReactNode;
};

export function CelebrationModal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  confetti = true,
  children,
}: CelebrationModalProps) {
  // Escape key handler
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {confetti && <Confetti trigger={open} />}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          className={cn(
            "relative mx-4 w-full max-w-sm rounded-2xl border border-border bg-bg-card p-8 text-center shadow-2xl",
            "celebration-pop",
          )}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Icon */}
          {icon && (
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand/15">
              {icon}
            </div>
          )}

          {/* Text */}
          <h2 className="text-xl font-bold text-text-primary">{title}</h2>
          {subtitle && (
            <p className="mt-2 text-sm text-text-secondary">{subtitle}</p>
          )}

          {/* Actions */}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>
    </>
  );
}
