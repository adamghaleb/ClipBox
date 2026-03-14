/**
 * Personalized campaign recommendation engine.
 *
 * Scores campaigns against a user profile and returns ranked matches.
 * Pure functions — no side effects, fully testable without mocking.
 */
import type {
  User,
  Campaign,
  ContentType,
  CampaignType,
} from "@/lib/supabase/db";

// ─── Scoring weights ──────────────────────────────────────────

const WEIGHT_GAME_NICHE = 30;
const WEIGHT_PLATFORM = 25;
const WEIGHT_CONTENT_TYPE = 20;
const WEIGHT_REACH_TIER = 15;
const WEIGHT_RECENCY = 10;

// ─── Content type ↔ Campaign type mapping ─────────────────────

const CONTENT_TYPE_TO_CAMPAIGN_TYPE: Record<ContentType, CampaignType[]> = {
  gameplay_clips: ["GAMEPLAY"],
  existing_content_clips: ["EXISTING_CONTENT"],
  scripted_voiceover: ["SCRIPTED_VOICEOVER"],
  exploratory: ["GAMEPLAY", "EXISTING_CONTENT", "LIGHT_INTEGRATION"],
};

// ─── Reach tier → approximate average views ───────────────────

const REACH_TIER_VIEWS: Record<string, number> = {
  never_posted: 0,
  sub_1k: 500,
  "1k_5k": 3000,
  "5k_25k": 15000,
  "25k_100k": 60000,
  "100k_500k": 250000,
  "500k_plus": 750000,
};

// ─── Recency window (7 days in ms) ───────────────────────────

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// ─── Public API ──────────────────────────────────────────────

export type ScoredCampaign = Campaign & { matchScore: number };

/**
 * Score how well a campaign matches a user's profile (0-100).
 */
export function scoreCampaignMatch(user: User, campaign: Campaign): number {
  let score = 0;

  // 1. Game niche overlap (+30)
  const userNiches = user.gameNiches ?? [];
  const campaignCategories = campaign.gameCategory ?? [];
  const hasNicheOverlap = userNiches.some((niche) =>
    campaignCategories.some((cat) => cat.toLowerCase() === niche.toLowerCase()),
  );
  if (hasNicheOverlap) score += WEIGHT_GAME_NICHE;

  // 2. Platform match (+25)
  const userPlatforms = user.verifiedPlatforms ?? [];
  const campaignPlatforms = campaign.platforms ?? [];
  const hasPlatformMatch = userPlatforms.some((p) =>
    campaignPlatforms.includes(p),
  );
  if (hasPlatformMatch) score += WEIGHT_PLATFORM;

  // 3. Content type match (+20)
  const userContentTypes = user.contentTypes ?? [];
  const campaignType = campaign.type;
  const hasContentMatch = userContentTypes.some((ct) => {
    const mapped = CONTENT_TYPE_TO_CAMPAIGN_TYPE[ct];
    return mapped?.includes(campaignType);
  });
  if (hasContentMatch) score += WEIGHT_CONTENT_TYPE;

  // 4. Reach tier fit (+15)
  const avgViews = REACH_TIER_VIEWS[user.reachTier] ?? 0;
  const minViews = campaign.minViews ?? 0;
  if (avgViews >= minViews) score += WEIGHT_REACH_TIER;

  // 5. Recency bonus (+10)
  const campaignStart = new Date(campaign.startDate).getTime();
  const now = Date.now();
  if (now - campaignStart <= SEVEN_DAYS_MS && campaignStart <= now) {
    score += WEIGHT_RECENCY;
  }

  return score;
}

/**
 * Rank and return top campaigns for a user, sorted by match score descending.
 * Only returns campaigns with score > 0 that are ACTIVE or ENDING_SOON.
 */
export function getRecommendedCampaigns(
  user: User,
  campaigns: Campaign[],
  limit: number = 5,
): ScoredCampaign[] {
  const activeCampaigns = campaigns.filter(
    (c) => c.status === "ACTIVE" || c.status === "ENDING_SOON",
  );

  const scored: ScoredCampaign[] = activeCampaigns
    .map((campaign) => ({
      ...campaign,
      matchScore: scoreCampaignMatch(user, campaign),
    }))
    .filter((c) => c.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore);

  return scored.slice(0, limit);
}
