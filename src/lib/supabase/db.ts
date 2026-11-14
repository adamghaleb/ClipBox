/**
 * ClipBox — Supabase-backed Zustand store
 * Drop-in replacement for the mock-db store. Same API shape,
 * real Supabase persistence underneath.
 */
import { create } from "zustand";
import { createClient } from "./client";
import { withSupabaseRetry } from "@/lib/retry";
import { logError } from "@/lib/logger";
import { logAuditEvent } from "@/lib/audit";
import {
  calculateRank,
  calculateStreak,
  checkBadgeEligibility,
} from "@/lib/gamification";
import type { BadgeId } from "@/lib/gamification";
import { useToastStore } from "@/hooks/use-toast";

// Helper to show toasts from outside React components
function toast(type: "success" | "error", message: string) {
  useToastStore.getState().addToast(type, message);
}

// Module-level client — reused across all store actions
let _supabase: ReturnType<typeof createClient> | null = null;
function getClient() {
  if (!_supabase) _supabase = createClient();
  return _supabase;
}

// ─── Types (identical to mock-db) ──────────────────────────

export type UserRole = "creator" | "campaign_owner" | "admin";
export type ReachTier =
  | "never_posted"
  | "sub_1k"
  | "1k_5k"
  | "5k_25k"
  | "25k_100k"
  | "100k_500k"
  | "500k_plus";

export type SocialPlatform = "TIKTOK" | "YOUTUBE" | "INSTAGRAM" | "FACEBOOK";

export type ContentType =
  | "gameplay_clips"
  | "existing_content_clips"
  | "scripted_voiceover"
  | "exploratory";

export type GameNiche =
  | "minecraft"
  | "roblox"
  | "ugc_sandbox"
  | "fps_competitive"
  | "pc_singleplayer"
  | "social_party_games"
  | "youtube_content"
  | "other";

export type CampaignType =
  "GAMEPLAY" | "EXISTING_CONTENT" | "SCRIPTED_VOICEOVER" | "LIGHT_INTEGRATION";
export type CampaignGoal =
  "PLAYER_ACQUISITION" | "YOUTUBE_VIEWS" | "BRAND_AWARENESS" | "EVENT_HYPE";
export type CampaignStatus =
  "ACTIVE" | "ENDING_SOON" | "ENDED" | "DRAFT" | "PAUSED";

export type SubmissionStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "FLAGGED" | "ADMIN_APPROVED";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";

// ─── Entities ──────────────────────────────────────────────

export type User = {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  avatarUrl?: string;
  onboardingCompleted: boolean;
  contentTypes: ContentType[];
  gameNiches: GameNiche[];
  devicePlatforms: string[];
  reachTier: ReachTier;
  acquisitionSource: string;
  verifiedPlatforms: SocialPlatform[];
  socialLinks: Partial<Record<SocialPlatform, string>>;
  approvalRate: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  availableBalance: number;
  pendingBalance: number;
  lifetimeEarnings: number;
  stripeConnected: boolean;
  profilePublic: boolean;
  showEarnings: boolean;
  joinDate: string;
  status: "active" | "suspended";
  flags: number;
  steamId?: string;
  steamProfile?: {
    displayName: string;
    avatarUrl: string;
    gameCount: number;
    hoursPlayed: number;
  };
  discordId?: string;
  discordUsername?: string;
  verifiedGamer: boolean;
  referralCode: string;
  referredBy?: string;
  referralCount: number;
  referralEarnings: number;
  xp: number;
  rank: string;
  badges: string[];
  streak: number;
  lastSubmissionDate?: string;
};

export type Campaign = {
  id: string;
  slug: string;
  name: string;
  description: string;
  type: CampaignType;
  goal: CampaignGoal;
  status: CampaignStatus;
  ownerName: string;
  ownerLogo?: string;
  thumbnail?: string;
  platforms: SocialPlatform[];
  cpmRate: number;
  totalDeposited: number;
  totalPaidOut: number;
  totalViews: number;
  totalCreators: number;
  totalSubmissions: number;
  approvalRate: number;
  minViews: number;
  maxPayPerClip: number;
  maxSubmissionsPerDay: number;
  gameCategory: string[];
  requirements: string[];
  hashtags: string[];
  ideaStarters: string[];
  contentLinks: { type: string; label: string; url: string }[];
  faq: { question: string; answer: string }[];
  minVideoLength: number;
  captionInstructions: string;
  requireApplication: boolean;
  requireSound: boolean;
  requireDemographics: boolean;
  bonusPrize?: { amount: number; description: string };
  startDate: string;
  endDate: string;
  createdAt: string;
};

export type Submission = {
  id: string;
  campaignId: string;
  campaignName: string;
  userId: string;
  username: string;
  videoUrl: string;
  platform: SocialPlatform;
  status: SubmissionStatus;
  views: number;
  estimatedEarnings: number;
  rejectionReason?: string;
  flagReason?: string;
  revisionNotes?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
};

export type CampaignMember = {
  campaignId: string;
  userId: string;
  joinedAt: string;
  status: "active" | "applied" | "rejected";
};

export type Payout = {
  id: string;
  userId: string;
  amount: number;
  method: string;
  status: "completed" | "pending" | "failed";
  createdAt: string;
};

export type SupportTicket = {
  id: string;
  userId: string;
  username: string;
  category: string;
  subject: string;
  message: string;
  status: TicketStatus;
  messages: { sender: "user" | "support"; text: string; timestamp: string }[];
  createdAt: string;
};

export type CrmEntry = {
  id: string;
  brandName: string;
  contactName: string;
  contactEmail: string;
  brief: string;
  status: "new" | "in_progress" | "launched" | "closed";
  campaignId?: string;
  createdAt: string;
};

export type Notification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  userId: string;
  username: string;
  action: string;
  targetType: "submission" | "campaign" | "user" | "payout" | "ticket";
  targetId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type CreatorAnalytics = {
  viewsByDay: { date: string; views: number }[];
  earningsByDay: { date: string; earnings: number; campaignName: string }[];
  platformBreakdown: {
    platform: SocialPlatform;
    views: number;
    earnings: number;
    count: number;
  }[];
  bestClips: Submission[];
  currentMonthViews: number;
  previousMonthViews: number;
  currentMonthEarnings: number;
  previousMonthEarnings: number;
};

export type ProfileUpdatePayload = Partial<
  Pick<
    User,
    | "username"
    | "profilePublic"
    | "showEarnings"
    | "contentTypes"
    | "gameNiches"
    | "devicePlatforms"
  >
>;

export type LeaderboardEntry = {
  id: string;
  username: string;
  avatarUrl?: string;
  xp: number;
  rank: string;
  position: number;
  value: number;
};

// ─── Explore / Feed Types ────────────────────────────────

export type ExploreSortMode = "all" | "trending" | "newest" | "most_viewed";

export type GamingReaction =
  "GG" | "Clutch" | "Insane" | "Clean" | "Cracked" | "Goated";

export const GAMING_REACTIONS: GamingReaction[] = [
  "GG",
  "Clutch",
  "Insane",
  "Clean",
  "Cracked",
  "Goated",
];

export type ExploreClip = {
  id: string;
  campaignId: string;
  campaignName: string;
  gameName: string;
  creatorUsername: string;
  videoUrl: string;
  thumbnailUrl?: string;
  platform: SocialPlatform;
  viewCount: number;
  reactions: Partial<Record<GamingReaction, number>>;
  createdAt: string;
};

// ─── Challenge Types ─────────────────────────────────────

export type ChallengeType =
  "submit_clips" | "earn_views" | "earn_approval" | "streak";

export type ChallengeStatus = "active" | "completed" | "expired";

export type Challenge = {
  id: string;
  title: string;
  description: string;
  type: ChallengeType;
  status: ChallengeStatus;
  target: number;
  rewardXp: number;
  gameFilter?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
};

export type ChallengeProgress = {
  challengeId: string;
  userId: string;
  progress: number;
  completed: boolean;
  completedAt?: string;
};

// ─── Row → Entity mappers ─────────────────────────────────

function profileToUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    email: row.email as string,
    username: row.username as string,
    role: row.role as UserRole,
    avatarUrl: (row.avatar_url as string) || undefined,
    onboardingCompleted: row.onboarding_completed as boolean,
    contentTypes: (row.content_types as ContentType[]) || [],
    gameNiches: (row.game_niches as GameNiche[]) || [],
    devicePlatforms: (row.device_platforms as string[]) || [],
    reachTier: row.reach_tier as ReachTier,
    acquisitionSource: (row.acquisition_source as string) || "",
    verifiedPlatforms: (row.verified_platforms as SocialPlatform[]) || [],
    socialLinks:
      (row.social_links as Partial<Record<SocialPlatform, string>>) || {},
    approvalRate: Number(row.approval_rate) || 0,
    totalSubmissions: (row.total_submissions as number) || 0,
    approvedSubmissions: (row.approved_submissions as number) || 0,
    availableBalance: Number(row.available_balance) || 0,
    pendingBalance: Number(row.pending_balance) || 0,
    lifetimeEarnings: Number(row.lifetime_earnings) || 0,
    stripeConnected: row.stripe_connected as boolean,
    profilePublic: row.profile_public as boolean,
    showEarnings: row.show_earnings as boolean,
    joinDate: row.join_date
      ? new Date(row.join_date as string).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    status: row.status as "active" | "suspended",
    flags: (row.flags as number) || 0,
    steamId: (row.steam_id as string) || undefined,
    steamProfile:
      (row.steam_profile as {
        displayName: string;
        avatarUrl: string;
        gameCount: number;
        hoursPlayed: number;
      }) || undefined,
    discordId: (row.discord_id as string) || undefined,
    discordUsername: (row.discord_username as string) || undefined,
    verifiedGamer: (row.verified_gamer as boolean) || false,
    referralCode: (row.referral_code as string) || "",
    referredBy: (row.referred_by as string) || undefined,
    referralCount: (row.referral_count as number) || 0,
    referralEarnings: Number(row.referral_earnings) || 0,
    xp: (row.xp as number) || 0,
    rank: (row.rank as string) || "Rookie",
    badges: (row.badges as string[]) || [],
    streak: (row.streak as number) || 0,
    lastSubmissionDate: (row.last_submission_date as string) || undefined,
  };
}

