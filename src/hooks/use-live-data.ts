"use client";

import { useState, useCallback, useRef, useEffect } from "react";

// ─── Live Data Hook ─────────────────────────────────────────
// Manages real-time update state: pause/resume, pending update
// count, and last updated timestamp.

type UseLiveDataReturn = {
  /** Whether live updates are paused */
  isPaused: boolean;
  /** Toggle pause/resume */
  togglePause: () => void;
  /** Number of updates received while paused */
  pendingUpdates: number;
  /** Apply pending updates (calls the flush callback) */
  applyPendingUpdates: () => void;
  /** Add to pending update count */
  addPendingUpdate: () => void;
  /** Clear pending updates counter */
  clearPendingUpdates: () => void;
  /** Timestamp of last data refresh */
  lastUpdated: Date;
  /** Update the lastUpdated timestamp */
  refreshTimestamp: () => void;
};

export function useLiveData(): UseLiveDataReturn {
  const [isPaused, setIsPaused] = useState(false);
  const [pendingUpdates, setPendingUpdates] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const onFlushRef = useRef<(() => void) | null>(null);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      if (prev) {
        // Resuming - clear pending
        setPendingUpdates(0);
      }
      return !prev;
    });
  }, []);

  const addPendingUpdate = useCallback(() => {
    setPendingUpdates((prev) => prev + 1);
  }, []);

  const clearPendingUpdates = useCallback(() => {
    setPendingUpdates(0);
  }, []);

  const applyPendingUpdates = useCallback(() => {
    if (onFlushRef.current) {
      onFlushRef.current();
    }
    setPendingUpdates(0);
  }, []);

  const refreshTimestamp = useCallback(() => {
    setLastUpdated(new Date());
  }, []);

  // Auto-refresh timestamp every 30 seconds (when not paused)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setLastUpdated(new Date());
    }, 30_000);

    return () => clearInterval(interval);
  }, [isPaused]);

  return {
    isPaused,
    togglePause,
    pendingUpdates,
    applyPendingUpdates,
    addPendingUpdate,
    clearPendingUpdates,
    lastUpdated,
    refreshTimestamp,
  };
}
