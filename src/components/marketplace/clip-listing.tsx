"use client";

import type { MarketplaceListing } from "@/types";
import { cn } from "@/lib/utils";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LICENSE_TIERS, getTierBadgeVariant } from "@/lib/licensing";
import { Eye, User, Gamepad2, Lock, ShoppingCart } from "lucide-react";

// ─── Platform badge color ────────────────────────────────────────────────────

function getPlatformColor(platform: string): string {
  switch (platform.toUpperCase()) {
    case "TIKTOK":
      return "bg-gradient-to-br from-pink-600/40 via-bg-elevated to-purple-900/30";
    case "YOUTUBE":
      return "bg-gradient-to-br from-red-600/40 via-bg-elevated to-red-900/30";
    case "INSTAGRAM":
      return "bg-gradient-to-br from-orange-600/40 via-bg-elevated to-pink-900/30";
    default:
      return "bg-gradient-to-br from-blue-600/40 via-bg-elevated to-blue-900/30";
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function ClipListing({
  listing,
  onLicense,
}: {
  listing: MarketplaceListing;
  onLicense: (listing: MarketplaceListing) => void;
}) {
  const lowestTier = listing.availableTiers[0];
  const lowestPrice = lowestTier ? LICENSE_TIERS[lowestTier].price : null;

  return (
    <Card hover className="group relative flex flex-col overflow-hidden">
      {/* Thumbnail area */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <div
          className={cn("absolute inset-0", getPlatformColor(listing.platform))}
        />

        {/* Video title overlay */}
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-4">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            {listing.platform}
          </span>
        </div>

        {/* Exclusive badge */}
        {listing.isExclusive && (
          <div className="absolute left-3 top-3">
            <div className="flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur-sm">
              <Lock className="h-3 w-3 text-status-amber" />
              <span className="text-[10px] font-medium text-status-amber">
                Exclusively Licensed
              </span>
            </div>
          </div>
        )}

        {/* View count top-right */}
        <div className="absolute right-3 top-3">
          <div className="flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur-sm">
            <Eye className="h-3 w-3 text-white/80" />
            <span className="text-[10px] font-semibold text-white/90">
              {formatNumber(listing.views)}
            </span>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Tier badges */}
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          {listing.availableTiers.map((t: import("@/types").LicenseTier) => (
            <Badge key={t} variant={getTierBadgeVariant(t)}>
              {LICENSE_TIERS[t].label}
            </Badge>
          ))}
          {listing.isExclusive && <Badge variant="gray">Unavailable</Badge>}
        </div>

        {/* Title */}
        <h3 className="mb-1 line-clamp-2 text-sm font-bold leading-snug text-text-primary group-hover:text-white">
          {listing.title}
        </h3>

        {/* Creator */}
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-bg-elevated text-[8px] font-bold text-text-muted">
            <User className="h-3 w-3" />
          </div>
          <span className="text-xs text-text-secondary">
            @{listing.creatorUsername}
          </span>
        </div>

        {/* Game + Platform */}
        <div className="mb-3 flex items-center gap-1.5 text-xs text-text-secondary">
          <Gamepad2 className="h-3.5 w-3.5 text-text-muted" />
          <span>{listing.gameName}</span>
        </div>

        {/* Price + CTA */}
        <div className="mt-auto flex items-center justify-between pt-2 border-t border-border">
          {lowestPrice ? (
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-text-primary">
                {formatCurrency(lowestPrice)}
              </span>
              <span className="text-xs text-text-muted">
                {listing.availableTiers.length > 1 ? "starting" : ""}
              </span>
            </div>
          ) : (
            <span className="text-sm font-medium text-text-muted">
              Not available
            </span>
          )}

          <Button
            variant={listing.isExclusive ? "ghost" : "primary"}
            size="sm"
            disabled={listing.isExclusive}
            onClick={(e) => {
              e.stopPropagation();
              onLicense(listing);
            }}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {listing.isExclusive ? "Sold" : "License"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