function campaignRowToEntity(row: Record<string, unknown>): Campaign {
  return {
    id: row.id as string,
    slug: row.slug as string,
    name: row.name as string,
    description: (row.description as string) || "",
    type: row.type as CampaignType,
    goal: row.goal as CampaignGoal,
    status: row.status as CampaignStatus,
    ownerName: row.owner_name as string,
    ownerLogo: (row.owner_logo as string) || undefined,
    thumbnail: (row.thumbnail as string) || undefined,
    platforms: (row.platforms as SocialPlatform[]) || [],
    cpmRate: Number(row.cpm_rate) || 0,
    totalDeposited: Number(row.total_deposited) || 0,
    totalPaidOut: Number(row.total_paid_out) || 0,
    totalViews: Number(row.total_views) || 0,
    totalCreators: (row.total_creators as number) || 0,
    totalSubmissions: (row.total_submissions as number) || 0,
    approvalRate: Number(row.approval_rate) || 0,
    minViews: (row.min_views as number) || 0,
    maxPayPerClip: Number(row.max_pay_per_clip) || 0,
    maxSubmissionsPerDay: (row.max_submissions_per_day as number) || 3,
    gameCategory: (row.game_category as string[]) || [],
    requirements: (row.requirements as string[]) || [],
    hashtags: (row.hashtags as string[]) || [],
    ideaStarters: (row.idea_starters as string[]) || [],
    contentLinks:
      (row.content_links as { type: string; label: string; url: string }[]) ||
      [],
    faq: (row.faq as { question: string; answer: string }[]) || [],
    minVideoLength: (row.min_video_length as number) || 0,
    captionInstructions: (row.caption_instructions as string) || "",
    requireApplication: row.require_application as boolean,
    requireSound: row.require_sound as boolean,
    requireDemographics: row.require_demographics as boolean,
    bonusPrize:
      (row.bonus_prize as { amount: number; description: string }) || undefined,
    startDate: row.start_date
      ? new Date(row.start_date as string).toISOString().split("T")[0]
      : "",
    endDate: row.end_date
      ? new Date(row.end_date as string).toISOString().split("T")[0]
      : "",
    createdAt: row.created_at
      ? new Date(row.created_at as string).toISOString().split("T")[0]
      : "",
  };
}

function submissionRowToEntity(row: Record<string, unknown>): Submission {
  return {
    id: row.id as string,
    campaignId: row.campaign_id as string,
    campaignName: row.campaign_name as string,
    userId: row.user_id as string,
    username: row.username as string,
    videoUrl: row.video_url as string,
    platform: row.platform as SocialPlatform,
    status: row.status as SubmissionStatus,
    views: Number(row.views) || 0,
    estimatedEarnings: Number(row.estimated_earnings) || 0,
    rejectionReason: (row.rejection_reason as string) || undefined,
    flagReason: (row.flag_reason as string) || undefined,
    revisionNotes: (row.revision_notes as string) || undefined,
    submittedAt: row.submitted_at as string,
    reviewedAt: (row.reviewed_at as string) || undefined,
    reviewedBy: (row.reviewed_by as string) || undefined,
  };
}

function memberRowToEntity(row: Record<string, unknown>): CampaignMember {
  return {
    campaignId: row.campaign_id as string,
    userId: row.user_id as string,
    joinedAt: row.joined_at as string,
    status: row.status as "active" | "applied" | "rejected",
  };
}

function payoutRowToEntity(row: Record<string, unknown>): Payout {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    amount: Number(row.amount),
    method: row.method as string,
    status: row.status as "completed" | "pending" | "failed",
    createdAt: row.created_at as string,
  };
}

function ticketRowToEntity(row: Record<string, unknown>): SupportTicket {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    username: row.username as string,
    category: row.category as string,
    subject: row.subject as string,
    message: row.message as string,
    status: row.status as TicketStatus,
    messages:
      (row.messages as {
        sender: "user" | "support";
        text: string;
        timestamp: string;
      }[]) || [],
    createdAt: row.created_at as string,
  };
}

function crmRowToEntity(row: Record<string, unknown>): CrmEntry {
  return {
    id: row.id as string,
    brandName: row.brand_name as string,
    contactName: row.contact_name as string,
    contactEmail: row.contact_email as string,
    brief: (row.brief as string) || "",
    status: row.status as CrmEntry["status"],
    campaignId: (row.campaign_id as string) || undefined,
    createdAt: row.created_at as string,
  };
}

function notificationRowToEntity(row: Record<string, unknown>): Notification {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    title: row.title as string,
    message: row.message as string,
    read: row.read as boolean,
    createdAt: row.created_at as string,
  };
}

function auditLogRowToEntity(row: Record<string, unknown>): AuditLog {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    username: row.username as string,
    action: row.action as string,
    targetType: row.target_type as AuditLog["targetType"],
    targetId: row.target_id as string,
    metadata: (row.metadata as Record<string, unknown>) || {},
    createdAt: row.created_at as string,
  };
}

// ─── Safe profile fields ──────────────────────────────────

const SAFE_PROFILE_FIELDS: (keyof ProfileUpdatePayload)[] = [
  "username",
  "profilePublic",
  "showEarnings",
  "contentTypes",
  "gameNiches",
  "devicePlatforms",
];

function sanitizeProfileUpdate(data: Partial<User>): ProfileUpdatePayload {
  const clean: Record<string, unknown> = {};
  for (const key of SAFE_PROFILE_FIELDS) {
    if (key in data) {
      clean[key] = data[key];
    }
  }
  return clean as ProfileUpdatePayload;
}

// Map camelCase profile fields to snake_case DB columns
function profilePayloadToRow(
  data: ProfileUpdatePayload,
): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (data.username !== undefined) row.username = data.username;
  if (data.profilePublic !== undefined) row.profile_public = data.profilePublic;
  if (data.showEarnings !== undefined) row.show_earnings = data.showEarnings;
  if (data.contentTypes !== undefined) row.content_types = data.contentTypes;
  if (data.gameNiches !== undefined) row.game_niches = data.gameNiches;
  if (data.devicePlatforms !== undefined)
    row.device_platforms = data.devicePlatforms;
  return row;
}

// ─── Pagination Constants ─────────────────────────────────

const PAGE_SIZE = 50;

// ─── Store Interface ──────────────────────────────────────

