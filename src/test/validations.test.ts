import { describe, it, expect } from "vitest";
import {
  userRoleSchema,
  reachTierSchema,
  socialPlatformSchema,
  contentTypeSchema,
  gameNicheSchema,
  campaignTypeSchema,
  campaignGoalSchema,
  campaignStatusSchema,
  submissionStatusSchema,
  ticketStatusSchema,
  crmStatusSchema,
  onboardingSchema,
  submitVideoSchema,
  createTicketSchema,
  crmEntrySchema,
  profileUpdateSchema,
  withdrawalSchema,
  campaignCreateSchema,
} from "@/lib/validations";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function validOnboarding() {
  return {
    contentTypes: ["gameplay_clips"] as const,
    gameNiches: ["minecraft"] as const,
    devicePlatforms: ["pc"],
    socialLinks: { TIKTOK: "https://tiktok.com/@user" },
    reachTier: "sub_1k" as const,
    acquisitionSource: "YouTube",
  };
}

function validSubmitVideo() {
  return {
    campaignId: "550e8400-e29b-41d4-a716-446655440000",
    videoUrl: "https://www.tiktok.com/@user/video/123",
    platform: "TIKTOK" as const,
  };
}

function validTicket() {
  return {
    category: "payout_issue",
    subject: "Missing payout for March",
    message:
      "I submitted a clip two weeks ago and have not received my payout yet.",
  };
}

function validCrmEntry() {
  return {
    brandName: "Acme Games",
    contactName: "John Doe",
    contactEmail: "john@acmegames.com",
    brief: "Looking to run a Minecraft campaign for our new server launch.",
    status: "new" as const,
  };
}

function validProfileUpdate() {
  return {
    username: "cool_player_99",
    profilePublic: true,
    showEarnings: false,
    contentTypes: ["gameplay_clips", "scripted_voiceover"] as const,
    gameNiches: ["minecraft", "roblox"] as const,
    devicePlatforms: ["pc", "mobile"],
  };
}

