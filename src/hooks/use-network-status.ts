"use client";

import { useState, useEffect, useCallback } from "react";

type NetworkStatus = {
  isOnline: boolean;
  /** Timestamp of the last connectivity change */
  lastChanged: number;
};

/**
 * Monitors browser online/offline status using the Navigator API
 * and online/offline window events.
 */
export function useNetworkStatus(): NetworkStatus {
  // Always start with `true` to match SSR output and avoid hydration mismatch.
  // The real value is synced in the useEffect below.
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: true,
    lastChanged: 0,
  });

  const handleOnline = useCallback(() => {
    setStatus({ isOnline: true, lastChanged: Date.now() });
  }, []);

  const handleOffline = useCallback(() => {
    setStatus({ isOnline: false, lastChanged: Date.now() });
  }, []);

  useEffect(() => {
    // Sync actual browser state on mount
    setStatus({ isOnline: navigator.onLine, lastChanged: Date.now() });

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [handleOnline, handleOffline]);

  return status;
}
