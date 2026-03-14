/**
 * Tests for the campaign recommendation engine (src/lib/recommendations.ts).
 *
 * Pure function tests — no React or Supabase mocking required.
 */
import { describe, it, expect } from "vitest";
import {
  scoreCampaignMatch,
  getRecommendedCampaigns,
} from "@/lib/recommendations";
import type { User, Campaign } from "@/lib/supabase/db";

// ─── Factory helpers ─────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "test@clipbox.gg",
    username: "testcreator",
    role: "creator",
    onboardingCompleted: true,
    contentTypes: ["gameplay_clips"],
    gameNiches: ["minecraft", "roblox"],
    devicePlatforms: ["ios"],
    reachTier: "5k_25k",
    acquisitionSource: "organic",
    verifiedPlatforms: ["TIKTOK", "YOUTUBE"],
    socialLinks: {},
    approvalRate: 80,
    totalSubmissions: 10,
    approvedSubmissions: 8,
    availableBalance: 50,
    pendingBalance: 10,
    lifetimeEarnings: 200,
    stripeConnected: true,
    profilePublic: true,
    showEarnings: true,
    joinDate: "2024-01-01",
    status: "active",
    flags: 0,
    verifiedGamer: false,
    referralCode: "TEST123",
    referralCount: 0,
    referralEarnings: 0,
    xp: 0,
    rank: "Rookie",
    badges: [],
    streak: 0,
    ...overrides,
  };
}

function makeCampaign(overrides: Partial<Campaign> = {}): Campaign {
  return {
    id: "camp-1",
    slug: "test-campaign",
    name: "Test Campaign",
    description: "A test campaign",
    type: "GAMEPLAY",
    goal: "PLAYER_ACQUISITION",
    status: "ACTIVE",
    ownerName: "TestStudio",
    platforms: ["TIKTOK"],
    cpmRate: 5,
    totalDeposited: 10000,
    totalPaidOut: 2000,
    totalViews: 500000,
    totalCreators: 20,
    totalSubmissions: 50,
    approvalRate: 80,
    minViews: 1000,
    maxPayPerClip: 100,
    maxSubmissionsPerDay: 3,
    gameCategory: ["minecraft"],
    requirements: [],
    hashtags: [],
    ideaStarters: [],
    contentLinks: [],
    faq: [],
    minVideoLength: 15,
    captionInstructions: "",
    requireApplication: false,
    requireSound: false,
    requireDemographics: false,
    startDate: new Date().toISOString().split("T")[0], // today
    endDate: "2027-12-31",
    createdAt: "2025-01-01",
    ...overrides,
  };
}

// ─── scoreCampaignMatch ──────────────────────────────────────

