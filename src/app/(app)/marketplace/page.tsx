"use client";

import { useEffect, useState, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { ClipListing } from "@/components/marketplace/clip-listing";
import { LicenseModal } from "@/components/marketplace/license-modal";
import { SearchFilters } from "@/components/marketplace/search-filters";
import { useMarketplaceStore } from "@/lib/marketplace-store";
import type { MarketplaceFilters } from "@/lib/marketplace-store";
import type { MarketplaceListing, LicenseTier } from "@/types";
import { ShoppingBag } from "lucide-react";

export default function MarketplacePage() {
  const {
    listings,
    isLoading,
    error,
    fetchMarketplaceListings,
    purchaseLicense,
  } = useMarketplaceStore();

  const [selectedListing, setSelectedListing] =
    useState<MarketplaceListing | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  // Initial fetch
  useEffect(() => {
    fetchMarketplaceListings();
  }, [fetchMarketplaceListings]);

  const handleFiltersChange = useCallback(
    (filters: MarketplaceFilters) => {
      fetchMarketplaceListings(filters);
    },
    [fetchMarketplaceListings],
  );

  const handleLicenseClick = (listing: MarketplaceListing) => {
    setSelectedListing(listing);
    setPurchaseSuccess(false);
  };

  const handlePurchase = async (submissionId: string, tier: LicenseTier) => {
    setIsPurchasing(true);
    try {
      await purchaseLicense(submissionId, tier);
      setPurchaseSuccess(true);
      // Auto-close after a brief success state
      setTimeout(() => {
        setSelectedListing(null);
        setPurchaseSuccess(false);
      }, 1500);
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <ShoppingBag className="h-6 w-6 text-brand" />
            <h1 className="text-2xl font-bold text-text-primary">
              Clip Marketplace
            </h1>
          </div>
          <p className="text-sm text-text-muted">
            License viral gaming clips for your brand campaigns. 70% goes
            directly to creators.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8">
          <SearchFilters onFiltersChange={handleFiltersChange} />
        </div>

        {/* Results count */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-text-secondary">
              {listings.length} clip{listings.length !== 1 ? "s" : ""} available
            </span>
            {isLoading && (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
            )}
          </div>
          <Badge variant="green">70/30 Creator Split</Badge>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 rounded-xl border border-status-red/20 bg-status-red-bg p-4 text-sm text-status-red">
            {error}
          </div>
        )}

        {/* Loading State */}
        {isLoading && listings.length === 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-bg-card overflow-hidden"
              >
                <div className="aspect-[16/9] skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-24 skeleton" />
                  <div className="h-5 w-3/4 skeleton" />
                  <div className="h-3 w-1/2 skeleton" />
                  <div className="h-8 w-full skeleton" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && listings.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-bg-elevated">
              <ShoppingBag className="h-8 w-8 text-text-muted" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary">
              No clips found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-text-muted">
              Try adjusting your filters or search terms to find licensable
              clips.
            </p>
          </div>
        )}

        {/* Listings Grid */}
        {listings.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ClipListing
                key={listing.id}
                listing={listing}
                onLicense={handleLicenseClick}
              />
            ))}
          </div>
        )}

        {/* License Modal */}
        {selectedListing && !purchaseSuccess && (
          <LicenseModal
            listing={selectedListing}
            onClose={() => setSelectedListing(null)}
            onPurchase={handlePurchase}
            isPurchasing={isPurchasing}
          />
        )}

        {/* Purchase Success Toast */}
        {purchaseSuccess && (
          <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-status-green/20 bg-bg-surface px-5 py-3 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-status-green/20">
                <svg
                  className="h-4 w-4 text-status-green"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  License purchased!
                </p>
                <p className="text-xs text-text-muted">
                  Check your licenses in your profile.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
