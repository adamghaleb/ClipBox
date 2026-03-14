import type { SocialPlatform } from "@/types";

/** Human-readable labels for content type keys */
export const CONTENT_TYPE_LABELS: Record<string, string> = {
  gameplay_clips: "Gameplay Clips",
  existing_content_clips: "Existing Content Clips",
  scripted_voiceover: "Scripted Voiceover",
  exploratory: "Exploratory",
};

/** Human-readable labels for game niche keys */
export const GAME_NICHE_LABELS: Record<string, string> = {
  minecraft: "Minecraft",
  roblox: "Roblox",
  ugc_sandbox: "UGC Sandbox",
  fps_competitive: "FPS Competitive",
  pc_singleplayer: "PC Singleplayer",
  social_party_games: "Social Party Games",
  youtube_content: "YouTube Content",
  other: "Other",
};

/** All supported social platforms */
export const ALL_PLATFORMS: SocialPlatform[] = [
  "TIKTOK",
  "YOUTUBE",
  "INSTAGRAM",
  "FACEBOOK",
];
