import type { SocialPlatform } from "@/types";

// ─── Types ──────────────────────────────────────────────────────────────────

export type DetectedPlatform = {
  platform: SocialPlatform;
  label: string;
} | null;

// ─── Platform label map ─────────────────────────────────────────────────────

export const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
};

// ─── Detection ──────────────────────────────────────────────────────────────

export function detectPlatform(url: string): DetectedPlatform {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (lower.includes("tiktok.com"))
    return { platform: "TIKTOK", label: "TikTok" };
  if (lower.includes("youtube.com") || lower.includes("youtu.be"))
    return { platform: "YOUTUBE", label: "YouTube" };
  if (lower.includes("instagram.com"))
    return { platform: "INSTAGRAM", label: "Instagram" };
  if (lower.includes("facebook.com") || lower.includes("fb.watch"))
    return { platform: "FACEBOOK", label: "Facebook" };
  return null;
}

// ─── URL validation ─────────────────────────────────────────────────────────

export function isValidVideoUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
