import { create } from "zustand";
import type { MarketplaceListing, License, LicenseTier } from "@/types";
import {
  getTierPrice,
  calculateRevenueSplit,
  calculateExpiryDate,
} from "@/lib/licensing";
import { mockMarketplaceListings } from "@/lib/marketplace-data";

// ─── Filter Types ────────────────────────────────────────────────────────────

export type MarketplaceFilters = {
  game?: string;
  platform?: string;
  minViews?: number;
  tier?: LicenseTier;
  search?: string;
};

// ─── Store Types ─────────────────────────────────────────────────────────────

type MarketplaceState = {
  listings: MarketplaceListing[];
  licenses: License[];
  isLoading: boolean;
  error: string | null;
};

type MarketplaceActions = {
  fetchMarketplaceListings: (filters?: MarketplaceFilters) => Promise<void>;
  purchaseLicense: (submissionId: string, tier: LicenseTier) => Promise<void>;
  fetchUserLicenses: (userId: string) => Promise<void>;
};

type MarketplaceStore = MarketplaceState & MarketplaceActions;

// ─── Simulated delay to mimic API calls ──────────────────────────────────────

function simulateDelay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useMarketplaceStore = create<MarketplaceStore>((set, get) => ({
  listings: [],
  licenses: [],
  isLoading: false,
  error: null,

  fetchMarketplaceListings: async (filters?: MarketplaceFilters) => {
    set({ isLoading: true, error: null });

    try {
      await simulateDelay();

      let filtered = [...mockMarketplaceListings];

      if (filters?.search) {
        const q = filters.search.toLowerCase();
        filtered = filtered.filter(
          (l) =>
            l.title.toLowerCase().includes(q) ||
            l.gameName.toLowerCase().includes(q) ||
            l.creatorUsername.toLowerCase().includes(q),
        );
      }

      if (filters?.game) {
        filtered = filtered.filter(
          (l) => l.gameName.toLowerCase() === filters.game!.toLowerCase(),
        );
      }

      if (filters?.platform) {
        filtered = filtered.filter(
          (l) => l.platform.toLowerCase() === filters.platform!.toLowerCase(),
        );
      }

      if (filters?.minViews !== undefined && filters.minViews > 0) {
        filtered = filtered.filter((l) => l.views >= filters.minViews!);
      }

      if (filters?.tier) {
        filtered = filtered.filter(
          (l) => l.availableTiers.includes(filters.tier!) && !l.isExclusive,
        );
      }

      set({ listings: filtered, isLoading: false });
    } catch {
      set({ error: "Failed to fetch marketplace listings", isLoading: false });
    }
  },

  purchaseLicense: async (submissionId: string, tier: LicenseTier) => {
    const { listings, licenses } = get();
    const listing = listings.find((l) => l.submissionId === submissionId);

    if (!listing) {
      set({ error: "Listing not found" });
      return;
    }

    if (listing.isExclusive) {
      set({ error: "This clip is exclusively licensed and unavailable" });
      return;
    }

    if (!listing.availableTiers.includes(tier)) {
      set({ error: `The ${tier} tier is not available for this clip` });
      return;
    }

    const price = getTierPrice(tier);
    const { creatorPayout, platformFee } = calculateRevenueSplit(price);

    const newLicense: License = {
      id: `lic_${Date.now()}`,
      submissionId,
      buyerId: "current_user",
      sellerId: listing.creatorId,
      tier,
      price,
      platformFee,
      creatorPayout,
      status: "active",
      createdAt: new Date().toISOString(),
      expiresAt: calculateExpiryDate(tier),
    };

    // Optimistic update
    const updatedLicenses = [...licenses, newLicense];
    const updatedListings =
      tier === "exclusive"
        ? listings.map((l) =>
            l.submissionId === submissionId
              ? { ...l, isExclusive: true, availableTiers: [] as LicenseTier[] }
              : l,
          )
        : listings;

    set({
      licenses: updatedLicenses,
      listings: updatedListings,
      error: null,
    });

    try {
      // Simulated API call
      await simulateDelay(500);
    } catch {
      // Revert on error
      set({
        licenses,
        listings,
        error: "Failed to process license purchase",
      });
    }
  },

  fetchUserLicenses: async (_userId: string) => {
    set({ isLoading: true, error: null });

    try {
      await simulateDelay();

      // Return current licenses from store (mock — in production this would query DB)
      set({ isLoading: false });
    } catch {
      set({ error: "Failed to fetch licenses", isLoading: false });
    }
  },
}));
