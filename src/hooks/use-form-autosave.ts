"use client";

import { useEffect, useRef, useCallback, useState } from "react";

const DRAFT_PREFIX = "clipbox-draft-";
const EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const DEBOUNCE_MS = 2000;

type StoredDraft<T = unknown> = {
  data: T;
  savedAt: number;
};

type UseFormAutosaveOptions<T> = {
  /** Unique form identifier, e.g. `submit-{campaignId}` */
  formId: string;
  /** Current form data to auto-save */
  formData: T;
  /** Whether auto-save is active (pass `false` after successful submission) */
  enabled?: boolean;
};

/**
 * Auto-saves form data to localStorage with a 2-second debounce.
 * Returns helpers to resume, clear, and inspect saved drafts.
 */
export function useFormAutosave<T>({
  formId,
  formData,
  enabled = true,
}: UseFormAutosaveOptions<T>) {
  const key = `${DRAFT_PREFIX}${formId}`;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showSavedIndicator, setShowSavedIndicator] = useState(false);

  // ── Check for existing draft ──────────────────────────────────────────────
  const getDraft = useCallback((): T | null => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed: StoredDraft<T> = JSON.parse(raw);
      // Expire stale drafts
      if (Date.now() - parsed.savedAt > EXPIRY_MS) {
        localStorage.removeItem(key);
        return null;
      }
      return parsed.data;
    } catch {
      return null;
    }
  }, [key]);

  const hasDraft = useCallback((): boolean => {
    return getDraft() !== null;
  }, [getDraft]);

  const resumeDraft = useCallback((): T | null => {
    return getDraft();
  }, [getDraft]);

  const clearDraft = useCallback(() => {
    localStorage.removeItem(key);
    setLastSaved(null);
    setShowSavedIndicator(false);
  }, [key]);

  // ── Debounced auto-save ───────────────────────────────────────────────────
  useEffect(() => {
    if (!enabled) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      try {
        const draft: StoredDraft<T> = {
          data: formData,
          savedAt: Date.now(),
        };
        localStorage.setItem(key, JSON.stringify(draft));
        const now = new Date();
        setLastSaved(now);
        setShowSavedIndicator(true);

        // Hide "Draft saved" indicator after 3 seconds
        setTimeout(() => setShowSavedIndicator(false), 3000);
      } catch {
        // localStorage full or unavailable — silently ignore
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [formData, key, enabled]);

  return {
    /** Whether a non-expired draft exists in localStorage */
    hasDraft,
    /** Retrieve the saved draft data (or null) */
    resumeDraft,
    /** Remove the draft from localStorage */
    clearDraft,
    /** Timestamp of the last auto-save (or null) */
    lastSaved,
    /** Whether the "Draft saved" indicator should be visible right now */
    showSavedIndicator,
  };
}