describe("scoreCampaignMatch", () => {
  it("returns 100 for a perfect match", () => {
    const user = makeUser();
    const campaign = makeCampaign({
      gameCategory: ["minecraft"],
      platforms: ["TIKTOK"],
      type: "GAMEPLAY",
      minViews: 1000,
      startDate: new Date().toISOString().split("T")[0],
    });

    const score = scoreCampaignMatch(user, campaign);
    expect(score).toBe(100);
  });

  it("returns 0 when nothing overlaps", () => {
    const user = makeUser({
      gameNiches: ["fps_competitive"],
      verifiedPlatforms: ["FACEBOOK"],
      contentTypes: ["scripted_voiceover"],
      reachTier: "sub_1k",
    });
    const campaign = makeCampaign({
      gameCategory: ["minecraft"],
      platforms: ["YOUTUBE"],
      type: "EXISTING_CONTENT",
      minViews: 100000,
      startDate: "2024-01-01", // old — no recency bonus
    });

    const score = scoreCampaignMatch(user, campaign);
    expect(score).toBe(0);
  });

  it("gives +30 for game niche overlap (case-insensitive)", () => {
    const user = makeUser({
      gameNiches: ["minecraft"],
      verifiedPlatforms: [],
      contentTypes: [],
      reachTier: "never_posted",
    });
    const campaign = makeCampaign({
      gameCategory: ["Minecraft"],
      platforms: ["INSTAGRAM"],
      type: "EXISTING_CONTENT",
      minViews: 999999,
      startDate: "2024-01-01",
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(30);
  });

  it("gives +25 for platform match", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: ["YOUTUBE"],
      contentTypes: [],
      reachTier: "never_posted",
    });
    const campaign = makeCampaign({
      gameCategory: ["fortnite"],
      platforms: ["YOUTUBE"],
      type: "EXISTING_CONTENT",
      minViews: 999999,
      startDate: "2024-01-01",
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(25);
  });

  it("gives +20 for content type match", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: ["gameplay_clips"],
      reachTier: "never_posted",
    });
    const campaign = makeCampaign({
      gameCategory: ["fortnite"],
      platforms: ["INSTAGRAM"],
      type: "GAMEPLAY",
      minViews: 999999,
      startDate: "2024-01-01",
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(20);
  });

  it("gives +15 for reach tier fit (user avg views >= minViews)", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: [],
      reachTier: "25k_100k", // avg ~60000
    });
    const campaign = makeCampaign({
      gameCategory: ["fortnite"],
      platforms: ["INSTAGRAM"],
      type: "EXISTING_CONTENT",
      minViews: 50000,
      startDate: "2024-01-01",
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(15);
  });

  it("does NOT give reach tier bonus if user is too small", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: [],
      reachTier: "sub_1k", // avg ~500
    });
    const campaign = makeCampaign({
      gameCategory: ["fortnite"],
      platforms: ["INSTAGRAM"],
      type: "EXISTING_CONTENT",
      minViews: 50000,
      startDate: "2024-01-01",
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(0);
  });

  it("gives +10 for recency (started within last 7 days)", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: [],
      reachTier: "never_posted",
    });
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const campaign = makeCampaign({
      gameCategory: ["fortnite"],
      platforms: ["INSTAGRAM"],
      type: "EXISTING_CONTENT",
      minViews: 999999,
      startDate: yesterday.toISOString().split("T")[0],
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(10);
  });

  it("does NOT give recency bonus for campaigns older than 7 days", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: [],
      reachTier: "never_posted",
    });
    const oldDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
    const campaign = makeCampaign({
      gameCategory: ["fortnite"],
      platforms: ["INSTAGRAM"],
      type: "EXISTING_CONTENT",
      minViews: 999999,
      startDate: oldDate.toISOString().split("T")[0],
    });

    expect(scoreCampaignMatch(user, campaign)).toBe(0);
  });

  it("handles exploratory content type matching multiple campaign types", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: ["exploratory"],
      reachTier: "never_posted",
    });

    const gameplayCampaign = makeCampaign({
      type: "GAMEPLAY",
      gameCategory: [],
      platforms: [],
      minViews: 999999,
      startDate: "2024-01-01",
    });
    const existingCampaign = makeCampaign({
      type: "EXISTING_CONTENT",
      gameCategory: [],
      platforms: [],
      minViews: 999999,
      startDate: "2024-01-01",
    });
    const lightCampaign = makeCampaign({
      type: "LIGHT_INTEGRATION",
      gameCategory: [],
      platforms: [],
      minViews: 999999,
      startDate: "2024-01-01",
    });
    const scriptedCampaign = makeCampaign({
      type: "SCRIPTED_VOICEOVER",
      gameCategory: [],
      platforms: [],
      minViews: 999999,
      startDate: "2024-01-01",
    });

    expect(scoreCampaignMatch(user, gameplayCampaign)).toBe(20);
    expect(scoreCampaignMatch(user, existingCampaign)).toBe(20);
    expect(scoreCampaignMatch(user, lightCampaign)).toBe(20);
    // exploratory does NOT map to SCRIPTED_VOICEOVER
    expect(scoreCampaignMatch(user, scriptedCampaign)).toBe(0);
  });
});

// ─── getRecommendedCampaigns ─────────────────────────────────