function validCampaignCreate() {
  return {
    name: "Summer Minecraft Event",
    slug: "summer-minecraft-event",
    description: "Promote our new Minecraft server with gameplay clips",
    type: "GAMEPLAY" as const,
    goal: "PLAYER_ACQUISITION" as const,
    platforms: ["TIKTOK", "YOUTUBE"] as const,
    cpmRate: 5.0,
    totalDeposited: 1000,
    minViews: 100,
    maxPayPerClip: 50,
    maxSubmissionsPerDay: 3,
    gameCategory: ["minecraft"],
    requirements: ["Must show in-game footage"],
    hashtags: ["#minecraft", "#gaming"],
    ideaStarters: ["Show off our custom biomes"],
    minVideoLength: 30,
    captionInstructions: "Include the server IP in your caption",
    requireApplication: false,
    requireSound: false,
    requireDemographics: false,
    startDate: "2026-06-01",
    endDate: "2026-08-31",
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// Enum schemas
// ═════════════════════════════════════════════════════════════════════════════

describe("Enum schemas", () => {
  it("userRoleSchema accepts valid roles", () => {
    expect(userRoleSchema.parse("creator")).toBe("creator");
    expect(userRoleSchema.parse("campaign_owner")).toBe("campaign_owner");
    expect(userRoleSchema.parse("admin")).toBe("admin");
  });

  it("userRoleSchema rejects invalid values", () => {
    expect(() => userRoleSchema.parse("superadmin")).toThrow();
    expect(() => userRoleSchema.parse("")).toThrow();
    expect(() => userRoleSchema.parse(123)).toThrow();
  });

  it("reachTierSchema accepts all tiers", () => {
    const tiers = [
      "never_posted",
      "sub_1k",
      "1k_5k",
      "5k_25k",
      "25k_100k",
      "100k_500k",
      "500k_plus",
    ];
    for (const tier of tiers) {
      expect(reachTierSchema.parse(tier)).toBe(tier);
    }
  });

  it("reachTierSchema rejects invalid values", () => {
    expect(() => reachTierSchema.parse("1m_plus")).toThrow();
  });

  it("socialPlatformSchema accepts valid platforms", () => {
    expect(socialPlatformSchema.parse("TIKTOK")).toBe("TIKTOK");
    expect(socialPlatformSchema.parse("YOUTUBE")).toBe("YOUTUBE");
    expect(socialPlatformSchema.parse("INSTAGRAM")).toBe("INSTAGRAM");
    expect(socialPlatformSchema.parse("FACEBOOK")).toBe("FACEBOOK");
  });

  it("socialPlatformSchema rejects lowercase variants", () => {
    expect(() => socialPlatformSchema.parse("tiktok")).toThrow();
    expect(() => socialPlatformSchema.parse("youtube")).toThrow();
  });

  it("contentTypeSchema accepts valid types", () => {
    expect(contentTypeSchema.parse("gameplay_clips")).toBe("gameplay_clips");
    expect(contentTypeSchema.parse("exploratory")).toBe("exploratory");
  });

  it("gameNicheSchema accepts all niches including 'other'", () => {
    expect(gameNicheSchema.parse("minecraft")).toBe("minecraft");
    expect(gameNicheSchema.parse("other")).toBe("other");
  });

  it("campaignTypeSchema accepts valid types", () => {
    expect(campaignTypeSchema.parse("GAMEPLAY")).toBe("GAMEPLAY");
    expect(campaignTypeSchema.parse("LIGHT_INTEGRATION")).toBe(
      "LIGHT_INTEGRATION",
    );
  });

  it("campaignGoalSchema accepts valid goals", () => {
    expect(campaignGoalSchema.parse("PLAYER_ACQUISITION")).toBe(
      "PLAYER_ACQUISITION",
    );
    expect(campaignGoalSchema.parse("EVENT_HYPE")).toBe("EVENT_HYPE");
  });

  it("campaignStatusSchema accepts valid statuses", () => {
    const statuses = ["ACTIVE", "ENDING_SOON", "ENDED", "DRAFT", "PAUSED"];
    for (const s of statuses) {
      expect(campaignStatusSchema.parse(s)).toBe(s);
    }
  });

  it("submissionStatusSchema accepts valid statuses", () => {
    const statuses = ["PENDING", "APPROVED", "REJECTED", "FLAGGED"];
    for (const s of statuses) {
      expect(submissionStatusSchema.parse(s)).toBe(s);
    }
  });

  it("ticketStatusSchema accepts valid statuses", () => {
    const statuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
    for (const s of statuses) {
      expect(ticketStatusSchema.parse(s)).toBe(s);
    }
  });

  it("crmStatusSchema accepts valid statuses", () => {
    const statuses = ["new", "in_progress", "launched", "closed"];
    for (const s of statuses) {
      expect(crmStatusSchema.parse(s)).toBe(s);
    }
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// onboardingSchema
// ═════════════════════════════════════════════════════════════════════════════

describe("onboardingSchema", () => {
  it("passes with valid input", () => {
    const result = onboardingSchema.safeParse(validOnboarding());
    expect(result.success).toBe(true);
  });

  it("passes with empty socialLinks", () => {
    const input = { ...validOnboarding(), socialLinks: {} };
    expect(onboardingSchema.safeParse(input).success).toBe(true);
  });

  it("passes with multiple content types and game niches", () => {
    const input = {
      ...validOnboarding(),
      contentTypes: ["gameplay_clips", "scripted_voiceover"],
      gameNiches: ["minecraft", "roblox", "other"],
    };
    expect(onboardingSchema.safeParse(input).success).toBe(true);
  });

  it("fails when contentTypes is empty", () => {
    const input = { ...validOnboarding(), contentTypes: [] };
    const result = onboardingSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("fails when gameNiches is empty", () => {
    const input = { ...validOnboarding(), gameNiches: [] };
    expect(onboardingSchema.safeParse(input).success).toBe(false);
  });

  it("fails when devicePlatforms is empty", () => {
    const input = { ...validOnboarding(), devicePlatforms: [] };
    expect(onboardingSchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid contentType value", () => {
    const input = { ...validOnboarding(), contentTypes: ["invalid_type"] };
    expect(onboardingSchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid reachTier", () => {
    const input = { ...validOnboarding(), reachTier: "million_plus" };
    expect(onboardingSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty acquisitionSource", () => {
    const input = { ...validOnboarding(), acquisitionSource: "" };
    expect(onboardingSchema.safeParse(input).success).toBe(false);
  });

  it("fails with XSS in acquisitionSource (still accepts it as a string but would be sanitized downstream)", () => {
    // Zod validates shape, not XSS — but we can test the schema at least accepts the string
    // XSS sanitization is a rendering concern, not validation
    const input = {
      ...validOnboarding(),
      acquisitionSource: '<script>alert("xss")</script>',
    };
    // This passes schema validation — XSS prevention is a display layer concern
    expect(onboardingSchema.safeParse(input).success).toBe(true);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// submitVideoSchema
// ═════════════════════════════════════════════════════════════════════════════

describe("submitVideoSchema", () => {
  it("passes with valid input", () => {
    expect(submitVideoSchema.safeParse(validSubmitVideo()).success).toBe(true);
  });

  it("passes with https URL", () => {
    const input = {
      ...validSubmitVideo(),
      videoUrl: "https://youtube.com/watch?v=abc123",
    };
    expect(submitVideoSchema.safeParse(input).success).toBe(true);
  });

  it("passes with http URL", () => {
    const input = {
      ...validSubmitVideo(),
      videoUrl: "http://example.com/video",
    };
    expect(submitVideoSchema.safeParse(input).success).toBe(true);
  });

  it("fails with ftp URL", () => {
    const input = {
      ...validSubmitVideo(),
      videoUrl: "ftp://files.example.com/video.mp4",
    };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with javascript: URL", () => {
    const input = {
      ...validSubmitVideo(),
      videoUrl: "javascript:alert(1)",
    };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with data: URL", () => {
    const input = {
      ...validSubmitVideo(),
      videoUrl: "data:text/html,<script>alert(1)</script>",
    };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty videoUrl", () => {
    const input = { ...validSubmitVideo(), videoUrl: "" };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with non-URL string", () => {
    const input = { ...validSubmitVideo(), videoUrl: "not a url" };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid UUID campaignId", () => {
    const input = { ...validSubmitVideo(), campaignId: "not-a-uuid" };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty campaignId", () => {
    const input = { ...validSubmitVideo(), campaignId: "" };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid platform", () => {
    const input = { ...validSubmitVideo(), platform: "TWITTER" };
    expect(submitVideoSchema.safeParse(input).success).toBe(false);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// createTicketSchema
// ═════════════════════════════════════════════════════════════════════════════

describe("createTicketSchema", () => {
  it("passes with valid input", () => {
    expect(createTicketSchema.safeParse(validTicket()).success).toBe(true);
  });

  it("passes with subject at exactly 1 character", () => {
    const input = { ...validTicket(), subject: "A" };
    expect(createTicketSchema.safeParse(input).success).toBe(true);
  });

  it("passes with subject at exactly 200 characters", () => {
    const input = { ...validTicket(), subject: "A".repeat(200) };
    expect(createTicketSchema.safeParse(input).success).toBe(true);
  });

  it("fails with subject at 201 characters", () => {
    const input = { ...validTicket(), subject: "A".repeat(201) };
    expect(createTicketSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty subject", () => {
    const input = { ...validTicket(), subject: "" };
    expect(createTicketSchema.safeParse(input).success).toBe(false);
  });

  it("passes with message at exactly 1 character", () => {
    const input = { ...validTicket(), message: "X" };
    expect(createTicketSchema.safeParse(input).success).toBe(true);
  });

  it("passes with message at exactly 5000 characters", () => {
    const input = { ...validTicket(), message: "X".repeat(5000) };
    expect(createTicketSchema.safeParse(input).success).toBe(true);
  });

  it("fails with message at 5001 characters", () => {
    const input = { ...validTicket(), message: "X".repeat(5001) };
    expect(createTicketSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty message", () => {
    const input = { ...validTicket(), message: "" };
    expect(createTicketSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty category", () => {
    const input = { ...validTicket(), category: "" };
    expect(createTicketSchema.safeParse(input).success).toBe(false);
  });

  it("fails when category is missing", () => {
    const { category: _, ...rest } = validTicket();
    expect(createTicketSchema.safeParse(rest).success).toBe(false);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// crmEntrySchema
// ═════════════════════════════════════════════════════════════════════════════

describe("crmEntrySchema", () => {
  it("passes with valid input", () => {
    expect(crmEntrySchema.safeParse(validCrmEntry()).success).toBe(true);
  });

  it("passes with optional campaignId as valid UUID", () => {
    const input = {
      ...validCrmEntry(),
      campaignId: "550e8400-e29b-41d4-a716-446655440000",
    };
    expect(crmEntrySchema.safeParse(input).success).toBe(true);
  });

  it("passes without campaignId", () => {
    const input = validCrmEntry();
    delete (input as Record<string, unknown>).campaignId;
    expect(crmEntrySchema.safeParse(input).success).toBe(true);
  });

  it("fails with invalid email", () => {
    const input = { ...validCrmEntry(), contactEmail: "not-an-email" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with email missing @ sign", () => {
    const input = { ...validCrmEntry(), contactEmail: "john.acmegames.com" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with email missing domain", () => {
    const input = { ...validCrmEntry(), contactEmail: "john@" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty brandName", () => {
    const input = { ...validCrmEntry(), brandName: "" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty contactName", () => {
    const input = { ...validCrmEntry(), contactName: "" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty brief", () => {
    const input = { ...validCrmEntry(), brief: "" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid status", () => {
    const input = { ...validCrmEntry(), status: "archived" };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });

  it("fails with XSS in email field", () => {
    const input = {
      ...validCrmEntry(),
      contactEmail: '<script>alert("xss")</script>@evil.com',
    };
    expect(crmEntrySchema.safeParse(input).success).toBe(false);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// profileUpdateSchema
// ═════════════════════════════════════════════════════════════════════════════

describe("profileUpdateSchema", () => {
  it("passes with full valid input", () => {
    expect(profileUpdateSchema.safeParse(validProfileUpdate()).success).toBe(
      true,
    );
  });

  it("passes with only username (partial)", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "just_user" }).success,
    ).toBe(true);
  });

  it("passes with only booleans", () => {
    expect(
      profileUpdateSchema.safeParse({
        profilePublic: true,
        showEarnings: false,
      }).success,
    ).toBe(true);
  });

  it("passes with empty object (all fields optional)", () => {
    expect(profileUpdateSchema.safeParse({}).success).toBe(true);
  });

  it("passes with username at exactly 2 characters", () => {
    expect(profileUpdateSchema.safeParse({ username: "ab" }).success).toBe(
      true,
    );
  });

  it("passes with username at exactly 30 characters", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "a".repeat(30) }).success,
    ).toBe(true);
  });

  it("fails with username of 1 character", () => {
    expect(profileUpdateSchema.safeParse({ username: "a" }).success).toBe(
      false,
    );
  });

  it("fails with username of 31 characters", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "a".repeat(31) }).success,
    ).toBe(false);
  });

  it("fails with username containing spaces", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "cool player" }).success,
    ).toBe(false);
  });

  it("fails with username containing special characters", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "user@name!" }).success,
    ).toBe(false);
  });

  it("fails with username containing dots", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "user.name" }).success,
    ).toBe(false);
  });

  it("fails with username containing hyphens", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "user-name" }).success,
    ).toBe(false);
  });

  it("allows underscores in username", () => {
    expect(
      profileUpdateSchema.safeParse({ username: "cool_player_99" }).success,
    ).toBe(true);
  });

  it("fails with invalid contentType in array", () => {
    expect(
      profileUpdateSchema.safeParse({ contentTypes: ["not_valid"] }).success,
    ).toBe(false);
  });

  it("fails with invalid gameNiche in array", () => {
    expect(
      profileUpdateSchema.safeParse({ gameNiches: ["fortnite"] }).success,
    ).toBe(false);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// withdrawalSchema
// ═════════════════════════════════════════════════════════════════════════════

describe("withdrawalSchema", () => {
  it("passes with amount of exactly 10", () => {
    expect(withdrawalSchema.safeParse({ amount: 10 }).success).toBe(true);
  });

  it("passes with a large amount", () => {
    expect(withdrawalSchema.safeParse({ amount: 99999 }).success).toBe(true);
  });

  it("passes with decimal amount above 10", () => {
    expect(withdrawalSchema.safeParse({ amount: 10.01 }).success).toBe(true);
  });

  it("fails with amount below 10", () => {
    expect(withdrawalSchema.safeParse({ amount: 9.99 }).success).toBe(false);
  });

  it("fails with amount of 0", () => {
    expect(withdrawalSchema.safeParse({ amount: 0 }).success).toBe(false);
  });

  it("fails with negative amount", () => {
    expect(withdrawalSchema.safeParse({ amount: -50 }).success).toBe(false);
  });

  it("fails with non-number amount", () => {
    expect(withdrawalSchema.safeParse({ amount: "10" }).success).toBe(false);
  });

  it("fails when amount is missing", () => {
    expect(withdrawalSchema.safeParse({}).success).toBe(false);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// campaignCreateSchema
// ═════════════════════════════════════════════════════════════════════════════

describe("campaignCreateSchema", () => {
  it("passes with valid input", () => {
    expect(campaignCreateSchema.safeParse(validCampaignCreate()).success).toBe(
      true,
    );
  });

  it("passes with minimal required fields and defaults", () => {
    const minimal = {
      name: "Test",
      slug: "test",
      type: "GAMEPLAY",
      goal: "PLAYER_ACQUISITION",
      platforms: ["TIKTOK"],
      cpmRate: 1,
      startDate: "2026-01-01",
      endDate: "2026-12-31",
    };
    expect(campaignCreateSchema.safeParse(minimal).success).toBe(true);
  });

  it("fails when name is empty", () => {
    const input = { ...validCampaignCreate(), name: "" };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid slug (uppercase)", () => {
    const input = { ...validCampaignCreate(), slug: "Bad-Slug" };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails with invalid slug (spaces)", () => {
    const input = { ...validCampaignCreate(), slug: "bad slug" };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("passes with valid slug (lowercase with hyphens)", () => {
    const input = { ...validCampaignCreate(), slug: "my-cool-campaign-2026" };
    expect(campaignCreateSchema.safeParse(input).success).toBe(true);
  });

  it("fails with invalid campaign type", () => {
    const input = { ...validCampaignCreate(), type: "SPONSORSHIP" };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails with empty platforms array", () => {
    const input = { ...validCampaignCreate(), platforms: [] };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails with cpmRate of 0", () => {
    const input = { ...validCampaignCreate(), cpmRate: 0 };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails with negative cpmRate", () => {
    const input = { ...validCampaignCreate(), cpmRate: -5 };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails when endDate is before startDate", () => {
    const input = {
      ...validCampaignCreate(),
      startDate: "2026-12-01",
      endDate: "2026-01-01",
    };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails when endDate equals startDate", () => {
    const input = {
      ...validCampaignCreate(),
      startDate: "2026-06-01",
      endDate: "2026-06-01",
    };
    expect(campaignCreateSchema.safeParse(input).success).toBe(false);
  });

  it("fails with missing startDate", () => {
    const { startDate: _, ...rest } = validCampaignCreate();
    expect(campaignCreateSchema.safeParse(rest).success).toBe(false);
  });

  it("fails with missing endDate", () => {
    const { endDate: _, ...rest } = validCampaignCreate();
    expect(campaignCreateSchema.safeParse(rest).success).toBe(false);
  });
});
