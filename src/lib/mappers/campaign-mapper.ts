import type {
  Campaign as StoreCampaign,
  Submission as StoreSubmission,
} from "@/lib/supabase/db";
import type {
  Campaign as UICampaign,
  Submission as UISubmission,
} from "@/types";

// ─── Constants ──────────────────────────────────────────────

/** Platform fee percentage applied to total deposited */
export const PLATFORM_FEE_RATE = 0.2;

/** Creator budget percentage (1 - platform fee) */
export const CREATOR_BUDGET_RATE = 1 - PLATFORM_FEE_RATE;

/** Default video age window in days when not specified */
export const DEFAULT_VIDEO_AGE_WINDOW_DAYS = 14;

// ─── Goal mapping ───────────────────────────────────────────

const GOAL_MAP: Record<string, UICampaign["goal"]> = {
  PLAYER_ACQUISITION: "UGC_PLAYER_ACQUISITION",
  EVENT_HYPE: "EVENT_LAUNCH_HYPE",
};

function mapGoal(storeGoal: string): UICampaign["goal"] {
  return GOAL_MAP[storeGoal] ?? (storeGoal as UICampaign["goal"]);
}

// ─── Campaign mapper ────────────────────────────────────────

export function mapStoreCampaignToUI(campaign: StoreCampaign): UICampaign {
  return {
    id: campaign.id,
    name: campaign.name,
    slug: campaign.slug,
    description: campaign.description,
    type: campaign.type,
    goal: mapGoal(campaign.goal),
    status: campaign.status,
    ownerId: "",
    ownerName: campaign.ownerName,
    ownerLogo: campaign.ownerLogo,
    thumbnail: campaign.thumbnail,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    platforms: campaign.platforms,
    totalDeposited: campaign.totalDeposited,
    platformFee: campaign.totalDeposited * PLATFORM_FEE_RATE,
    creatorBudget: campaign.totalDeposited * CREATOR_BUDGET_RATE,
    totalPaidOut: campaign.totalPaidOut,
    cpmRate: campaign.cpmRate,
    minViewThreshold: campaign.minViews,
    maxPayoutPerClip: campaign.maxPayPerClip,
    maxSubmissionsPerDay: campaign.maxSubmissionsPerDay,
    gameCategories: campaign.gameCategory,
    requireApplication: campaign.requireApplication,
    requireSound: campaign.requireSound,
    requireDemographics: campaign.requireDemographics,
    videoAgeWindowDays: DEFAULT_VIDEO_AGE_WINDOW_DAYS,
    requirements: campaign.requirements,
    captionInstructions: campaign.captionInstructions,
    requiredHashtags: campaign.hashtags,
    ideaStarters: campaign.ideaStarters,
    bonusPrizeAmount: campaign.bonusPrize?.amount,
    bonusPrizeDesc: campaign.bonusPrize?.description,
    totalViews: campaign.totalViews,
    totalCreators: campaign.totalCreators,
    contentLinks: campaign.contentLinks.map((cl, i) => ({
      id: `cl_${i}`,
      linkType: cl.type.toLowerCase().replace(/\s/g, "_"),
      label: cl.label,
      url: cl.url,
      sortOrder: i,
    })),
    faqItems: campaign.faq.map((f, i) => ({
      id: `faq_${i}`,
      question: f.question,
      answer: f.answer,
      sortOrder: i,
    })),
  };
}

// ─── Submission mapper ──────────────────────────────────────

export function mapStoreSubmissionToUI(
  submission: StoreSubmission,
): UISubmission {
  return {
    id: submission.id,
    campaignId: submission.campaignId,
    campaignName: submission.campaignName,
    userId: submission.userId,
    videoUrl: submission.videoUrl,
    platform: submission.platform,
    status:
      submission.status === "PENDING"
        ? "PENDING_REVIEW"
        : (submission.status as UISubmission["status"]),
    createdAt: submission.submittedAt,
    reviewedAt: submission.reviewedAt,
    rejectionReason: submission.rejectionReason,
    flagReason: submission.flagReason,
    viewCount: submission.views,
    estimatedEarnings: submission.estimatedEarnings,
    paidOut:
      submission.status === "APPROVED" ? submission.estimatedEarnings : 0,
  };
}

// ─── Campaign stats helper ──────────────────────────────────

export type CampaignStats = {
  views: number;
  earnings: number;
  count: number;
};

export function calculateCampaignStats(
  submissions: StoreSubmission[],
  campaignId: string,
): CampaignStats {
  const subs = submissions.filter((s) => s.campaignId === campaignId);
  return {
    views: subs.reduce((sum, s) => sum + s.views, 0),
    earnings: subs.reduce((sum, s) => sum + s.estimatedEarnings, 0),
    count: subs.length,
  };
}
