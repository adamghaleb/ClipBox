/**
 * Zod validation schemas for ClipBox store actions.
 *
 * Each schema mirrors the exact payload shape expected by the
 * corresponding Zustand action in src/lib/supabase/db.ts.
 */
import { z } from "zod";

// ─── Enum schemas ────────────────────────────────────────────────────────────

export const userRoleSchema = z.enum(["creator", "campaign_owner", "admin"]);

export const reachTierSchema = z.enum([
  "never_posted",
  "sub_1k",
  "1k_5k",
  "5k_25k",
  "25k_100k",
  "100k_500k",
  "500k_plus",
]);

export const socialPlatformSchema = z.enum([
  "TIKTOK",
  "YOUTUBE",
  "INSTAGRAM",
  "FACEBOOK",
]);

export const contentTypeSchema = z.enum([
  "gameplay_clips",
  "existing_content_clips",
  "scripted_voiceover",
  "exploratory",
]);

export const gameNicheSchema = z.enum([
  "minecraft",
  "roblox",
  "ugc_sandbox",
  "fps_competitive",
  "pc_singleplayer",
  "social_party_games",
  "youtube_content",
  "other",
]);

export const campaignTypeSchema = z.enum([
  "GAMEPLAY",
  "EXISTING_CONTENT",
  "SCRIPTED_VOICEOVER",
  "LIGHT_INTEGRATION",
]);

export const campaignGoalSchema = z.enum([
  "PLAYER_ACQUISITION",
  "YOUTUBE_VIEWS",
  "BRAND_AWARENESS",
  "EVENT_HYPE",
]);

export const campaignStatusSchema = z.enum([
  "ACTIVE",
  "ENDING_SOON",
  "ENDED",
  "DRAFT",
  "PAUSED",
]);

export const submissionStatusSchema = z.enum([
  "PENDING",
  "APPROVED",
  "REJECTED",
  "FLAGGED",
]);

export const ticketStatusSchema = z.enum([
  "OPEN",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
]);

export const crmStatusSchema = z.enum([
  "new",
  "in_progress",
  "launched",
  "closed",
]);

// ─── Action payload schemas ──────────────────────────────────────────────────

/** completeOnboarding(data) */
export const onboardingSchema = z.object({
  contentTypes: z
    .array(contentTypeSchema)
    .min(1, "Select at least one content type"),
  gameNiches: z.array(gameNicheSchema).min(1, "Select at least one game niche"),
  devicePlatforms: z
    .array(z.string().min(1).max(50))
    .min(1, "Select at least one device platform"),
  socialLinks: z
    .object({
      TIKTOK: z.string().url().optional(),
      YOUTUBE: z.string().url().optional(),
      INSTAGRAM: z.string().url().optional(),
      FACEBOOK: z.string().url().optional(),
    })
    .partial()
    .default({}),
  reachTier: reachTierSchema,
  acquisitionSource: z
    .string()
    .min(1, "Acquisition source is required")
    .max(200),
});

/** submitVideo(data) — videoUrl must be http or https */
export const submitVideoSchema = z.object({
  campaignId: z.string().uuid("Invalid campaign ID"),
  videoUrl: z
    .string()
    .url("Must be a valid URL")
    .refine(
      (url) => {
        try {
          const parsed = new URL(url);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "URL must use http or https protocol" },
    ),
  platform: socialPlatformSchema,
});

/** createTicket(data) */
export const createTicketSchema = z.object({
  category: z.string().min(1, "Category is required").max(100),
  subject: z
    .string()
    .min(1, "Subject is required")
    .max(200, "Subject must be 200 characters or less"),
  message: z
    .string()
    .min(1, "Message is required")
    .max(5000, "Message must be 5,000 characters or less"),
});

/** createCrmEntry(data) — matches Omit<CrmEntry, "id" | "createdAt"> */
export const crmEntrySchema = z.object({
  brandName: z.string().min(1, "Brand name is required").max(200),
  contactName: z.string().min(1, "Contact name is required").max(200),
  contactEmail: z.string().email("Invalid email address"),
  brief: z.string().min(1, "Brief is required").max(5000),
  status: crmStatusSchema,
  campaignId: z.string().uuid().optional(),
});

/** updateProfile(data) — partial, only safe fields */
export const profileUpdateSchema = z
  .object({
    username: z
      .string()
      .min(2, "Username must be at least 2 characters")
      .max(30, "Username must be 30 characters or less")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores",
      ),
    profilePublic: z.boolean(),
    showEarnings: z.boolean(),
    contentTypes: z.array(contentTypeSchema),
    gameNiches: z.array(gameNicheSchema),
    devicePlatforms: z.array(z.string().min(1).max(50)),
  })
  .partial();

/** requestWithdrawal(amount) */
export const withdrawalSchema = z.object({
  amount: z.number().min(10, "Minimum withdrawal is $10"),
});

/** Campaign creation — validates all campaign fields for the create flow */
export const campaignCreateSchema = z
  .object({
    name: z
      .string()
      .min(1, "Campaign name is required")
      .max(200, "Campaign name must be 200 characters or less"),
    slug: z
      .string()
      .min(1, "Slug is required")
      .max(100)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be lowercase alphanumeric with hyphens",
      ),
    description: z.string().max(5000).default(""),
    type: campaignTypeSchema,
    goal: campaignGoalSchema,
    platforms: z
      .array(socialPlatformSchema)
      .min(1, "Select at least one platform"),
    cpmRate: z.number().min(0.01, "CPM rate must be positive"),
    totalDeposited: z.number().min(0).default(0),
    minViews: z.number().int().min(0).default(0),
    maxPayPerClip: z.number().min(0).default(0),
    maxSubmissionsPerDay: z.number().int().min(1).max(100).default(3),
    gameCategory: z.array(z.string().min(1).max(100)).default([]),
    requirements: z.array(z.string().max(500)).default([]),
    hashtags: z.array(z.string().max(100)).default([]),
    ideaStarters: z.array(z.string().max(500)).default([]),
    minVideoLength: z.number().int().min(0).default(0),
    captionInstructions: z.string().max(2000).default(""),
    requireApplication: z.boolean().default(false),
    requireSound: z.boolean().default(false),
    requireDemographics: z.boolean().default(false),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
  })
  .refine(
    (data) => {
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      return end > start;
    },
    {
      message: "End date must be after start date",
      path: ["endDate"],
    },
  );

// ─── Inferred types ──────────────────────────────────────────────────────────

export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type SubmitVideoInput = z.infer<typeof submitVideoSchema>;
export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type CrmEntryInput = z.infer<typeof crmEntrySchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type WithdrawalInput = z.infer<typeof withdrawalSchema>;
export type CampaignCreateInput = z.infer<typeof campaignCreateSchema>;
