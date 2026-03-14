"use client";

import { WifiOff, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-4">
      <div className="flex flex-col items-center text-center">
        {/* Icon */}
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-bg-elevated">
          <WifiOff className="h-10 w-10 text-text-muted" />
        </div>

        {/* Brand */}
        <h1 className="mt-6 text-2xl font-bold text-text-primary">
          You&apos;re Offline
        </h1>

        <p className="mt-2 max-w-sm text-sm text-text-secondary">
          ClipBox needs an internet connection to load campaigns, clips, and
          your dashboard. Check your connection and try again.
        </p>

        {/* Retry button */}
        <button
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg-base"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>

        {/* Subtle branding */}
        <p className="mt-10 text-xs text-text-muted">
          ClipBox — Get Paid to Clip
        </p>
      </div>
    </div>
  );
}
