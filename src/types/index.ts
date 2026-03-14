// ─── Mock data types matching Prisma schema for frontend use ─────────────────

export type Campaign = {
  id: string;
  name: string;
  slug: string;
  description: string;
  type:
    | "GAMEPLAY"
    | "EXISTING_CONTENT"
    | "SCRIPTED_VOICEOVER"
    | "LIGHT_INTEGRATION";
  goal:
    | "UGC_PLAYER_ACQUISITION"
    | "PC_PLAYER_ACQUISITION"
    | "YOUTUBE_VIEWS"
    | "BRAND_AWARENESS"
    | "EVENT_LAUNCH_HYPE";
  status:
    | "DRAFT"
    | "PENDING_DEPOSIT"
    | "ACTIVE"
    | "ENDING_SOON"
    | "ENDED"
    | "PAUSED";
  ownerId: string;
  ownerName: string;
  ownerLogo?: string;
  thumbnail?: string;
  startDate: string;
  endDate: string;
  platforms: SocialPlatform[];
  totalDeposited: number;
  platformFee: number;
  creatorBudget: number;
  totalPaidOut: number;
  cpmRate: number;
  minViewThreshold: number;
  maxPayoutPerClip?: number;
  maxSubmissionsPerDay: number;
  gameCategories: string[];
  language?: string;
  requireApplication: boolean;
  requireSound: boolean;
  requireDemographics: boolean;
  soundUrl?: string;
  minTrustTier?: string;
  minVideoLength?: number;
  videoAgeWindowDays: number;
  requirements: string[];
  captionInstructions?: string;
  requiredHashtags: string[];
  ideaStarters: string[];
  bonusPrizeAmount?: number;
  bonusPrizeDesc?: string;
  totalViews: number;
  totalCreators: number;
  contentLinks: ContentLink[];
  faqItems: FaqItem[];
};

export type ContentLink = {
  id: string;
  linkType: string;
  label: string;
  url: string;
  sortOrder: number;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
};

export type SocialPlatform = "TIKTOK" | "YOUTUBE" | "INSTAGRAM" | "FACEBOOK";

export type SubmissionStatus =
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "FLAGGED";

export type Submission = {
  id: string;
  campaignId: string;
  campaignName: string;
  userId: string;
  videoUrl: string;
  platform: SocialPlatform;
  status: SubmissionStatus;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  rejectionCustom?: string;
  viewCount: number;
  estimatedEarnings: number;
  paidOut: number;
  flaggedAt?: string;
  flagReason?: string;
};

export type CreatorProfile = {
  id: string;
  username: string;
  image?: string;
  bio?: string;
  approvalRate: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  contentTypes: string[];
  gameNiches: string[];
  verifiedPlatforms: SocialPlatform[];
  lifetimeEarnings: number;
  lifetimeViews: number;
  memberSince: string;
  showEarnings: boolean;
  profilePublic: boolean;
  topClips: TopClip[];
};

export type TopClip = {
  id: string;
  platform: SocialPlatform;
  videoUrl: string;
  thumbnail?: string;
  viewCount: number;
  estimatedEarnings: number;
  creatorUsername: string;
  postedAt: string;
};

export type PayoutRecord = {
  id: string;
  amount: number;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
  completedAt?: string;
};

export type SupportCategory =
  | "submission_rejected"
  | "views_not_updating"
  | "payout_issue"
  | "account_verification"
  | "viewbot_flag"
  | "campaign_question"
  | "technical_bug"
  | "feature_request"
  | "other";

export type OnboardingStep = 1 | 2 | 3 | 4 | 5 | 6;

export type OnboardingData = {
  contentTypes: string[];
  gameNiches: string[];
  devicePlatforms: string[];
  socialLinks: {
    tiktok?: string;
    instagram?: string;
    youtube?: string;
    facebook?: string;
  };
  reachTier: string;
  acquisitionSource: string;
};

// ─── Marketplace / Licensing Types ────────────────────────────────────────────

export type LicenseTier = "standard" | "premium" | "exclusive";

export type License = {
  id: string;
  submissionId: string;
  buyerId: string;
  sellerId: string;
  tier: LicenseTier;
  price: number;
  platformFee: number;
  creatorPayout: number;
  status: "pending" | "active" | "expired" | "revoked";
  createdAt: string;
  expiresAt?: string;
};

export type MarketplaceListing = {
  id: string;
  submissionId: string;
  creatorId: string;
  creatorUsername: string;
  title: string;
  thumbnailUrl?: string;
  videoUrl: string;
  gameName: string;
  platform: string;
  views: number;
  availableTiers: LicenseTier[];
  isExclusive: boolean;
};
