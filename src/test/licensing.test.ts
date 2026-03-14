import { describe, it, expect, beforeEach } from "vitest";
import type { License, LicenseTier } from "@/types";
import {
  LICENSE_TIERS,
  calculateRevenueSplit,
  getTierPrice,
  getTierLabel,
  getTierDurationDays,
  isLicenseActive,
  isLicenseExpired,
  canPurchaseTier,
  calculateExpiryDate,
  getLicenseAgreementText,
  getTierBadgeVariant,
  getLicenseStatusBadge,
} from "@/lib/licensing";
import { useMarketplaceStore } from "@/lib/marketplace-store";
import { mockMarketplaceListings } from "@/lib/marketplace-data";

// ─── Pricing Tier Tests ──────────────────────────────────────────────────────

describe("LICENSE_TIERS", () => {
  it("should define three tiers with correct prices", () => {
    expect(LICENSE_TIERS.standard.price).toBe(50);
    expect(LICENSE_TIERS.premium.price).toBe(150);
    expect(LICENSE_TIERS.exclusive.price).toBe(500);
  });

  it("should have correct duration days", () => {
    expect(LICENSE_TIERS.standard.durationDays).toBe(30);
    expect(LICENSE_TIERS.premium.durationDays).toBe(90);
    expect(LICENSE_TIERS.exclusive.durationDays).toBe(365);
  });

  it("should have non-empty usage rights for each tier", () => {
    for (const tier of Object.values(LICENSE_TIERS)) {
      expect(tier.usageRights.length).toBeGreaterThan(0);
    }
  });

  it("should have labels and descriptions for each tier", () => {
    for (const tier of Object.values(LICENSE_TIERS)) {
      expect(tier.label).toBeTruthy();
      expect(tier.description).toBeTruthy();
    }
  });
});

// ─── Revenue Split Tests ─────────────────────────────────────────────────────

describe("calculateRevenueSplit", () => {
  it("should split standard tier price 70/30", () => {
    const { creatorPayout, platformFee } = calculateRevenueSplit(50);
    expect(creatorPayout).toBe(35);
    expect(platformFee).toBe(15);
  });

  it("should split premium tier price 70/30", () => {
    const { creatorPayout, platformFee } = calculateRevenueSplit(150);
    expect(creatorPayout).toBe(105);
    expect(platformFee).toBe(45);
  });

  it("should split exclusive tier price 70/30", () => {
    const { creatorPayout, platformFee } = calculateRevenueSplit(500);
    expect(creatorPayout).toBe(350);
    expect(platformFee).toBe(150);
  });

  it("should handle zero price", () => {
    const { creatorPayout, platformFee } = calculateRevenueSplit(0);
    expect(creatorPayout).toBe(0);
    expect(platformFee).toBe(0);
  });

  it("should round to 2 decimal places", () => {
    // 33 * 0.7 = 23.1, 33 * 0.3 = 9.9
    const { creatorPayout, platformFee } = calculateRevenueSplit(33);
    expect(creatorPayout).toBe(23.1);
    expect(platformFee).toBe(9.9);
  });

  it("should ensure creator + platform equals total price", () => {
    const prices = [50, 150, 500, 99.99, 1, 1000];
    for (const price of prices) {
      const { creatorPayout, platformFee } = calculateRevenueSplit(price);
      // Allow small floating point tolerance
      expect(Math.abs(creatorPayout + platformFee - price)).toBeLessThan(0.02);
    }
  });
});

// ─── Tier Helper Tests ───────────────────────────────────────────────────────

describe("getTierPrice", () => {
  it("should return correct prices", () => {
    expect(getTierPrice("standard")).toBe(50);
    expect(getTierPrice("premium")).toBe(150);
    expect(getTierPrice("exclusive")).toBe(500);
  });
});

describe("getTierLabel", () => {
  it("should return correct labels", () => {
    expect(getTierLabel("standard")).toBe("Standard");
    expect(getTierLabel("premium")).toBe("Premium");
    expect(getTierLabel("exclusive")).toBe("Exclusive");
  });
});

describe("getTierDurationDays", () => {
  it("should return correct duration days", () => {
    expect(getTierDurationDays("standard")).toBe(30);
    expect(getTierDurationDays("premium")).toBe(90);
    expect(getTierDurationDays("exclusive")).toBe(365);
  });
});

// ─── License Validation Tests ────────────────────────────────────────────────

