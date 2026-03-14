"use client";

import { useEffect, useCallback, useState } from "react";

type UseUnsavedChangesOptions = {
  /** Whether the form has unsaved changes */
  isDirty: boolean;
  /** Custom confirmation message (used in the dialog) */
  message?: string;
};

/**
 * Warns users before leaving a page with unsaved changes.
 *
 * - Registers a `beforeunload` listener when dirty (browser tab close / reload)
 * - Provides a `showDialog` state to render an in-app confirmation dialog
 *   before client-side navigation (Next.js link clicks, router.push, etc.)
 * - Returns `confirmLeave` / `cancelLeave` handlers plus a `DirtyDot` flag
 */
export function useUnsavedChanges({
  isDirty,
  message,
}: UseUnsavedChangesOptions) {
  const [showDialog, setShowDialog] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  const confirmationMessage =
    message ?? "You have unsaved changes. Leave anyway?";

  // ── Browser beforeunload (tab close / reload) ──────────────────────────────
  useEffect(() => {
    if (!isDirty) return;

    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // ── Intercept client-side link clicks ──────────────────────────────────────
  useEffect(() => {
    if (!isDirty) return;

    function handleClick(e: MouseEvent) {
      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;

      // Only intercept same-origin navigation
      const isExternal =
        anchor.target === "_blank" || anchor.origin !== window.location.origin;
      if (isExternal) return;

      e.preventDefault();
      e.stopPropagation();
      setPendingHref(href);
      setShowDialog(true);
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [isDirty]);

  const confirmLeave = useCallback(() => {
    setShowDialog(false);
    if (pendingHref) {
      // Use window.location to bypass the interceptor
      window.location.href = pendingHref;
    }
    setPendingHref(null);
  }, [pendingHref]);

  const cancelLeave = useCallback(() => {
    setShowDialog(false);
    setPendingHref(null);
  }, []);

  return {
    /** Whether the dirty-dot indicator should be visible */
    isDirty,
    /** Whether the confirmation dialog should be open */
    showDialog,
    /** Confirmation message string */
    confirmationMessage,
    /** Call to allow the pending navigation */
    confirmLeave,
    /** Call to stay on the current page */
    cancelLeave,
  };
}