describe("getRecommendedCampaigns", () => {
  it("returns campaigns sorted by score descending", () => {
    const user = makeUser({
      gameNiches: ["minecraft"],
      verifiedPlatforms: ["TIKTOK"],
      contentTypes: ["gameplay_clips"],
    });

    const campaigns = [
      makeCampaign({
        id: "camp-low",
        gameCategory: ["fortnite"],
        platforms: ["INSTAGRAM"],
        type: "EXISTING_CONTENT",
        startDate: "2024-01-01",
      }),
      makeCampaign({
        id: "camp-high",
        gameCategory: ["minecraft"],
        platforms: ["TIKTOK"],
        type: "GAMEPLAY",
      }),
    ];

    const result = getRecommendedCampaigns(user, campaigns);
    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result[0].id).toBe("camp-high");
    expect(result[0].matchScore).toBeGreaterThan(0);

    // Should be sorted descending
    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].matchScore).toBeGreaterThanOrEqual(
        result[i].matchScore,
      );
    }
  });

  it("excludes campaigns that are not ACTIVE or ENDING_SOON", () => {
    const user = makeUser();
    const campaigns = [
      makeCampaign({
        id: "active",
        status: "ACTIVE",
        gameCategory: ["minecraft"],
      }),
      makeCampaign({
        id: "ended",
        status: "ENDED",
        gameCategory: ["minecraft"],
      }),
      makeCampaign({
        id: "draft",
        status: "DRAFT",
        gameCategory: ["minecraft"],
      }),
      makeCampaign({
        id: "paused",
        status: "PAUSED",
        gameCategory: ["minecraft"],
      }),
      makeCampaign({
        id: "ending",
        status: "ENDING_SOON",
        gameCategory: ["minecraft"],
      }),
    ];

    const result = getRecommendedCampaigns(user, campaigns);
    const ids = result.map((r) => r.id);

    expect(ids).toContain("active");
    expect(ids).toContain("ending");
    expect(ids).not.toContain("ended");
    expect(ids).not.toContain("draft");
    expect(ids).not.toContain("paused");
  });

  it("excludes campaigns with 0 match score", () => {
    const user = makeUser({
      gameNiches: [],
      verifiedPlatforms: [],
      contentTypes: [],
      reachTier: "never_posted",
    });

    const campaigns = [
      makeCampaign({
        gameCategory: ["fortnite"],
        platforms: ["INSTAGRAM"],
        type: "EXISTING_CONTENT",
        minViews: 999999,
        startDate: "2024-01-01",
      }),
    ];

    const result = getRecommendedCampaigns(user, campaigns);
    expect(result).toHaveLength(0);
  });

  it("respects the limit parameter", () => {
    const user = makeUser({ gameNiches: ["minecraft"] });

    const campaigns = Array.from({ length: 10 }, (_, i) =>
      makeCampaign({
        id: `camp-${i}`,
        slug: `campaign-${i}`,
        gameCategory: ["minecraft"],
      }),
    );

    const result = getRecommendedCampaigns(user, campaigns, 3);
    expect(result.length).toBeLessThanOrEqual(3);
  });

  it("defaults to limit of 5", () => {
    const user = makeUser({ gameNiches: ["minecraft"] });

    const campaigns = Array.from({ length: 10 }, (_, i) =>
      makeCampaign({
        id: `camp-${i}`,
        slug: `campaign-${i}`,
        gameCategory: ["minecraft"],
      }),
    );

    const result = getRecommendedCampaigns(user, campaigns);
    expect(result.length).toBeLessThanOrEqual(5);
  });

  it("returns empty array when no campaigns provided", () => {
    const user = makeUser();
    const result = getRecommendedCampaigns(user, []);
    expect(result).toEqual([]);
  });

  it("each result includes matchScore property", () => {
    const user = makeUser({ gameNiches: ["minecraft"] });
    const campaigns = [makeCampaign({ gameCategory: ["minecraft"] })];

    const result = getRecommendedCampaigns(user, campaigns);
    expect(result[0]).toHaveProperty("matchScore");
    expect(typeof result[0].matchScore).toBe("number");
    expect(result[0].matchScore).toBeGreaterThan(0);
    expect(result[0].matchScore).toBeLessThanOrEqual(100);
  });
});
