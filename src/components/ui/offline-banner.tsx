"use client";

import { useState, useEffect } from "react";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { cn } from "@/lib/utils";
import { WifiOff, X, Wifi } from "lucide-react";

export function OfflineBanner() {
  const { isOnline, lastChanged } = useNetworkStatus();
  const [dismissed, setDismissed] = useState(false);
  const [showReconnected, setShowReconnected] = useState(false);
  const [hasBeenOffline, setHasBeenOffline] = useState(false);

  // Reset dismissed state when going offline again
  useEffect(() => {
    if (!isOnline) {
      setDismissed(false);
      setHasBeenOffline(true);
    }
  }, [isOnline]);

  // Show "reconnected" banner briefly after coming back online
  useEffect(() => {
    if (isOnline && hasBeenOffline) {
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, lastChanged, hasBeenOffline]);

  // Offline banner
  if (!isOnline && !dismissed) {
    return (
      <div className="fixed top-0 left-0 right-0 z-[110] flex items-center justify-center gap-3 bg-status-amber px-4 py-2.5 text-sm font-medium text-black animate-in slide-in-from-top-2 fade-in duration-300">
        <WifiOff className="h-4 w-4 shrink-0" />
        <span>
          You&apos;re offline. Some features may not work until you reconnect.
        </span>
        <button
          onClick={() => setDismissed(true)}
          className="ml-2 shrink-0 rounded-md p-0.5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  // Reconnected banner
  if (showReconnected) {
    return (
      <div className="fixed top-0 left-0 right-0 z-[110] flex items-center justify-center gap-3 bg-status-green px-4 py-2.5 text-sm font-medium text-white animate-in slide-in-from-top-2 fade-in duration-300">
        <Wifi className="h-4 w-4 shrink-0" />
        <span>Back online.</span>
      </div>
    );
  }

  return null;
}