describe("isLicenseActive", () => {
  const baseLicense: License = {
    id: "test_1",
    submissionId: "sub_1",
    buyerId: "buyer_1",
    sellerId: "seller_1",
    tier: "standard",
    price: 50,
    platformFee: 15,
    creatorPayout: 35,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  it("should return true for active license without expiry", () => {
    expect(isLicenseActive(baseLicense)).toBe(true);
  });

  it("should return true for active license with future expiry", () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    expect(
      isLicenseActive({ ...baseLicense, expiresAt: futureDate.toISOString() }),
    ).toBe(true);
  });

  it("should return false for active license with past expiry", () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    expect(
      isLicenseActive({ ...baseLicense, expiresAt: pastDate.toISOString() }),
    ).toBe(false);
  });

  it("should return false for non-active status", () => {
    expect(isLicenseActive({ ...baseLicense, status: "pending" })).toBe(false);
    expect(isLicenseActive({ ...baseLicense, status: "expired" })).toBe(false);
    expect(isLicenseActive({ ...baseLicense, status: "revoked" })).toBe(false);
  });
});

describe("isLicenseExpired", () => {
  const baseLicense: License = {
    id: "test_1",
    submissionId: "sub_1",
    buyerId: "buyer_1",
    sellerId: "seller_1",
    tier: "standard",
    price: 50,
    platformFee: 15,
    creatorPayout: 35,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  it("should return true for expired status", () => {
    expect(isLicenseExpired({ ...baseLicense, status: "expired" })).toBe(true);
  });

  it("should return true for active license with past expiry", () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    expect(
      isLicenseExpired({ ...baseLicense, expiresAt: pastDate.toISOString() }),
    ).toBe(true);
  });

  it("should return false for active license without expiry", () => {
    expect(isLicenseExpired(baseLicense)).toBe(false);
  });

  it("should return false for active license with future expiry", () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);
    expect(
      isLicenseExpired({
        ...baseLicense,
        expiresAt: futureDate.toISOString(),
      }),
    ).toBe(false);
  });
});

describe("canPurchaseTier", () => {
  it("should return true for available tier on non-exclusive listing", () => {
    expect(
      canPurchaseTier(["standard", "premium", "exclusive"], "standard", false),
    ).toBe(true);
  });

  it("should return false for unavailable tier", () => {
    expect(canPurchaseTier(["standard", "premium"], "exclusive", false)).toBe(
      false,
    );
  });

  it("should return false for exclusive listing", () => {
    expect(
      canPurchaseTier(["standard", "premium", "exclusive"], "standard", true),
    ).toBe(false);
  });

  it("should return false for exclusive listing even with matching tier", () => {
    expect(
      canPurchaseTier(["standard", "premium", "exclusive"], "exclusive", true),
    ).toBe(false);
  });
});

// ─── Expiry Date Calculation Tests ───────────────────────────────────────────

