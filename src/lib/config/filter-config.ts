import type { SocialPlatform } from "@/lib/supabase/db";

// ─── Campaign Filter Options ────────────────────────────────────────────────
// Shared arrays used by the campaigns page filter UI.

export const PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: "TIKTOK", label: "TikTok" },
  { value: "YOUTUBE", label: "YouTube" },
  { value: "INSTAGRAM", label: "Instagram" },
  { value: "FACEBOOK", label: "Facebook" },
];

export const CAMPAIGN_TYPES = [
  { value: "GAMEPLAY", label: "Gameplay" },
  { value: "EXISTING_CONTENT", label: "Existing Content" },
  { value: "SCRIPTED_VOICEOVER", label: "Voiceover" },
  { value: "LIGHT_INTEGRATION", label: "Brand Integration" },
] as const;

export const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "ENDING_SOON", label: "Ending Soon" },
  { value: "ENDED", label: "Ended" },
] as const;

export const GAME_CATEGORIES = [
  { value: "minecraft", label: "Minecraft" },
  { value: "roblox", label: "Roblox" },
  { value: "fps_competitive", label: "FPS" },
  { value: "social_party_games", label: "Party Games" },
  { value: "youtube_content", label: "YouTube Content" },
  { value: "pc_singleplayer", label: "PC Singleplayer" },
] as const;
