import type {
  ContentType,
  GameNiche,
  ReachTier,
  SocialPlatform,
} from "@/lib/supabase/db";
import type { OnboardingData } from "@/types";

// ─── Step option definitions ────────────────────────────────────────────────

export const contentTypeOptions = [
  {
    icon: "\uD83C\uDFAE",
    label: "Gameplay clips (original footage I record myself)",
  },
  {
    icon: "\uD83C\uDFAC",
    label:
      "Clips of existing content (trailers, YouTube videos, footage from other sources)",
  },
  { icon: "\uD83C\uDF99\uFE0F", label: "Scripted voiceovers with captions" },
  { icon: "\uD83D\uDD0D", label: "I'm not sure yet / I want to explore" },
];

export const gameNicheOptions = [
  { icon: "\u26CF\uFE0F", label: "Minecraft" },
  { icon: "\uD83D\uDFE2", label: "Roblox" },
  { icon: "\uD83E\uDDF1", label: "Other UGC/sandbox" },
  { icon: "\uD83D\uDD2B", label: "Multiplayer FPS/competitive" },
  { icon: "\uD83D\uDDA5\uFE0F", label: "PC games single player" },
  { icon: "\uD83C\uDF89", label: "Social/party games" },
  { icon: "\uD83D\uDCFA", label: "YouTube/streaming content" },
];

export const platformOptions = [
  { icon: "\uD83D\uDCBB", label: "PC" },
  { icon: "\uD83D\uDCF1", label: "Mobile" },
  { icon: "\uD83C\uDFAE", label: "Console" },
];

export const reachOptions = [
  { icon: "\uD83C\uDF31", label: "Never posted" },
  { icon: "\uD83D\uDCCA", label: "0 - 1K" },
  { icon: "\uD83D\uDCC8", label: "1K - 5K" },
  { icon: "\uD83D\uDE80", label: "5K - 25K" },
  { icon: "\uD83D\uDD25", label: "25K - 100K" },
  { icon: "\u26A1", label: "100K - 500K" },
  { icon: "\uD83D\uDC51", label: "500K+" },
];

export const discoveryOptions = [
  { icon: "\u25B6\uFE0F", label: "YouTube" },
  { icon: "\uD83C\uDFB5", label: "TikTok" },
  { icon: "\uD83D\uDCF7", label: "Instagram" },
  { icon: "\uD83D\uDCAC", label: "Word of Mouth" },
  { icon: "\uD83D\uDD0E", label: "Google Search" },
];

// ─── Animation variants (Framer Motion) ─────────────────────────────────────

export const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
  }),
};

// ─── Label -> store value mappings ──────────────────────────────────────────

export const contentTypeLabelMap: Record<string, ContentType> = {
  "Gameplay clips (original footage I record myself)": "gameplay_clips",
  "Clips of existing content (trailers, YouTube videos, footage from other sources)":
    "existing_content_clips",
  "Scripted voiceovers with captions": "scripted_voiceover",
  "I'm not sure yet / I want to explore": "exploratory",
};

export const gameNicheLabelMap: Record<string, GameNiche> = {
  Minecraft: "minecraft",
  Roblox: "roblox",
  "Other UGC/sandbox": "ugc_sandbox",
  "Multiplayer FPS/competitive": "fps_competitive",
  "PC games single player": "pc_singleplayer",
  "Social/party games": "social_party_games",
  "YouTube/streaming content": "youtube_content",
};

export const reachLabelMap: Record<string, ReachTier> = {
  "Never posted": "never_posted",
  "0 - 1K": "sub_1k",
  "1K - 5K": "1k_5k",
  "5K - 25K": "5k_25k",
  "25K - 100K": "25k_100k",
  "100K - 500K": "100k_500k",
  "500K+": "500k_plus",
};

export const platformLabelMap: Record<string, string> = {
  PC: "pc",
  Mobile: "mobile",
  Console: "console",
};

// ─── Constants ───────────────────────────────────────────────────────────────

export const TOTAL_STEPS = 6;

// ─── Step validation ─────────────────────────────────────────────────────────

export function canProceedFromStep(
  step: number,
  data: OnboardingData,
  showOtherGame: boolean,
  otherGameNiche: string,
  showOtherDiscovery: boolean,
  otherDiscovery: string,
): boolean {
  switch (step) {
    case 1:
      return data.contentTypes.length > 0;
    case 2:
      return (
        data.gameNiches.length > 0 ||
        (showOtherGame && otherGameNiche.trim() !== "")
      );
    case 3:
      return data.devicePlatforms.length > 0;
    case 4:
      return true; // social links are optional
    case 5:
      return data.reachTier !== "";
    case 6:
      return (
        data.acquisitionSource !== "" ||
        (showOtherDiscovery && otherDiscovery.trim() !== "")
      );
    default:
      return false;
  }
}

// ─── Submission helper ───────────────────────────────────────────────────────

export interface SocialLinksInput {
  tiktok: string;
  instagram: string;
  youtube: string;
  facebook: string;
}

/**
 * Maps display-label form data to the typed payload expected by `completeOnboarding`.
 */
export function buildOnboardingPayload(
  data: OnboardingData,
  socialLinks: SocialLinksInput,
  otherGameNiche: string,
  showOtherGame: boolean,
  otherDiscovery: string,
  showOtherDiscovery: boolean,
) {
  const mappedContentTypes = data.contentTypes
    .map((l) => contentTypeLabelMap[l])
    .filter(Boolean);

  const mappedGameNiches = data.gameNiches
    .map((l) => gameNicheLabelMap[l])
    .filter(Boolean) as GameNiche[];
  if (showOtherGame && otherGameNiche.trim()) {
    mappedGameNiches.push("other");
  }

  const mappedDevicePlatforms = data.devicePlatforms.map(
    (l) => platformLabelMap[l] || l.toLowerCase(),
  );

  const mappedReachTier =
    reachLabelMap[data.reachTier] || ("never_posted" as ReachTier);

  const mappedSocialLinks: Partial<Record<SocialPlatform, string>> = {};
  if (socialLinks.tiktok) mappedSocialLinks.TIKTOK = socialLinks.tiktok;
  if (socialLinks.instagram)
    mappedSocialLinks.INSTAGRAM = socialLinks.instagram;
  if (socialLinks.youtube) mappedSocialLinks.YOUTUBE = socialLinks.youtube;
  if (socialLinks.facebook) mappedSocialLinks.FACEBOOK = socialLinks.facebook;

  return {
    contentTypes: mappedContentTypes,
    gameNiches: mappedGameNiches,
    devicePlatforms: mappedDevicePlatforms,
    socialLinks: mappedSocialLinks,
    reachTier: mappedReachTier,
    acquisitionSource:
      showOtherDiscovery && otherDiscovery.trim()
        ? otherDiscovery.trim()
        : data.acquisitionSource,
  };
}