describe("calculateExpiryDate", () => {
  it("should calculate 30 days for standard tier", () => {
    const from = new Date("2026-01-01T00:00:00Z");
    const expiry = calculateExpiryDate("standard", from);
    expect(new Date(expiry).toISOString()).toBe("2026-01-31T00:00:00.000Z");
  });

  it("should calculate 90 days for premium tier", () => {
    const from = new Date("2026-01-01T00:00:00Z");
    const expiry = calculateExpiryDate("premium", from);
    expect(new Date(expiry).toISOString()).toBe("2026-04-01T00:00:00.000Z");
  });

  it("should calculate 365 days for exclusive tier", () => {
    const from = new Date("2026-01-01T00:00:00Z");
    const expiry = calculateExpiryDate("exclusive", from);
    expect(new Date(expiry).toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });

  it("should use current date when no fromDate provided", () => {
    const before = Date.now();
    const expiry = new Date(calculateExpiryDate("standard")).getTime();
    const after = Date.now();

    const expectedMin = before + 30 * 24 * 60 * 60 * 1000;
    const expectedMax = after + 30 * 24 * 60 * 60 * 1000;

    expect(expiry).toBeGreaterThanOrEqual(expectedMin);
    expect(expiry).toBeLessThanOrEqual(expectedMax);
  });
});

// ─── License Agreement Text Tests ────────────────────────────────────────────

describe("getLicenseAgreementText", () => {
  it("should contain tier label for standard", () => {
    const text = getLicenseAgreementText("standard");
    expect(text).toContain("STANDARD TIER");
    expect(text).toContain("$50.00");
    expect(text).toContain("30 days");
  });

  it("should contain tier label for premium", () => {
    const text = getLicenseAgreementText("premium");
    expect(text).toContain("PREMIUM TIER");
    expect(text).toContain("$150.00");
    expect(text).toContain("90 days");
  });

  it("should contain exclusive-specific language", () => {
    const text = getLicenseAgreementText("exclusive");
    expect(text).toContain("EXCLUSIVE TIER");
    expect(text).toContain("$500.00");
    expect(text).toContain("exclusive");
    expect(text).toContain("1 year");
  });

  it("should contain revenue split information", () => {
    const text = getLicenseAgreementText("standard");
    expect(text).toContain("70%");
    expect(text).toContain("30%");
    expect(text).toContain("$35.00"); // creator
    expect(text).toContain("$15.00"); // platform
  });

  it("should contain required legal sections", () => {
    for (const tier of ["standard", "premium", "exclusive"] as LicenseTier[]) {
      const text = getLicenseAgreementText(tier);
      expect(text).toContain("GRANT OF LICENSE");
      expect(text).toContain("PERMITTED USES");
      expect(text).toContain("RESTRICTIONS");
      expect(text).toContain("REVENUE SPLIT");
      expect(text).toContain("TERMINATION");
      expect(text).toContain("DISCLAIMER");
    }
  });
});

// ─── Badge Variant Tests ─────────────────────────────────────────────────────

describe("getTierBadgeVariant", () => {
  it("should return correct variant for each tier", () => {
    expect(getTierBadgeVariant("standard")).toBe("green");
    expect(getTierBadgeVariant("premium")).toBe("blue");
    expect(getTierBadgeVariant("exclusive")).toBe("purple");
  });
});

describe("getLicenseStatusBadge", () => {
  it("should return correct badge for each status", () => {
    expect(getLicenseStatusBadge("pending")).toEqual({
      label: "Pending",
      variant: "amber",
    });
    expect(getLicenseStatusBadge("active")).toEqual({
      label: "Active",
      variant: "green",
    });
    expect(getLicenseStatusBadge("expired")).toEqual({
      label: "Expired",
      variant: "gray",
    });
    expect(getLicenseStatusBadge("revoked")).toEqual({
      label: "Revoked",
      variant: "red",
    });
  });
});

// ─── Marketplace Store Tests ─────────────────────────────────────────────────

describe("useMarketplaceStore", () => {
  beforeEach(() => {
    // Reset store state between tests
    useMarketplaceStore.setState({
      listings: [],
      licenses: [],
      isLoading: false,
      error: null,
    });
  });

  describe("fetchMarketplaceListings", () => {
    it("should load all listings when no filters provided", async () => {
      await useMarketplaceStore.getState().fetchMarketplaceListings();
      const { listings } = useMarketplaceStore.getState();
      expect(listings.length).toBe(mockMarketplaceListings.length);
    });

    it("should filter by game name", async () => {
      await useMarketplaceStore
        .getState()
        .fetchMarketplaceListings({ game: "Fortnite" });
      const { listings } = useMarketplaceStore.getState();
      expect(listings.every((l) => l.gameName === "Fortnite")).toBe(true);
      expect(listings.length).toBeGreaterThan(0);
    });

    it("should filter by platform", async () => {
      await useMarketplaceStore
        .getState()
        .fetchMarketplaceListings({ platform: "YOUTUBE" });
      const { listings } = useMarketplaceStore.getState();
      expect(listings.every((l) => l.platform === "YOUTUBE")).toBe(true);
      expect(listings.length).toBeGreaterThan(0);
    });

    it("should filter by minimum views", async () => {
      await useMarketplaceStore
        .getState()
        .fetchMarketplaceListings({ minViews: 1000000 });
      const { listings } = useMarketplaceStore.getState();
      expect(listings.every((l) => l.views >= 1000000)).toBe(true);
      expect(listings.length).toBeGreaterThan(0);
    });

    it("should filter by tier availability", async () => {
      await useMarketplaceStore
        .getState()
        .fetchMarketplaceListings({ tier: "exclusive" });
      const { listings } = useMarketplaceStore.getState();
      expect(
        listings.every(
          (l) => l.availableTiers.includes("exclusive") && !l.isExclusive,
        ),
      ).toBe(true);
    });

    it("should filter by search term", async () => {
      await useMarketplaceStore
        .getState()
        .fetchMarketplaceListings({ search: "Beast" });
      const { listings } = useMarketplaceStore.getState();
      expect(listings.length).toBeGreaterThan(0);
      expect(
        listings.every(
          (l) =>
            l.title.toLowerCase().includes("beast") ||
            l.gameName.toLowerCase().includes("beast") ||
            l.creatorUsername.toLowerCase().includes("beast"),
        ),
      ).toBe(true);
    });

    it("should return empty array for non-matching filter", async () => {
      await useMarketplaceStore
        .getState()
        .fetchMarketplaceListings({ game: "NonexistentGame123" });
      const { listings } = useMarketplaceStore.getState();
      expect(listings.length).toBe(0);
    });
  });

  describe("purchaseLicense", () => {
    it("should create a license with correct revenue split", async () => {
      // First load listings
      await useMarketplaceStore.getState().fetchMarketplaceListings();

      const listingsBefore = useMarketplaceStore.getState().listings;
      const availableListing = listingsBefore.find((l) => !l.isExclusive);
      expect(availableListing).toBeDefined();

      await useMarketplaceStore
        .getState()
        .purchaseLicense(availableListing!.submissionId, "standard");

      const { licenses } = useMarketplaceStore.getState();
      expect(licenses.length).toBe(1);

      const license = licenses[0];
      expect(license.tier).toBe("standard");
      expect(license.price).toBe(50);
      expect(license.creatorPayout).toBe(35);
      expect(license.platformFee).toBe(15);
      expect(license.status).toBe("active");
      expect(license.buyerId).toBe("current_user");
      expect(license.sellerId).toBe(availableListing!.creatorId);
    });

    it("should mark listing as exclusive after exclusive purchase", async () => {
      await useMarketplaceStore.getState().fetchMarketplaceListings();

      const listing = useMarketplaceStore
        .getState()
        .listings.find(
          (l) => l.availableTiers.includes("exclusive") && !l.isExclusive,
        );
      expect(listing).toBeDefined();

      await useMarketplaceStore
        .getState()
        .purchaseLicense(listing!.submissionId, "exclusive");

      const updatedListing = useMarketplaceStore
        .getState()
        .listings.find((l) => l.submissionId === listing!.submissionId);
      expect(updatedListing!.isExclusive).toBe(true);
      expect(updatedListing!.availableTiers).toEqual([]);
    });

    it("should set error for non-existent listing", async () => {
      await useMarketplaceStore
        .getState()
        .purchaseLicense("nonexistent_sub", "standard");
      const { error } = useMarketplaceStore.getState();
      expect(error).toBe("Listing not found");
    });

    it("should set error for already exclusive listing", async () => {
      await useMarketplaceStore.getState().fetchMarketplaceListings();

      const exclusiveListing = useMarketplaceStore
        .getState()
        .listings.find((l) => l.isExclusive);
      expect(exclusiveListing).toBeDefined();

      await useMarketplaceStore
        .getState()
        .purchaseLicense(exclusiveListing!.submissionId, "standard");
      const { error } = useMarketplaceStore.getState();
      expect(error).toBe("This clip is exclusively licensed and unavailable");
    });

    it("should set error for unavailable tier", async () => {
      await useMarketplaceStore.getState().fetchMarketplaceListings();

      // Find a listing that doesn't have "exclusive" tier
      const listing = useMarketplaceStore
        .getState()
        .listings.find(
          (l) => !l.availableTiers.includes("exclusive") && !l.isExclusive,
        );

      if (listing) {
        await useMarketplaceStore
          .getState()
          .purchaseLicense(listing.submissionId, "exclusive");
        const { error } = useMarketplaceStore.getState();
        expect(error).toBe("The exclusive tier is not available for this clip");
      }
    });

    it("should set correct expiry date on license", async () => {
      await useMarketplaceStore.getState().fetchMarketplaceListings();

      const listing = useMarketplaceStore
        .getState()
        .listings.find((l) => !l.isExclusive);
      expect(listing).toBeDefined();

      await useMarketplaceStore
        .getState()
        .purchaseLicense(listing!.submissionId, "premium");

      const { licenses } = useMarketplaceStore.getState();
      const license = licenses[0];
      expect(license.expiresAt).toBeDefined();

      const expiryDate = new Date(license.expiresAt!);
      const now = new Date();
      const diffDays = Math.round(
        (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
      );
      // Should be approximately 90 days for premium
      expect(diffDays).toBeGreaterThanOrEqual(89);
      expect(diffDays).toBeLessThanOrEqual(91);
    });
  });
});
