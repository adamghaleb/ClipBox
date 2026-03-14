"use client";

import { CheckCircle2, AlertTriangle, Link2 } from "lucide-react";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { cn } from "@/lib/utils";
import type { SocialPlatform } from "@/types";
import {
  type DetectedPlatform,
  PLATFORM_LABELS,
} from "@/lib/utils/platform-detection";

// ─── Types ──────────────────────────────────────────────────────────────────

interface VideoUrlInputProps {
  value: string;
  onChange: (value: string) => void;
  urlValid: boolean;
  detectedPlatform: DetectedPlatform;
  platformAllowed: boolean;
  allowedPlatforms: SocialPlatform[];
}

// ─── Component ──────────────────────────────────────────────────────────────

export function VideoUrlInput({
  value,
  onChange,
  urlValid,
  detectedPlatform,
  platformAllowed,
  allowedPlatforms,
}: VideoUrlInputProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-text-secondary">
        Video URL
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
          {detectedPlatform ? (
            <PlatformIcon platform={detectedPlatform.platform} />
          ) : (
            <Link2 className="h-4 w-4 text-text-muted" />
          )}
        </div>
        <input
          type="url"
          placeholder="https://tiktok.com/@you/video/..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "w-full rounded-xl border bg-bg-elevated py-3 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:ring-1",
            value && !urlValid
              ? "border-status-red focus:border-status-red focus:ring-status-red/20"
              : value && urlValid && !platformAllowed
                ? "border-status-amber focus:border-status-amber focus:ring-status-amber/20"
                : value && urlValid && platformAllowed
                  ? "border-status-green focus:border-status-green focus:ring-status-green/20"
                  : "border-border focus:border-brand/50 focus:ring-brand/20",
          )}
        />
        {/* Validation badge */}
        {value && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {urlValid && platformAllowed && (
              <CheckCircle2 className="h-4 w-4 text-status-green" />
            )}
            {urlValid && detectedPlatform && !platformAllowed && (
              <AlertTriangle className="h-4 w-4 text-status-amber" />
            )}
          </div>
        )}
      </div>
      {/* Validation messages */}
      {value && urlValid && detectedPlatform && !platformAllowed && (
        <p className="mt-1.5 text-xs text-status-amber">
          {detectedPlatform.label} is not an accepted platform for this
          campaign. Accepted:{" "}
          {allowedPlatforms.map((p) => PLATFORM_LABELS[p]).join(", ")}
        </p>
      )}
      {value && !urlValid && (
        <p className="mt-1.5 text-xs text-status-red">
          Please enter a valid URL
        </p>
      )}
      {value && urlValid && !detectedPlatform && (
        <p className="mt-1.5 text-xs text-status-amber">
          Could not detect platform. Please use a URL from TikTok, YouTube,
          Instagram, or Facebook.
        </p>
      )}
    </div>
  );
}
