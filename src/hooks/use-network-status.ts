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
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    lastChanged: Date.now(),
  });

  const handleOnline = useCallback(() => {
    setStatus({ isOnline: true, lastChanged: Date.now() });
  }, []);

  const handleOffline = useCallback(() => {
    setStatus({ isOnline: false, lastChanged: Date.now() });
  }, []);

  useEffect(() => {
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [handleOnline, handleOffline]);

  return status;
}