type DBState = {
  // Hydration flag
  hydrated: boolean;

  // Current session
  currentUser: User | null;
  isAuthenticated: boolean;

  // Data
  users: User[];
  campaigns: Campaign[];
  submissions: Submission[];
  campaignMembers: CampaignMember[];
  payouts: Payout[];
  tickets: SupportTicket[];
  crmEntries: CrmEntry[];
  notifications: Notification[];
  creatorAnalytics: CreatorAnalytics | null;

  // Pagination metadata
  submissionsTotalCount: number;
  submissionsHasMore: boolean;
  campaignsTotalCount: number;
  campaignsHasMore: boolean;

  // Hydration
  hydrate: () => Promise<void>;

  // Pagination — load next page of data
  loadMoreSubmissions: () => Promise<void>;
  loadMoreCampaigns: () => Promise<void>;

  // Auth (handled by Supabase Auth — these are kept for compatibility)
  login: (email: string, role?: UserRole) => void;
  logout: () => Promise<void>;
  register: (email: string, username: string) => void;

  // Onboarding
  completeOnboarding: (data: {
    contentTypes: ContentType[];
    gameNiches: GameNiche[];
    devicePlatforms: string[];
    socialLinks: Partial<Record<SocialPlatform, string>>;
    reachTier: ReachTier;
    acquisitionSource: string;
  }) => Promise<void>;

  // Campaigns
  joinCampaign: (campaignId: string) => Promise<void>;
  leaveCampaign: (campaignId: string) => void;
  applyCampaign: (campaignId: string) => Promise<void>;
  isJoined: (campaignId: string) => boolean;
  getCampaign: (id: string) => Campaign | undefined;

  // Submissions
  submitVideo: (data: {
    campaignId: string;
    videoUrl: string;
    platform: SocialPlatform;
  }) => Promise<void>;
  removeSubmission: (id: string) => void;
  getUserSubmissions: () => Submission[];
  approveSubmission: (id: string) => Promise<void>;
  rejectSubmission: (id: string, reason: string) => Promise<void>;
  flagSubmission: (id: string, reason: string) => Promise<void>;

  // Payouts
  requestWithdrawal: (amount: number) => Promise<void>;
  getUserPayouts: () => Payout[];

  // Profile
  updateProfile: (data: ProfileUpdatePayload) => Promise<void>;
  verifyPlatform: (platform: SocialPlatform, url: string) => Promise<void>;

  // Support
  createTicket: (data: {
    category: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  replyToTicket: (ticketId: string, message: string) => Promise<void>;
  getUserTickets: () => SupportTicket[];

  // CRM
  createCrmEntry: (data: Omit<CrmEntry, "id" | "createdAt">) => Promise<void>;
  updateCrmStatus: (
    id: string,
    status: CrmEntry["status"],
    campaignId?: string,
  ) => Promise<void>;

  // Campaign Management (owner)
  updateCampaign: (
    id: string,
    data: Partial<
      Pick<Campaign, "description" | "requirements" | "faq" | "contentLinks">
    >,
  ) => Promise<void>;
  pauseCampaign: (id: string) => Promise<void>;
  resumeCampaign: (id: string) => Promise<void>;
  archiveCampaign: (id: string) => Promise<void>;

  // Brand Approvals (admin)
  approveBrand: (userId: string) => Promise<void>;
  rejectBrand: (userId: string) => Promise<void>;

  // Admin
  updateUserStatus: (
    userId: string,
    status: "active" | "suspended",
  ) => Promise<void>;
  getAllPendingSubmissions: () => Submission[];
  getAllFlaggedSubmissions: () => Submission[];
  bulkApproveSubmissions: (ids: string[]) => Promise<void>;
  bulkRejectSubmissions: (ids: string[], reason: string) => Promise<void>;

  // Notifications
  addNotification: (title: string, message: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;

  // Creator Analytics
  fetchCreatorAnalytics: (
    userId: string,
    dateRange?: { start: string; end: string },
  ) => Promise<void>;

  // Owner Review (brand review workflow)
  ownerReviewQueue: Submission[];
  fetchOwnerReviewQueue: (campaignId: string) => Promise<void>;
  ownerApproveSubmission: (submissionId: string) => Promise<void>;
  ownerRequestRevision: (submissionId: string, notes: string) => Promise<void>;
  ownerRejectSubmission: (
    submissionId: string,
    reason: string,
  ) => Promise<void>;

  // Audit Logging
  auditLogs: AuditLog[];
  fetchAuditLogs: (filters?: {
    action?: string;
    userId?: string;
    targetType?: string;
    startDate?: string;
    endDate?: string;
  }) => Promise<void>;

  // Steam/Discord Integration (#35)
  linkSteamAccount: (
    userId: string,
    steamId: string,
    steamProfile: {
      displayName: string;
      avatarUrl: string;
      gameCount: number;
      hoursPlayed: number;
    },
  ) => Promise<void>;
  linkDiscordAccount: (
    userId: string,
    discordId: string,
    discordUsername: string,
  ) => Promise<void>;
  unlinkPlatform: (
    userId: string,
    platform: "steam" | "discord",
  ) => Promise<void>;

  // Referral System (#38)
  applyReferralCode: (userId: string, code: string) => Promise<void>;
  processReferralBonus: (
    referrerId: string,
    refereeId: string,
  ) => Promise<void>;
  fetchReferralStats: (
    userId: string,
  ) => Promise<{ referralCount: number; referralEarnings: number }>;

  // Gamification (#27, #28)
  awardXp: (userId: string, amount: number) => Promise<void>;
  updateStreak: (userId: string) => Promise<void>;
  checkAndAwardBadges: (userId: string) => Promise<void>;
  fetchLeaderboard: (
    period: "weekly" | "monthly" | "all_time",
    sortBy: "views" | "earnings" | "xp",
  ) => Promise<LeaderboardEntry[]>;

  // Explore / Feed
  exploreClips: ExploreClip[];
  exploreLoading: boolean;
  exploreHasMore: boolean;
  exploreSortMode: ExploreSortMode;
  exploreSearchQuery: string;
  setExploreSortMode: (mode: ExploreSortMode) => void;
  setExploreSearchQuery: (query: string) => void;
  fetchExploreClips: (reset?: boolean) => Promise<void>;
  addReaction: (clipId: string, reaction: GamingReaction) => void;

  // Challenges
  challenges: Challenge[];
  challengeProgress: ChallengeProgress[];
  fetchChallenges: () => Promise<void>;
  fetchChallengeProgress: (userId: string) => Promise<void>;
  createChallenge: (
    data: Omit<Challenge, "id" | "status" | "createdAt">,
  ) => Promise<void>;
  updateChallenge: (id: string, data: Partial<Challenge>) => Promise<void>;
  deleteChallenge: (id: string) => Promise<void>;
};

// ─── Helper ───────────────────────────────────────────────

function now() {
  return new Date().toISOString();
}

// ─── Store ────────────────────────────────────────────────

export const useDB = create<DBState>((set, get) => ({
  hydrated: false,

  // Session
  currentUser: null,
  isAuthenticated: false,

  // Data
  users: [],
  campaigns: [],
  submissions: [],
  campaignMembers: [],
  payouts: [],
  tickets: [],
  crmEntries: [],
  notifications: [],
  creatorAnalytics: null,
  ownerReviewQueue: [],
  auditLogs: [],

  // Pagination metadata
  submissionsTotalCount: 0,
  submissionsHasMore: false,
  campaignsTotalCount: 0,
  campaignsHasMore: false,

  // Explore / Feed
  exploreClips: [],
  exploreLoading: false,
  exploreHasMore: true,
  exploreSortMode: "all" as ExploreSortMode,
  exploreSearchQuery: "",

  // Challenges
  challenges: [],
  challengeProgress: [],

  // ── Hydrate ──
  hydrate: async () => {
    const supabase = getClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      set({
        hydrated: true,
        currentUser: null,
        isAuthenticated: false,
        campaigns: [],
        submissions: [],
        campaignMembers: [],
        payouts: [],
        tickets: [],
        crmEntries: [],
        notifications: [],
      });
      return;
    }

    // Fetch profile first to determine role for scoped queries
    const profile = await withSupabaseRetry(async () =>
      supabase.from("profiles").select("*").eq("id", authUser.id).single(),
    ).catch(() => null);

    const currentUser = profile
      ? profileToUser(profile as Record<string, unknown>)
      : authUser.is_anonymous
        ? ({
            id: authUser.id,
            email: "guest@clipbox.local",
            username: "Guest",
            role: "creator" as UserRole,
            onboardingCompleted: true,
            contentTypes: [],
            gameNiches: [],
            devicePlatforms: [],
            reachTier: "never_posted" as ReachTier,
            acquisitionSource: "",
            verifiedPlatforms: [],
            socialLinks: {},
            approvalRate: 0,
            totalSubmissions: 0,
            approvedSubmissions: 0,
            availableBalance: 0,
            pendingBalance: 0,
            lifetimeEarnings: 0,
            stripeConnected: false,
            profilePublic: false,
            showEarnings: false,
            joinDate: new Date().toISOString(),
            status: "active" as const,
            flags: 0,
            verifiedGamer: false,
            referralCode: "",
            referralCount: 0,
            referralEarnings: 0,
            xp: 0,
            rank: "Rookie",
            badges: [],
            streak: 0,
          } satisfies User)
        : null;

    const isAdmin = currentUser?.role === "admin";

    // Build scoped queries based on role (paginated -- first PAGE_SIZE rows)
    const submissionsQuery = isAdmin
      ? supabase
          .from("submissions")
          .select("*", { count: "exact" })
          .order("submitted_at", { ascending: false })
          .range(0, PAGE_SIZE - 1)
      : supabase
          .from("submissions")
          .select("*", { count: "exact" })
          .eq("user_id", authUser.id)
          .order("submitted_at", { ascending: false })
          .range(0, PAGE_SIZE - 1);

    const membersQuery = isAdmin
      ? supabase.from("campaign_members").select("*")
      : supabase
          .from("campaign_members")
          .select("*")
          .eq("user_id", authUser.id);

    const payoutsQuery = isAdmin
      ? supabase
          .from("payouts")
          .select("*")
          .order("created_at", { ascending: false })
      : supabase
          .from("payouts")
          .select("*")
          .eq("user_id", authUser.id)
          .order("created_at", { ascending: false });

    const ticketsQuery = isAdmin
      ? supabase
          .from("support_tickets")
          .select("*")
          .order("created_at", { ascending: false })
      : supabase
          .from("support_tickets")
          .select("*")
          .eq("user_id", authUser.id)
          .order("created_at", { ascending: false });

    // Fetch remaining data in parallel (with retry on server errors)
    // campaignsResult and submissionsResult carry { data, count } for pagination
    const [
      campaignsResult,
      submissionsResult,
      membersData,
      payoutsData,
      ticketsData,
      crmData,
      notifsData,
      usersData,
    ] = await Promise.all([
      withSupabaseRetry(async () =>
        supabase
          .from("campaigns")
          .select("*", { count: "exact" })
          .order("created_at", { ascending: false })
          .range(0, PAGE_SIZE - 1),
      ).catch(() => ({ data: [], count: 0 })),
      withSupabaseRetry(async () => submissionsQuery).catch(() => ({
        data: [],
        count: 0,
      })),
      withSupabaseRetry(async () => membersQuery).catch(() => []),
      withSupabaseRetry(async () => payoutsQuery).catch(() => []),
      withSupabaseRetry(async () => ticketsQuery).catch(() => []),
      // CRM only for admins
      isAdmin
        ? withSupabaseRetry(async () =>
            supabase
              .from("crm_entries")
              .select("*")
              .order("created_at", { ascending: false }),
          ).catch(() => [])
        : Promise.resolve([]),
      withSupabaseRetry(async () =>
        supabase
          .from("notifications")
          .select("*")
          .eq("user_id", authUser.id)
          .order("created_at", { ascending: false }),
      ).catch(() => []),
      // All profiles only for admins (non-sensitive fields for others via RLS)
      isAdmin
        ? withSupabaseRetry(async () =>
            supabase.from("profiles").select("*"),
          ).catch(() => [])
        : Promise.resolve([]),
    ]);

    // Extract data + counts from paginated results
    type PaginatedRes = { data?: unknown[]; count?: number };
    const cRaw = campaignsResult as PaginatedRes;
    const sRaw = submissionsResult as PaginatedRes;
    const campaignsRows = (
      Array.isArray(cRaw) ? cRaw : (cRaw?.data ?? [])
    ) as Record<string, unknown>[];
    const campaignsTotal = Array.isArray(cRaw)
      ? campaignsRows.length
      : (cRaw?.count ?? campaignsRows.length);
    const submissionsRows = (
      Array.isArray(sRaw) ? sRaw : (sRaw?.data ?? [])
    ) as Record<string, unknown>[];
    const submissionsTotal = Array.isArray(sRaw)
      ? submissionsRows.length
      : (sRaw?.count ?? submissionsRows.length);

    set({
      hydrated: true,
      currentUser,
      isAuthenticated: !!currentUser,
      users: ((usersData as Record<string, unknown>[]) || []).map((r) =>
        profileToUser(r),
      ),
      campaigns: campaignsRows.map((r) => campaignRowToEntity(r)),
      campaignsTotalCount: campaignsTotal,
      campaignsHasMore: campaignsRows.length >= PAGE_SIZE,
      submissions: submissionsRows.map((r) => submissionRowToEntity(r)),
      submissionsTotalCount: submissionsTotal,
      submissionsHasMore: submissionsRows.length >= PAGE_SIZE,
      campaignMembers: ((membersData as Record<string, unknown>[]) || []).map(
        (r) => memberRowToEntity(r),
      ),
      payouts: ((payoutsData as Record<string, unknown>[]) || []).map((r) =>
        payoutRowToEntity(r),
      ),
      tickets: ((ticketsData as Record<string, unknown>[]) || []).map((r) =>
        ticketRowToEntity(r),
      ),
      crmEntries: ((crmData as Record<string, unknown>[]) || []).map((r) =>
        crmRowToEntity(r),
      ),
      notifications: ((notifsData as Record<string, unknown>[]) || []).map(
        (r) => notificationRowToEntity(r),
      ),
    });
  },

  // ── Load More (pagination) ──
  loadMoreSubmissions: async () => {
    const supabase = getClient();
    const { currentUser, submissions, submissionsHasMore } = get();
    if (!currentUser || !submissionsHasMore) return;
    const isAdmin = currentUser.role === "admin";
    const from = submissions.length;
    const to = from + PAGE_SIZE - 1;

    try {
      const query = isAdmin
        ? supabase
            .from("submissions")
            .select("*", { count: "exact" })
            .order("submitted_at", { ascending: false })
            .range(from, to)
        : supabase
            .from("submissions")
            .select("*", { count: "exact" })
            .eq("user_id", currentUser.id)
            .order("submitted_at", { ascending: false })
            .range(from, to);

      const result = await withSupabaseRetry(async () => query);
      type PaginatedRes = { data?: unknown[]; count?: number };
      const raw = result as PaginatedRes;
      const rows = (Array.isArray(raw) ? raw : (raw?.data ?? [])) as Record<
        string,
        unknown
      >[];
      const total = Array.isArray(raw)
        ? submissions.length + rows.length
        : (raw?.count ?? submissions.length + rows.length);

      set((s) => ({
        submissions: [
          ...s.submissions,
          ...rows.map((r) => submissionRowToEntity(r)),
        ],
        submissionsTotalCount: total,
        submissionsHasMore: rows.length >= PAGE_SIZE,
      }));
    } catch (err) {
      logError("loadMoreSubmissions", err);
    }
  },

  loadMoreCampaigns: async () => {
    const supabase = getClient();
    const { campaigns, campaignsHasMore } = get();
    if (!campaignsHasMore) return;
    const from = campaigns.length;
    const to = from + PAGE_SIZE - 1;

    try {
      const result = await withSupabaseRetry(async () =>
        supabase
          .from("campaigns")
          .select("*", { count: "exact" })
          .order("created_at", { ascending: false })
          .range(from, to),
      );
      type PaginatedRes = { data?: unknown[]; count?: number };
      const raw = result as PaginatedRes;
      const rows = (Array.isArray(raw) ? raw : (raw?.data ?? [])) as Record<
        string,
        unknown
      >[];
      const total = Array.isArray(raw)
        ? campaigns.length + rows.length
        : (raw?.count ?? campaigns.length + rows.length);

      set((s) => ({
        campaigns: [...s.campaigns, ...rows.map((r) => campaignRowToEntity(r))],
        campaignsTotalCount: total,
        campaignsHasMore: rows.length >= PAGE_SIZE,
      }));
    } catch (err) {
      logError("loadMoreCampaigns", err);
    }
  },

  // ── Auth (no-ops — Supabase Auth handles login/register/logout) ──
  login: () => {
    // Auth is now handled by Supabase Auth pages. This is a no-op shim.
  },

  logout: async () => {
    const supabase = getClient();
    await supabase.auth.signOut();
    set({
      currentUser: null,
      isAuthenticated: false,
      hydrated: true,
      submissions: [],
      campaignMembers: [],
      payouts: [],
      tickets: [],
      notifications: [],
    });
  },

  register: () => {
    // Auth is now handled by Supabase Auth pages. This is a no-op shim.
  },

  // ── Onboarding ──
  completeOnboarding: async (data) => {
    const { currentUser } = get();
    if (!currentUser) return;

    // Optimistic update
    const updated = { ...currentUser, ...data, onboardingCompleted: true };
    set((s) => ({
      currentUser: updated,
      users: s.users.map((u) => (u.id === updated.id ? updated : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            onboarding_completed: true,
            content_types: data.contentTypes,
            game_niches: data.gameNiches,
            device_platforms: data.devicePlatforms,
            social_links: data.socialLinks,
            reach_tier: data.reachTier,
            acquisition_source: data.acquisitionSource,
          })
          .eq("id", currentUser.id),
      );
      toast("success", "Onboarding complete! Welcome to ClipBox.");
    } catch (err) {
      set((s) => ({
        currentUser,
        users: s.users.map((u) => (u.id === currentUser.id ? currentUser : u)),
      }));
      toast("error", "Failed to save onboarding. Please try again.");
      logError("completeOnboarding", err);
    }
  },

  // ── Campaigns ──
  joinCampaign: async (campaignId) => {
    const { currentUser, campaignMembers } = get();
    if (!currentUser) return;
    const already = campaignMembers.find(
      (m) => m.campaignId === campaignId && m.userId === currentUser.id,
    );
    if (already) return;

    const newMember: CampaignMember = {
      campaignId,
      userId: currentUser.id,
      joinedAt: now(),
      status: "active",
    };

    // Optimistic
    set({ campaignMembers: [...campaignMembers, newMember] });

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("campaign_members").insert({
          campaign_id: campaignId,
          user_id: currentUser.id,
          status: "active",
        }),
      );
      toast("success", "You joined the campaign!");
    } catch (err) {
      set({
        campaignMembers: campaignMembers.filter(
          (m) => !(m.campaignId === campaignId && m.userId === currentUser.id),
        ),
      });
      toast("error", "Failed to join campaign. Please try again.");
      logError("joinCampaign", err);
    }
  },

  leaveCampaign: (campaignId) => {
    const { currentUser, campaignMembers } = get();
    if (!currentUser) return;

    const member = campaignMembers.find(
      (m) => m.campaignId === campaignId && m.userId === currentUser.id,
    );
    if (!member) return;

    // Soft-delete: remove from local state immediately
    set({
      campaignMembers: campaignMembers.filter(
        (m) => !(m.campaignId === campaignId && m.userId === currentUser.id),
      ),
    });

    // Show undo toast. Actual DB deletion happens after the undo window expires.
    const UNDO_WINDOW = 5000;
    let undone = false;

    useToastStore.getState().addToast("info", "You left the campaign.", {
      action: {
        label: "Undo",
        onClick: () => {
          undone = true;
          // Restore the membership
          set((s) => ({
            campaignMembers: [...s.campaignMembers, member],
          }));
        },
      },
      duration: UNDO_WINDOW,
    });

    // After undo window, persist the deletion to Supabase
    setTimeout(async () => {
      if (undone) return;
      const supabase = getClient();
      try {
        await withSupabaseRetry(async () =>
          supabase
            .from("campaign_members")
            .delete()
            .eq("campaign_id", campaignId)
            .eq("user_id", currentUser.id),
        );
      } catch (err) {
        // Revert on failure
        set((s) => ({
          campaignMembers: [...s.campaignMembers, member],
        }));
        toast("error", "Failed to leave campaign. Please try again.");
        logError("leaveCampaign", err);
      }
    }, UNDO_WINDOW + 200);
  },

  applyCampaign: async (campaignId) => {
    const { currentUser, campaignMembers } = get();
    if (!currentUser) return;
    const already = campaignMembers.find(
      (m) => m.campaignId === campaignId && m.userId === currentUser.id,
    );
    if (already) return;

    const newMember: CampaignMember = {
      campaignId,
      userId: currentUser.id,
      joinedAt: now(),
      status: "applied",
    };

    set({ campaignMembers: [...campaignMembers, newMember] });

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("campaign_members").insert({
          campaign_id: campaignId,
          user_id: currentUser.id,
          status: "applied",
        }),
      );
      toast(
        "success",
        "Application submitted! You'll be notified when reviewed.",
      );
    } catch (err) {
      set({ campaignMembers });
      toast("error", "Failed to apply to campaign. Please try again.");
      logError("applyCampaign", err);
    }
  },

  isJoined: (campaignId) => {
    const { currentUser, campaignMembers } = get();
    if (!currentUser) return false;
    return campaignMembers.some(
      (m) =>
        m.campaignId === campaignId &&
        m.userId === currentUser.id &&
        m.status === "active",
    );
  },

  getCampaign: (id) => {
    return get().campaigns.find((c) => c.id === id || c.slug === id);
  },

  // ── Campaign Management (owner) ──
  updateCampaign: async (id, data) => {
    const campaign = get().campaigns.find((c) => c.id === id);
    if (!campaign) return;

    const updated = { ...campaign, ...data };

    // Optimistic update
    set((s) => ({
      campaigns: s.campaigns.map((c) => (c.id === id ? updated : c)),
    }));

    const supabase = getClient();
    const row: Record<string, unknown> = {};
    if (data.description !== undefined) row.description = data.description;
    if (data.requirements !== undefined) row.requirements = data.requirements;
    if (data.faq !== undefined) row.faq = data.faq;
    if (data.contentLinks !== undefined) row.content_links = data.contentLinks;

    try {
      await withSupabaseRetry(async () =>
        supabase.from("campaigns").update(row).eq("id", id),
      );
      toast("success", "Campaign updated.");
    } catch (err) {
      // Revert
      set((s) => ({
        campaigns: s.campaigns.map((c) => (c.id === id ? campaign : c)),
      }));
      toast("error", "Failed to update campaign. Please try again.");
      logError("updateCampaign", err);
    }
  },

  pauseCampaign: async (id) => {
    const campaign = get().campaigns.find((c) => c.id === id);
    if (!campaign) return;

    set((s) => ({
      campaigns: s.campaigns.map((c) =>
        c.id === id ? { ...c, status: "PAUSED" as const } : c,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("campaigns").update({ status: "PAUSED" }).eq("id", id),
      );
      toast("success", "Campaign paused.");
      const { currentUser } = get();
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action: "campaign.paused",
          targetType: "campaign",
          targetId: id,
          metadata: { campaignName: campaign.name },
        });
      }
    } catch (err) {
      set((s) => ({
        campaigns: s.campaigns.map((c) => (c.id === id ? campaign : c)),
      }));
      toast("error", "Failed to pause campaign. Please try again.");
      logError("pauseCampaign", err);
    }
  },

  resumeCampaign: async (id) => {
    const campaign = get().campaigns.find((c) => c.id === id);
    if (!campaign) return;

    set((s) => ({
      campaigns: s.campaigns.map((c) =>
        c.id === id ? { ...c, status: "ACTIVE" as const } : c,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("campaigns").update({ status: "ACTIVE" }).eq("id", id),
      );
      toast("success", "Campaign resumed.");
      const { currentUser } = get();
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action: "campaign.resumed",
          targetType: "campaign",
          targetId: id,
          metadata: { campaignName: campaign.name },
        });
      }
    } catch (err) {
      set((s) => ({
        campaigns: s.campaigns.map((c) => (c.id === id ? campaign : c)),
      }));
      toast("error", "Failed to resume campaign. Please try again.");
      logError("resumeCampaign", err);
    }
  },

  archiveCampaign: async (id) => {
    const campaign = get().campaigns.find((c) => c.id === id);
    if (!campaign) return;

    set((s) => ({
      campaigns: s.campaigns.map((c) =>
        c.id === id ? { ...c, status: "ENDED" as const } : c,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("campaigns").update({ status: "ENDED" }).eq("id", id),
      );
      toast("success", "Campaign archived.");
      const { currentUser } = get();
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action: "campaign.archived",
          targetType: "campaign",
          targetId: id,
          metadata: { campaignName: campaign.name },
        });
      }
    } catch (err) {
      set((s) => ({
        campaigns: s.campaigns.map((c) => (c.id === id ? campaign : c)),
      }));
      toast("error", "Failed to archive campaign. Please try again.");
      logError("archiveCampaign", err);
    }
  },

  // ── Brand Approvals (admin) ──
  approveBrand: async (userId) => {
    const user = get().users.find((u) => u.id === userId);
    if (!user) return;

    // Optimistic update — set role to campaign_owner and remove pending flag
    set((s) => ({
      users: s.users.map((u) =>
        u.id === userId ? { ...u, role: "campaign_owner" as const } : u,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({ role: "campaign_owner", pending_brand: false })
          .eq("id", userId),
      );
      toast("success", "Brand approved. User is now a campaign owner.");
    } catch (err) {
      set((s) => ({
        users: s.users.map((u) => (u.id === userId ? user : u)),
      }));
      toast("error", "Failed to approve brand. Please try again.");
      logError("approveBrand", err);
    }
  },

  rejectBrand: async (userId) => {
    const user = get().users.find((u) => u.id === userId);
    if (!user) return;

    set((s) => ({
      users: s.users.map((u) =>
        u.id === userId ? { ...u, role: "creator" as const } : u,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({ pending_brand: false })
          .eq("id", userId),
      );
      toast("success", "Brand application rejected.");
    } catch (err) {
      set((s) => ({
        users: s.users.map((u) => (u.id === userId ? user : u)),
      }));
      toast("error", "Failed to reject brand. Please try again.");
      logError("rejectBrand", err);
    }
  },

  // ── Submissions ──
  submitVideo: async ({ campaignId, videoUrl, platform }) => {
    const { currentUser, campaigns } = get();
    if (!currentUser) return;
    // Server-side URL validation — only allow http(s) protocols
    try {
      const parsed = new URL(videoUrl);
      if (!["http:", "https:"].includes(parsed.protocol)) return;
    } catch {
      return;
    }
    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;

    const tempId = `temp_${Date.now()}`;
    const sub: Submission = {
      id: tempId,
      campaignId,
      campaignName: campaign.name,
      userId: currentUser.id,
      username: currentUser.username,
      videoUrl,
      platform,
      status: "PENDING",
      views: 0,
      estimatedEarnings: 0,
      submittedAt: now(),
    };

    // Optimistic
    set((s) => ({
      submissions: [sub, ...s.submissions],
      currentUser: s.currentUser
        ? {
            ...s.currentUser,
            totalSubmissions: s.currentUser.totalSubmissions + 1,
          }
        : null,
    }));

    const supabase = getClient();
    try {
      const data = await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .insert({
            campaign_id: campaignId,
            user_id: currentUser.id,
            campaign_name: campaign.name,
            username: currentUser.username,
            video_url: videoUrl,
            platform,
            status: "PENDING",
          })
          .select()
          .single(),
      );

      // Replace temp ID with real one
      if (data) {
        set((s) => ({
          submissions: s.submissions.map((sub) =>
            sub.id === tempId
              ? submissionRowToEntity(data as Record<string, unknown>)
              : sub,
          ),
        }));
      }

      // Update profile submission count in DB
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            total_submissions: currentUser.totalSubmissions + 1,
          })
          .eq("id", currentUser.id),
      ).catch(() => {});

      toast("success", "Video submitted successfully!");
    } catch (err) {
      // Revert
      set((s) => ({
        submissions: s.submissions.filter((sub) => sub.id !== tempId),
        currentUser: s.currentUser
          ? {
              ...s.currentUser,
              totalSubmissions: s.currentUser.totalSubmissions - 1,
            }
          : null,
      }));
      toast("error", "Failed to submit video. Please try again.");
      logError("submitVideo", err);
    }
  },

  removeSubmission: (id) => {
    const submission = get().submissions.find((s) => s.id === id);
    if (!submission) return;

    // Soft-delete: remove from local state immediately
    set((s) => ({
      submissions: s.submissions.filter((sub) => sub.id !== id),
    }));

    const UNDO_WINDOW = 5000;
    let undone = false;

    useToastStore.getState().addToast("info", "Submission removed.", {
      action: {
        label: "Undo",
        onClick: () => {
          undone = true;
          set((s) => ({
            submissions: [submission, ...s.submissions],
          }));
        },
      },
      duration: UNDO_WINDOW,
    });

    // Persist deletion after undo window
    setTimeout(async () => {
      if (undone) return;
      const supabase = getClient();
      try {
        await withSupabaseRetry(async () =>
          supabase.from("submissions").delete().eq("id", id),
        );
      } catch (err) {
        // Revert on failure
        set((s) => ({
          submissions: [submission, ...s.submissions],
        }));
        toast("error", "Failed to remove submission. Please try again.");
        logError("removeSubmission", err);
      }
    }, UNDO_WINDOW + 200);
  },

  getUserSubmissions: () => {
    const { currentUser, submissions } = get();
    if (!currentUser) return [];
    return submissions.filter((s) => s.userId === currentUser.id);
  },

  approveSubmission: async (id) => {
    const { currentUser } = get();
    const sub = get().submissions.find((s) => s.id === id);
    if (!sub) return;

    // Admin approval sends to brand review (ADMIN_APPROVED), not final APPROVED
    set((s) => ({
      submissions: s.submissions.map((s) =>
        s.id === id
          ? {
              ...s,
              status: "ADMIN_APPROVED" as SubmissionStatus,
              reviewedAt: now(),
              reviewedBy: currentUser?.id,
            }
          : s,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .update({
            status: "ADMIN_APPROVED",
            reviewed_at: now(),
            reviewed_by: currentUser?.id,
          })
          .eq("id", id),
      );
      toast("success", "Submission approved — sent to brand review.");
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action: "submission.admin_approved",
          targetType: "submission",
          targetId: id,
          metadata: { campaignId: sub.campaignId },
        });
      }
    } catch (error) {
      toast("error", "Failed to approve submission. Please try again.");
      logError("approveSubmission", error);
    }
  },

  rejectSubmission: async (id, reason) => {
    const { currentUser } = get();

    set((s) => ({
      submissions: s.submissions.map((sub) =>
        sub.id === id
          ? {
              ...sub,
              status: "REJECTED" as const,
              rejectionReason: reason,
              estimatedEarnings: 0,
              reviewedAt: now(),
              reviewedBy: currentUser?.id,
            }
          : sub,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .update({
            status: "REJECTED",
            rejection_reason: reason,
            estimated_earnings: 0,
            reviewed_at: now(),
            reviewed_by: currentUser?.id,
          })
          .eq("id", id),
      );
      toast("success", "Submission rejected.");
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action: "submission.rejected",
          targetType: "submission",
          targetId: id,
          metadata: { reason },
        });
      }
      // Trigger notification
      get().addNotification(
        "Submission rejected",
        reason ? "Reason: " + reason : "Your submission was not approved.",
      );
    } catch (err) {
      toast("error", "Failed to reject submission. Please try again.");
      logError("rejectSubmission", err);
    }
  },

  flagSubmission: async (id, reason) => {
    set((s) => ({
      submissions: s.submissions.map((sub) =>
        sub.id === id
          ? { ...sub, status: "FLAGGED" as const, flagReason: reason }
          : sub,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .update({
            status: "FLAGGED",
            flag_reason: reason,
          })
          .eq("id", id),
      );
      toast("success", "Submission flagged for review.");
      const { currentUser } = get();
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action: "submission.flagged",
          targetType: "submission",
          targetId: id,
          metadata: { reason },
        });
      }
    } catch (err) {
      toast("error", "Failed to flag submission. Please try again.");
      logError("flagSubmission", err);
    }
  },

  // ── Payouts ──
  requestWithdrawal: async (amount) => {
    const { currentUser } = get();
    if (!currentUser || amount > currentUser.availableBalance || amount < 10)
      return;

    // Optimistic UI update
    const tempId = `temp_${Date.now()}`;
    const payout: Payout = {
      id: tempId,
      userId: currentUser.id,
      amount,
      method: "Stripe Connect",
      status: "pending",
      createdAt: now(),
    };
    set((s) => ({
      payouts: [payout, ...s.payouts],
      currentUser: s.currentUser
        ? {
            ...s.currentUser,
            availableBalance:
              Math.round((s.currentUser.availableBalance - amount) * 100) / 100,
          }
        : null,
    }));

    // Atomic server-side withdrawal via RPC (balance check + deduct + insert payout in one transaction)
    const supabase = getClient();
    try {
      const payoutId = await withSupabaseRetry(async () =>
        supabase.rpc("request_withdrawal", { p_amount: amount }),
      );

      // Replace temp ID with real payout ID
      if (payoutId) {
        set((s) => ({
          payouts: s.payouts.map((p) =>
            p.id === tempId ? { ...p, id: payoutId as string } : p,
          ),
        }));
      }
      toast("success", "Withdrawal requested! You'll receive your funds soon.");
      // Trigger notification
      get().addNotification(
        "Withdrawal requested",
        "Your withdrawal of $" + amount.toFixed(2) + " is being processed.",
      );
    } catch (error) {
      // Revert optimistic update
      set((s) => ({
        payouts: s.payouts.filter((p) => p.id !== tempId),
        currentUser: s.currentUser
          ? {
              ...s.currentUser,
              availableBalance: s.currentUser.availableBalance + amount,
            }
          : null,
      }));
      toast("error", "Failed to request withdrawal. Please try again.");
      logError("requestWithdrawal", error);
    }
  },

  getUserPayouts: () => {
    const { currentUser, payouts } = get();
    if (!currentUser) return [];
    return payouts.filter((p) => p.userId === currentUser.id);
  },

  // ── Profile ──
  updateProfile: async (data) => {
    const safeData = sanitizeProfileUpdate(data as Partial<User>);
    const { currentUser } = get();
    if (!currentUser) return;

    const updated = { ...currentUser, ...safeData };

    // Optimistic
    set((s) => ({
      currentUser: updated,
      users: s.users.map((u) => (u.id === updated.id ? updated : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update(profilePayloadToRow(safeData))
          .eq("id", currentUser.id),
      );
      toast("success", "Profile updated.");
    } catch (err) {
      set((s) => ({
        currentUser,
        users: s.users.map((u) => (u.id === currentUser.id ? currentUser : u)),
      }));
      toast("error", "Failed to update profile. Please try again.");
      logError("updateProfile", err);
    }
  },

  verifyPlatform: async (platform, url) => {
    const { currentUser } = get();
    if (!currentUser) return;

    const updated = {
      ...currentUser,
      verifiedPlatforms: currentUser.verifiedPlatforms.includes(platform)
        ? currentUser.verifiedPlatforms
        : [...currentUser.verifiedPlatforms, platform],
      socialLinks: { ...currentUser.socialLinks, [platform]: url },
    };

    set((s) => ({
      currentUser: updated,
      users: s.users.map((u) => (u.id === updated.id ? updated : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            verified_platforms: updated.verifiedPlatforms,
            social_links: updated.socialLinks,
          })
          .eq("id", currentUser.id),
      );
      toast("success", "Platform verified!");
    } catch (err) {
      set((s) => ({
        currentUser,
        users: s.users.map((u) => (u.id === currentUser.id ? currentUser : u)),
      }));
      toast("error", "Failed to verify platform. Please try again.");
      logError("verifyPlatform", err);
    }
  },

  // ── Support ──
  createTicket: async ({ category, subject, message }) => {
    const { currentUser } = get();
    if (!currentUser) return;

    const tempId = `temp_${Date.now()}`;
    const messages = [
      { sender: "user" as const, text: message, timestamp: now() },
    ];
    const ticket: SupportTicket = {
      id: tempId,
      userId: currentUser.id,
      username: currentUser.username,
      category,
      subject,
      message,
      status: "OPEN",
      messages,
      createdAt: new Date().toISOString().split("T")[0],
    };

    set((s) => ({ tickets: [ticket, ...s.tickets] }));

    const supabase = getClient();
    try {
      const data = await withSupabaseRetry(async () =>
        supabase
          .from("support_tickets")
          .insert({
            user_id: currentUser.id,
            username: currentUser.username,
            category,
            subject,
            message,
            status: "OPEN",
            messages,
          })
          .select()
          .single(),
      );

      if (data) {
        set((s) => ({
          tickets: s.tickets.map((t) =>
            t.id === tempId
              ? ticketRowToEntity(data as Record<string, unknown>)
              : t,
          ),
        }));
      }
      toast("success", "Support ticket created. We'll get back to you soon!");
    } catch (err) {
      set((s) => ({
        tickets: s.tickets.filter((t) => t.id !== tempId),
      }));
      toast("error", "Failed to create support ticket. Please try again.");
      logError("createTicket", err);
    }
  },

  replyToTicket: async (ticketId, message) => {
    const { currentUser } = get();
    if (!currentUser) return;

    const newMessage = {
      sender: (currentUser.role === "admin" ? "support" : "user") as
        "user" | "support",
      text: message,
      timestamp: now(),
    };

    // Optimistic
    set((s) => ({
      tickets: s.tickets.map((t) =>
        t.id === ticketId ? { ...t, messages: [...t.messages, newMessage] } : t,
      ),
    }));

    const ticket = get().tickets.find((t) => t.id === ticketId);
    if (!ticket) return;

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("support_tickets")
          .update({ messages: ticket.messages })
          .eq("id", ticketId),
      );
      toast("success", "Reply sent.");
    } catch (err) {
      toast("error", "Failed to send reply. Please try again.");
      logError("replyToTicket", err);
    }
  },

  getUserTickets: () => {
    const { currentUser, tickets } = get();
    if (!currentUser) return [];
    if (currentUser.role === "admin") return tickets;
    return tickets.filter((t) => t.userId === currentUser.id);
  },

  // ── CRM ──
  createCrmEntry: async (data) => {
    const tempId = `temp_${Date.now()}`;
    const entry: CrmEntry = {
      ...data,
      id: tempId,
      createdAt: new Date().toISOString().split("T")[0],
    };

    set((s) => ({ crmEntries: [entry, ...s.crmEntries] }));

    const supabase = getClient();
    try {
      const row = await withSupabaseRetry(async () =>
        supabase
          .from("crm_entries")
          .insert({
            brand_name: data.brandName,
            contact_name: data.contactName,
            contact_email: data.contactEmail,
            brief: data.brief,
            status: data.status,
            campaign_id: data.campaignId || null,
          })
          .select()
          .single(),
      );

      if (row) {
        set((s) => ({
          crmEntries: s.crmEntries.map((e) =>
            e.id === tempId
              ? crmRowToEntity(row as Record<string, unknown>)
              : e,
          ),
        }));
      }
      toast("success", "CRM entry created.");
    } catch (err) {
      set((s) => ({
        crmEntries: s.crmEntries.filter((e) => e.id !== tempId),
      }));
      toast("error", "Failed to create CRM entry. Please try again.");
      logError("createCrmEntry", err);
    }
  },

  updateCrmStatus: async (id, status, campaignId) => {
    set((s) => ({
      crmEntries: s.crmEntries.map((e) =>
        e.id === id
          ? { ...e, status, campaignId: campaignId || e.campaignId }
          : e,
      ),
    }));

    const supabase = getClient();
    const update: Record<string, unknown> = { status };
    if (campaignId) update.campaign_id = campaignId;
    try {
      await withSupabaseRetry(async () =>
        supabase.from("crm_entries").update(update).eq("id", id),
      );
      toast("success", "CRM status updated.");
    } catch (err) {
      toast("error", "Failed to update CRM status. Please try again.");
      logError("updateCrmStatus", err);
    }
  },

  // ── Admin ──
  updateUserStatus: async (userId, status) => {
    set((s) => ({
      users: s.users.map((u) => (u.id === userId ? { ...u, status } : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("profiles").update({ status }).eq("id", userId),
      );
      toast(
        "success",
        `User ${status === "suspended" ? "suspended" : "activated"}.`,
      );
      const { currentUser } = get();
      if (currentUser) {
        logAuditEvent({
          userId: currentUser.id,
          username: currentUser.username,
          action:
            status === "suspended" ? "user.suspended" : "user.unsuspended",
          targetType: "user",
          targetId: userId,
        });
      }
    } catch (err) {
      toast("error", "Failed to update user status. Please try again.");
      logError("updateUserStatus", err);
    }
  },

  getAllPendingSubmissions: () => {
    return get().submissions.filter((s) => s.status === "PENDING");
  },

  getAllFlaggedSubmissions: () => {
    return get().submissions.filter((s) => s.status === "FLAGGED");
  },

  bulkApproveSubmissions: async (ids) => {
    const { approveSubmission } = get();
    const results: { id: string; error?: string }[] = [];

    for (const id of ids) {
      try {
        await approveSubmission(id);
        results.push({ id });
      } catch (err) {
        results.push({
          id,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }

    const failCount = results.filter((r) => r.error).length;
    if (failCount === 0) {
      toast(
        "success",
        `${ids.length} submission${ids.length === 1 ? "" : "s"} approved.`,
      );
    } else {
      toast(
        "error",
        `${ids.length - failCount} approved, ${failCount} failed.`,
      );
    }
  },

  bulkRejectSubmissions: async (ids, reason) => {
    const { rejectSubmission } = get();
    const results: { id: string; error?: string }[] = [];

    for (const id of ids) {
      try {
        await rejectSubmission(id, reason);
        results.push({ id });
      } catch (err) {
        results.push({
          id,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }

    const failCount = results.filter((r) => r.error).length;
    if (failCount === 0) {
      toast(
        "success",
        `${ids.length} submission${ids.length === 1 ? "" : "s"} rejected.`,
      );
    } else {
      toast(
        "error",
        `${ids.length - failCount} rejected, ${failCount} failed.`,
      );
    }
  },

  // ── Notifications ──
  addNotification: async (title, message) => {
    const { currentUser } = get();
    if (!currentUser) return;

    const tempId = `temp_${Date.now()}`;
    const n: Notification = {
      id: tempId,
      userId: currentUser.id,
      title,
      message,
      read: false,
      createdAt: now(),
    };

    set((s) => ({ notifications: [n, ...s.notifications] }));

    const supabase = getClient();
    try {
      const data = await withSupabaseRetry(async () =>
        supabase
          .from("notifications")
          .insert({
            user_id: currentUser.id,
            title,
            message,
          })
          .select()
          .single(),
      );

      if (data) {
        set((s) => ({
          notifications: s.notifications.map((notif) =>
            notif.id === tempId
              ? notificationRowToEntity(data as Record<string, unknown>)
              : notif,
          ),
        }));
      }
    } catch (err) {
      set((s) => ({
        notifications: s.notifications.filter((notif) => notif.id !== tempId),
      }));
      toast("error", "Failed to send notification.");
      logError("addNotification", err);
    }
  },

  markNotificationRead: async (id) => {
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.from("notifications").update({ read: true }).eq("id", id),
      );
    } catch (err) {
      toast("error", "Failed to update notification.");
      logError("markNotificationRead", err);
    }
  },

  // ── Creator Analytics ──
  fetchCreatorAnalytics: async (userId, dateRange) => {
    const supabase = getClient();
    const end = dateRange?.end || new Date().toISOString().split("T")[0];
    const start =
      dateRange?.start ||
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];

    try {
      const data = await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .select("*")
          .eq("user_id", userId)
          .gte("submitted_at", start)
          .lte("submitted_at", end + "T23:59:59.999Z")
          .order("submitted_at", { ascending: true }),
      );
      const rows = ((data as unknown[]) || []) as Record<string, unknown>[];
      const subs = rows.map((r) => submissionRowToEntity(r));

      const viewsByDayMap = new Map<string, number>();
      for (const sub of subs) {
        const day =
          (sub.submittedAt || "").split("T")[0] ||
          new Date().toISOString().split("T")[0];
        viewsByDayMap.set(day, (viewsByDayMap.get(day) || 0) + sub.views);
      }
      const viewsByDay = Array.from(viewsByDayMap.entries())
        .map(([date, views]) => ({ date, views }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const earningsByDayMap = new Map<
        string,
        { earnings: number; campaignName: string }
      >();
      for (const sub of subs) {
        const day =
          (sub.submittedAt || "").split("T")[0] ||
          new Date().toISOString().split("T")[0];
        const ex = earningsByDayMap.get(day);
        if (ex) {
          ex.earnings += sub.estimatedEarnings;
        } else {
          earningsByDayMap.set(day, {
            earnings: sub.estimatedEarnings,
            campaignName: sub.campaignName,
          });
        }
      }
      const earningsByDay = Array.from(earningsByDayMap.entries())
        .map(([date, val]) => ({
          date,
          earnings: val.earnings,
          campaignName: val.campaignName,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

      const platformMap = new Map<
        SocialPlatform,
        { views: number; earnings: number; count: number }
      >();
      for (const sub of subs) {
        const ex = platformMap.get(sub.platform);
        if (ex) {
          ex.views += sub.views;
          ex.earnings += sub.estimatedEarnings;
          ex.count += 1;
        } else {
          platformMap.set(sub.platform, {
            views: sub.views,
            earnings: sub.estimatedEarnings,
            count: 1,
          });
        }
      }
      const platformBreakdown = Array.from(platformMap.entries())
        .map(([platform, val]) => ({ platform, ...val }))
        .sort((a, b) => b.views - a.views);

      const bestClips = [...subs].sort((a, b) => b.views - a.views).slice(0, 5);

      const cd = new Date();
      const cmStart = new Date(cd.getFullYear(), cd.getMonth(), 1);
      const pmStart = new Date(cd.getFullYear(), cd.getMonth() - 1, 1);
      let currentMonthViews = 0;
      let previousMonthViews = 0;
      let currentMonthEarnings = 0;
      let previousMonthEarnings = 0;
      for (const sub of subs) {
        const sd = new Date(sub.submittedAt);
        if (sd >= cmStart) {
          currentMonthViews += sub.views;
          currentMonthEarnings += sub.estimatedEarnings;
        } else if (sd >= pmStart) {
          previousMonthViews += sub.views;
          previousMonthEarnings += sub.estimatedEarnings;
        }
      }

      set({
        creatorAnalytics: {
          viewsByDay,
          earningsByDay,
          platformBreakdown,
          bestClips,
          currentMonthViews,
          previousMonthViews,
          currentMonthEarnings,
          previousMonthEarnings,
        },
      });
    } catch (err) {
      logError("fetchCreatorAnalytics", err);
      toast("error", "Failed to load analytics data.");
    }
  },

  // ── Steam/Discord Integration (#35) ──
  linkSteamAccount: async (userId, steamId, steamProfile) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.id !== userId) return;

    const VERIFIED_GAMER_HOURS = 50;
    const verifiedGamer = steamProfile.hoursPlayed >= VERIFIED_GAMER_HOURS;

    const updated = {
      ...currentUser,
      steamId,
      steamProfile,
      verifiedGamer,
    };

    set((s) => ({
      currentUser: updated,
      users: s.users.map((u) => (u.id === userId ? updated : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            steam_id: steamId,
            steam_profile: steamProfile,
            verified_gamer: verifiedGamer,
          })
          .eq("id", userId),
      );
      toast(
        "success",
        verifiedGamer
          ? "Steam linked! You earned the Verified Gamer badge."
          : "Steam account linked successfully.",
      );
    } catch (err) {
      set((s) => ({
        currentUser,
        users: s.users.map((u) => (u.id === userId ? currentUser : u)),
      }));
      toast("error", "Failed to link Steam account. Please try again.");
      logError("linkSteamAccount", err);
    }
  },

  linkDiscordAccount: async (userId, discordId, discordUsername) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.id !== userId) return;

    const updated = {
      ...currentUser,
      discordId,
      discordUsername,
    };

    set((s) => ({
      currentUser: updated,
      users: s.users.map((u) => (u.id === userId ? updated : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            discord_id: discordId,
            discord_username: discordUsername,
          })
          .eq("id", userId),
      );
      toast("success", "Discord account linked successfully.");
    } catch (err) {
      set((s) => ({
        currentUser,
        users: s.users.map((u) => (u.id === userId ? currentUser : u)),
      }));
      toast("error", "Failed to link Discord account. Please try again.");
      logError("linkDiscordAccount", err);
    }
  },

  unlinkPlatform: async (userId, platform) => {
    const { currentUser } = get();
    if (!currentUser || currentUser.id !== userId) return;

    const updates: Partial<User> =
      platform === "steam"
        ? {
            steamId: undefined,
            steamProfile: undefined,
            verifiedGamer: false,
          }
        : {
            discordId: undefined,
            discordUsername: undefined,
          };

    const updated = { ...currentUser, ...updates };

    set((s) => ({
      currentUser: updated,
      users: s.users.map((u) => (u.id === userId ? updated : u)),
    }));

    const supabase = getClient();
    const dbUpdates =
      platform === "steam"
        ? { steam_id: null, steam_profile: null, verified_gamer: false }
        : { discord_id: null, discord_username: null };

    try {
      await withSupabaseRetry(async () =>
        supabase.from("profiles").update(dbUpdates).eq("id", userId),
      );
      toast(
        "success",
        `${platform === "steam" ? "Steam" : "Discord"} account disconnected.`,
      );
    } catch (err) {
      set((s) => ({
        currentUser,
        users: s.users.map((u) => (u.id === userId ? currentUser : u)),
      }));
      toast("error", `Failed to unlink ${platform}. Please try again.`);
      logError("unlinkPlatform", err);
    }
  },

  // ── Referral System (#38) ──
  applyReferralCode: async (userId, code) => {
    const { currentUser, users } = get();
    if (!currentUser) return;

    const referrer = users.find((u) => u.referralCode === code);

    const supabase = getClient();
    try {
      const referrerData = referrer
        ? referrer
        : await withSupabaseRetry(async () =>
            supabase
              .from("profiles")
              .select("id, referral_code")
              .eq("referral_code", code)
              .single(),
          );

      if (!referrerData || !("id" in referrerData)) {
        toast("error", "Invalid referral code.");
        return;
      }

      const referrerId = referrerData.id as string;

      if (referrerId === userId) {
        toast("error", "You cannot use your own referral code.");
        return;
      }

      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            referred_by: referrerId,
            available_balance: currentUser.availableBalance + 2,
          })
          .eq("id", userId),
      );

      await withSupabaseRetry(async () =>
        supabase.rpc("increment_referral_count", { p_user_id: referrerId }),
      ).catch(() =>
        withSupabaseRetry(async () =>
          supabase
            .from("profiles")
            .update({ referral_count: (referrer?.referralCount ?? 0) + 1 })
            .eq("id", referrerId),
        ),
      );

      set((s) => ({
        currentUser: s.currentUser
          ? {
              ...s.currentUser,
              referredBy: referrerId,
              availableBalance: s.currentUser.availableBalance + 2,
            }
          : null,
        users: s.users.map((u) => {
          if (u.id === userId)
            return {
              ...u,
              referredBy: referrerId,
              availableBalance: u.availableBalance + 2,
            };
          if (u.id === referrerId)
            return { ...u, referralCount: u.referralCount + 1 };
          return u;
        }),
      }));

      toast("success", "Referral code applied! $2 bonus credited.");
    } catch (err) {
      toast("error", "Failed to apply referral code. Please try again.");
      logError("applyReferralCode", err);
    }
  },

  processReferralBonus: async (referrerId, _refereeId) => {
    const { users } = get();
    const referrer = users.find((u) => u.id === referrerId);

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase.rpc("credit_referral_bonus", {
          p_referrer_id: referrerId,
          p_bonus: 5,
        }),
      ).catch(() =>
        withSupabaseRetry(async () =>
          supabase
            .from("profiles")
            .update({
              available_balance: (referrer?.availableBalance ?? 0) + 5,
              referral_earnings: (referrer?.referralEarnings ?? 0) + 5,
            })
            .eq("id", referrerId),
        ),
      );

      set((s) => ({
        users: s.users.map((u) =>
          u.id === referrerId
            ? {
                ...u,
                availableBalance: u.availableBalance + 5,
                referralEarnings: u.referralEarnings + 5,
              }
            : u,
        ),
      }));

      toast("success", "Referral bonus credited.");
    } catch (err) {
      toast("error", "Failed to process referral bonus.");
      logError("processReferralBonus", err);
    }
  },

  fetchReferralStats: async (userId) => {
    const { currentUser } = get();

    if (currentUser && currentUser.id === userId) {
      return {
        referralCount: currentUser.referralCount,
        referralEarnings: currentUser.referralEarnings,
      };
    }

    const supabase = getClient();
    try {
      const data = await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .select("referral_count, referral_earnings")
          .eq("id", userId)
          .single(),
      );

      return {
        referralCount: (data as Record<string, number>)?.referral_count ?? 0,
        referralEarnings:
          (data as Record<string, number>)?.referral_earnings ?? 0,
      };
    } catch (err) {
      logError("fetchReferralStats", err);
      return { referralCount: 0, referralEarnings: 0 };
    }
  },

  // ── Owner Review (Brand Review Workflow #34) ──

  fetchOwnerReviewQueue: async (campaignId) => {
    const supabase = getClient();
    try {
      const data = await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .select("*")
          .eq("campaign_id", campaignId)
          .eq("status", "ADMIN_APPROVED")
          .order("submitted_at", { ascending: false }),
      );
      const rows = ((data as unknown[]) || []) as Record<string, unknown>[];
      set({ ownerReviewQueue: rows.map((r) => submissionRowToEntity(r)) });
    } catch (err) {
      logError("fetchOwnerReviewQueue", err);
      toast("error", "Failed to load review queue.");
    }
  },

  ownerApproveSubmission: async (submissionId) => {
    const { currentUser, campaigns } = get();
    const sub = get().ownerReviewQueue.find((s) => s.id === submissionId);
    if (!sub) return;

    const campaign = campaigns.find((c) => c.id === sub.campaignId);
    const cpm = campaign?.cpmRate ?? 0;
    const earnings = Math.round(((sub.views * cpm) / 1000) * 100) / 100;

    // Optimistic update
    set((s) => ({
      ownerReviewQueue: s.ownerReviewQueue.filter((r) => r.id !== submissionId),
      submissions: s.submissions.map((r) =>
        r.id === submissionId
          ? {
              ...r,
              status: "APPROVED" as const,
              estimatedEarnings: earnings,
              reviewedAt: now(),
              reviewedBy: currentUser?.id,
            }
          : r,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .update({
            status: "APPROVED",
            estimated_earnings: earnings,
            reviewed_at: now(),
            reviewed_by: currentUser?.id,
          })
          .eq("id", submissionId),
      );
      toast("success", "Submission approved by brand.");
    } catch (err) {
      toast("error", "Failed to approve submission.");
      logError("ownerApproveSubmission", err);
    }
  },

  ownerRequestRevision: async (submissionId, notes) => {
    // Optimistic update
    set((s) => ({
      ownerReviewQueue: s.ownerReviewQueue.filter((r) => r.id !== submissionId),
      submissions: s.submissions.map((r) =>
        r.id === submissionId
          ? {
              ...r,
              status: "PENDING" as const,
              revisionNotes: notes,
            }
          : r,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .update({
            status: "PENDING",
            revision_notes: notes,
          })
          .eq("id", submissionId),
      );
      toast("success", "Revision requested — submission returned to queue.");
    } catch (err) {
      toast("error", "Failed to request revision.");
      logError("ownerRequestRevision", err);
    }
  },

  ownerRejectSubmission: async (submissionId, reason) => {
    // Optimistic update
    set((s) => ({
      ownerReviewQueue: s.ownerReviewQueue.filter((r) => r.id !== submissionId),
      submissions: s.submissions.map((r) =>
        r.id === submissionId
          ? {
              ...r,
              status: "REJECTED" as const,
              rejectionReason: reason,
              estimatedEarnings: 0,
            }
          : r,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("submissions")
          .update({
            status: "REJECTED",
            rejection_reason: reason,
            estimated_earnings: 0,
          })
          .eq("id", submissionId),
      );
      toast("success", "Submission rejected by brand.");
    } catch (err) {
      toast("error", "Failed to reject submission.");
      logError("ownerRejectSubmission", err);
    }
  },

  // ── Audit Logging (#36) ──

  fetchAuditLogs: async (filters) => {
    const supabase = getClient();
    try {
      let query = supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false });

      if (filters?.action) {
        query = query.eq("action", filters.action);
      }
      if (filters?.userId) {
        query = query.eq("user_id", filters.userId);
      }
      if (filters?.targetType) {
        query = query.eq("target_type", filters.targetType);
      }
      if (filters?.startDate) {
        query = query.gte("created_at", filters.startDate);
      }
      if (filters?.endDate) {
        query = query.lte("created_at", filters.endDate + "T23:59:59.999Z");
      }

      const data = await withSupabaseRetry(async () => query);
      const rows = ((data as unknown[]) || []) as Record<string, unknown>[];
      set({ auditLogs: rows.map((r) => auditLogRowToEntity(r)) });
    } catch (err) {
      logError("fetchAuditLogs", err);
      toast("error", "Failed to load audit logs.");
    }
  },

  // ── Gamification ──
  awardXp: async (userId, amount) => {
    const user =
      get().currentUser?.id === userId
        ? get().currentUser
        : get().users.find((u) => u.id === userId);
    if (!user) return;

    const newXp = user.xp + amount;
    const newRank = calculateRank(newXp);

    const updated = { ...user, xp: newXp, rank: newRank };
    set((s) => ({
      currentUser:
        s.currentUser?.id === userId
          ? { ...s.currentUser, ...updated }
          : s.currentUser,
      users: s.users.map((u) => (u.id === userId ? { ...u, ...updated } : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({ xp: newXp, rank: newRank })
          .eq("id", userId),
      );
    } catch (err) {
      set((s) => ({
        currentUser:
          s.currentUser?.id === userId
            ? { ...s.currentUser, ...user }
            : s.currentUser,
        users: s.users.map((u) => (u.id === userId ? user : u)),
      }));
      logError("awardXp", err);
    }
  },

  updateStreak: async (userId) => {
    const user =
      get().currentUser?.id === userId
        ? get().currentUser
        : get().users.find((u) => u.id === userId);
    if (!user) return;

    const { streak: newStreak, isNewDay } = calculateStreak(
      user.streak,
      user.lastSubmissionDate,
    );

    if (!isNewDay) return;

    const todayStr = new Date().toISOString().split("T")[0];
    const updated = {
      ...user,
      streak: newStreak,
      lastSubmissionDate: todayStr,
    };

    set((s) => ({
      currentUser:
        s.currentUser?.id === userId
          ? { ...s.currentUser, ...updated }
          : s.currentUser,
      users: s.users.map((u) => (u.id === userId ? { ...u, ...updated } : u)),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({
            streak: newStreak,
            last_submission_date: todayStr,
          })
          .eq("id", userId),
      );
    } catch (err) {
      set((s) => ({
        currentUser:
          s.currentUser?.id === userId
            ? { ...s.currentUser, ...user }
            : s.currentUser,
        users: s.users.map((u) => (u.id === userId ? user : u)),
      }));
      logError("updateStreak", err);
    }
  },

  checkAndAwardBadges: async (userId) => {
    const user =
      get().currentUser?.id === userId
        ? get().currentUser
        : get().users.find((u) => u.id === userId);
    if (!user) return;

    const userSubmissions = get().submissions.filter(
      (s) => s.userId === userId,
    );
    const totalViews = userSubmissions.reduce((sum, s) => sum + s.views, 0);

    const eligible = checkBadgeEligibility({
      totalSubmissions: user.totalSubmissions,
      approvedSubmissions: user.approvedSubmissions,
      totalViews,
      streak: user.streak,
      lifetimeEarnings: user.lifetimeEarnings,
    });

    const currentBadges = new Set(user.badges);
    const newBadges = eligible.filter((b: BadgeId) => !currentBadges.has(b));
    if (newBadges.length === 0) return;

    const allBadges = [...user.badges, ...newBadges];

    set((s) => ({
      currentUser:
        s.currentUser?.id === userId
          ? { ...s.currentUser, badges: allBadges }
          : s.currentUser,
      users: s.users.map((u) =>
        u.id === userId ? { ...u, badges: allBadges } : u,
      ),
    }));

    const supabase = getClient();
    try {
      await withSupabaseRetry(async () =>
        supabase
          .from("profiles")
          .update({ badges: allBadges })
          .eq("id", userId),
      );

      if (newBadges.length > 0) {
        toast(
          "success",
          `Badge${newBadges.length > 1 ? "s" : ""} earned: ${newBadges.join(", ")}`,
        );
      }
    } catch (err) {
      set((s) => ({
        currentUser:
          s.currentUser?.id === userId
            ? { ...s.currentUser, badges: user.badges }
            : s.currentUser,
        users: s.users.map((u) =>
          u.id === userId ? { ...u, badges: user.badges } : u,
        ),
      }));
      logError("checkAndAwardBadges", err);
    }
  },

  // ── Leaderboard ──
  fetchLeaderboard: async (period, sortBy) => {
    const supabase = getClient();

    const columnMap: Record<string, string> = {
      views: "total_views",
      earnings: "lifetime_earnings",
      xp: "xp",
    };
    const orderColumn = columnMap[sortBy] || "xp";

    try {
      let query = supabase
        .from("profiles")
        .select(
          "id, username, avatar_url, xp, rank, lifetime_earnings, total_views, join_date",
        )
        .eq("status", "active")
        .order(orderColumn, { ascending: false })
        .limit(100);

      if (period === "weekly") {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
        query = query.gte("last_submission_date", weekAgo);
      } else if (period === "monthly") {
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0];
        query = query.gte("last_submission_date", monthAgo);
      }

      const result = await withSupabaseRetry(async () => query);
      const rows = (Array.isArray(result) ? result : []) as Record<
        string,
        unknown
      >[];

      const valueKey =
        sortBy === "views"
          ? "total_views"
          : sortBy === "earnings"
            ? "lifetime_earnings"
            : "xp";

      return rows.map((row, idx) => ({
        id: row.id as string,
        username: row.username as string,
        avatarUrl: (row.avatar_url as string) || undefined,
        xp: Number(row.xp) || 0,
        value: Number(row[valueKey]) || 0,
        rank: (row.rank as string) || "Rookie",
        position: idx + 1,
      }));
    } catch (err) {
      logError("fetchLeaderboard", err);
      return [];
    }
  },

  // ── Explore / Feed ──

  setExploreSortMode: (mode: ExploreSortMode) => {
    set({ exploreSortMode: mode, exploreClips: [], exploreHasMore: true });
    // Re-fetch with new sort mode
    get().fetchExploreClips(true);
  },

  setExploreSearchQuery: (query: string) => {
    set({
      exploreSearchQuery: query,
      exploreClips: [],
      exploreHasMore: true,
    });
    get().fetchExploreClips(true);
  },

  fetchExploreClips: async (reset?: boolean) => {
    const {
      exploreLoading,
      exploreClips,
      exploreSortMode,
      exploreSearchQuery,
    } = get();
    if (exploreLoading) return;

    set({ exploreLoading: true });

    try {
      const supabase = getClient();
      const offset = reset ? 0 : exploreClips.length;
      const limit = 20;

      // Query approved submissions joined with campaign + profile data
      let query = supabase
        .from("submissions")
        .select(
          "id, campaign_id, campaign_name, video_url, platform, views, submitted_at, user_id, username, campaigns!inner(name, game_category, thumbnail)",
        )
        .eq("status", "APPROVED")
        .range(offset, offset + limit - 1);

      // Apply sort mode
      if (exploreSortMode === "newest") {
        query = query.order("submitted_at", { ascending: false });
      } else if (exploreSortMode === "most_viewed") {
        query = query.order("views", { ascending: false });
      } else {
        // "all" and "trending" default to recent
        query = query.order("submitted_at", { ascending: false });
      }

      // Apply search filter
      if (exploreSearchQuery) {
        query = query.or(
          `campaign_name.ilike.%${exploreSearchQuery}%,username.ilike.%${exploreSearchQuery}%`,
        );
      }

      const result = await withSupabaseRetry(async () => query);
      const rows = (Array.isArray(result) ? result : []) as Record<
        string,
        unknown
      >[];

      const clips: ExploreClip[] = rows.map((row) => {
        const campaign = row.campaigns as Record<string, unknown> | null;
        const gameCategory = (campaign?.game_category as string[]) || [];
        return {
          id: row.id as string,
          campaignId: row.campaign_id as string,
          campaignName: row.campaign_name as string,
          gameName: gameCategory[0] || "Unknown",
          creatorUsername: row.username as string,
          videoUrl: row.video_url as string,
          thumbnailUrl: (campaign?.thumbnail as string) || undefined,
          platform: row.platform as SocialPlatform,
          viewCount: Number(row.views) || 0,
          reactions: {},
          createdAt: row.submitted_at as string,
        };
      });

      set({
        exploreClips: reset ? clips : [...exploreClips, ...clips],
        exploreHasMore: clips.length >= limit,
        exploreLoading: false,
      });
    } catch (err) {
      logError("fetchExploreClips", err);
      set({ exploreLoading: false });
    }
  },

  addReaction: (clipId: string, reaction: GamingReaction) => {
    const { exploreClips } = get();
    set({
      exploreClips: exploreClips.map((clip) => {
        if (clip.id !== clipId) return clip;
        const current = clip.reactions[reaction] ?? 0;
        return {
          ...clip,
          reactions: { ...clip.reactions, [reaction]: current + 1 },
        };
      }),
    });
  },

  // ── Challenges ──

  fetchChallenges: async () => {
    try {
      const supabase = getClient();
      const result = await withSupabaseRetry(async () =>
        supabase
          .from("challenges")
          .select("*")
          .order("created_at", { ascending: false }),
      );

      const rows = (Array.isArray(result) ? result : []) as Record<
        string,
        unknown
      >[];

      const challenges: Challenge[] = rows.map((row) => ({
        id: row.id as string,
        title: row.title as string,
        description: (row.description as string) || "",
        type: row.type as ChallengeType,
        status: row.status as ChallengeStatus,
        target: Number(row.target) || 0,
        rewardXp: Number(row.reward_xp) || 0,
        gameFilter: (row.game_filter as string) || undefined,
        startDate: row.start_date
          ? new Date(row.start_date as string).toISOString().split("T")[0]
          : "",
        endDate: row.end_date
          ? new Date(row.end_date as string).toISOString().split("T")[0]
          : "",
        createdAt: row.created_at
          ? new Date(row.created_at as string).toISOString().split("T")[0]
          : "",
      }));

      set({ challenges });
    } catch (err) {
      logError("fetchChallenges", err);
    }
  },

  fetchChallengeProgress: async (userId: string) => {
    try {
      const supabase = getClient();
      const result = await withSupabaseRetry(async () =>
        supabase.from("challenge_progress").select("*").eq("user_id", userId),
      );

      const rows = (Array.isArray(result) ? result : []) as Record<
        string,
        unknown
      >[];

      const challengeProgress: ChallengeProgress[] = rows.map((row) => ({
        challengeId: row.challenge_id as string,
        userId: row.user_id as string,
        progress: Number(row.progress) || 0,
        completed: (row.completed as boolean) || false,
        completedAt: (row.completed_at as string) || undefined,
      }));

      set({ challengeProgress });
    } catch (err) {
      logError("fetchChallengeProgress", err);
    }
  },

  createChallenge: async (data) => {
    const id = `ch_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const newChallenge: Challenge = {
      ...data,
      id,
      status: "active",
      createdAt: now(),
    };

    // Optimistic: add immediately
    const prev = get().challenges;
    set({ challenges: [newChallenge, ...prev] });
    toast("success", "Challenge created");

    try {
      const supabase = getClient();
      await withSupabaseRetry(async () =>
        supabase.from("challenges").insert({
          id,
          title: data.title,
          description: data.description,
          type: data.type,
          target: data.target,
          reward_xp: data.rewardXp,
          game_filter: data.gameFilter || null,
          start_date: data.startDate,
          end_date: data.endDate,
          status: "active",
          created_at: newChallenge.createdAt,
        }),
      );
    } catch (err) {
      // Revert on failure
      set({ challenges: prev });
      logError("createChallenge", err);
      toast("error", "Failed to create challenge");
    }
  },

  updateChallenge: async (id, data) => {
    const prev = get().challenges;
    const updated = prev.map((c) => (c.id === id ? { ...c, ...data } : c));

    // Optimistic: update immediately
    set({ challenges: updated });
    toast("success", "Challenge updated");

    try {
      const supabase = getClient();
      const updatePayload: Record<string, unknown> = {};
      if (data.title !== undefined) updatePayload.title = data.title;
      if (data.description !== undefined)
        updatePayload.description = data.description;
      if (data.type !== undefined) updatePayload.type = data.type;
      if (data.target !== undefined) updatePayload.target = data.target;
      if (data.rewardXp !== undefined) updatePayload.reward_xp = data.rewardXp;
      if (data.gameFilter !== undefined)
        updatePayload.game_filter = data.gameFilter;
      if (data.startDate !== undefined)
        updatePayload.start_date = data.startDate;
      if (data.endDate !== undefined) updatePayload.end_date = data.endDate;
      if (data.status !== undefined) updatePayload.status = data.status;

      await withSupabaseRetry(async () =>
        supabase.from("challenges").update(updatePayload).eq("id", id),
      );
    } catch (err) {
      // Revert on failure
      set({ challenges: prev });
      logError("updateChallenge", err);
      toast("error", "Failed to update challenge");
    }
  },

  deleteChallenge: async (id) => {
    const prev = get().challenges;

    // Optimistic: remove immediately
    set({ challenges: prev.filter((c) => c.id !== id) });
    toast("success", "Challenge deleted");

    try {
      const supabase = getClient();
      await withSupabaseRetry(async () =>
        supabase.from("challenges").delete().eq("id", id),
      );
    } catch (err) {
      // Revert on failure
      set({ challenges: prev });
      logError("deleteChallenge", err);
      toast("error", "Failed to delete challenge");
    }
  },
}));
