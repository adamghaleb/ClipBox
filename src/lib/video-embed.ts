/**
 * Video embed URL parser.
 *
 * Converts social video URLs into embeddable iframe URLs for TikTok,
 * YouTube, and Instagram. Returns null for unrecognized formats.
 */
import type { SocialPlatform } from "@/lib/supabase/db";

export type EmbedResult = {
  platform: SocialPlatform;
  embedUrl: string;
};

// ─── YouTube ─────────────────────────────────────────────────

const YOUTUBE_WATCH_RE =
  /^https?:\/\/(?:www\.)?youtube\.com\/watch\?(?:.*&)?v=([a-zA-Z0-9_-]{11})/;
const YOUTUBE_SHORT_URL_RE = /^https?:\/\/youtu\.be\/([a-zA-Z0-9_-]{11})/;
const YOUTUBE_SHORTS_RE =
  /^https?:\/\/(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/;

function parseYouTube(url: string): EmbedResult | null {
  let match = url.match(YOUTUBE_WATCH_RE);
  if (match) {
    return {
      platform: "YOUTUBE",
      embedUrl: `https://www.youtube.com/embed/${match[1]}`,
    };
  }

  match = url.match(YOUTUBE_SHORT_URL_RE);
  if (match) {
    return {
      platform: "YOUTUBE",
      embedUrl: `https://www.youtube.com/embed/${match[1]}`,
    };
  }

  match = url.match(YOUTUBE_SHORTS_RE);
  if (match) {
    return {
      platform: "YOUTUBE",
      embedUrl: `https://www.youtube.com/embed/${match[1]}`,
    };
  }

  return null;
}

// ─── TikTok ──────────────────────────────────────────────────

const TIKTOK_RE = /^https?:\/\/(?:www\.)?tiktok\.com\/@[^/]+\/video\/(\d+)/;
const TIKTOK_SHORT_RE = /^https?:\/\/vm\.tiktok\.com\/([a-zA-Z0-9]+)/;

function parseTikTok(url: string): EmbedResult | null {
  const match = url.match(TIKTOK_RE);
  if (match) {
    return {
      platform: "TIKTOK",
      embedUrl: `https://www.tiktok.com/embed/v2/${match[1]}`,
    };
  }

  // Short URLs cannot be resolved to a video ID client-side, but we can still
  // flag them as TikTok so the UI can offer a "open in new tab" fallback.
  const shortMatch = url.match(TIKTOK_SHORT_RE);
  if (shortMatch) {
    return {
      platform: "TIKTOK",
      embedUrl: url, // Use original URL as fallback — no embeddable ID available
    };
  }

  return null;
}

// ─── Instagram ───────────────────────────────────────────────

const INSTAGRAM_RE =
  /^https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel|reels)\/([a-zA-Z0-9_-]+)/;

function parseInstagram(url: string): EmbedResult | null {
  const match = url.match(INSTAGRAM_RE);
  if (match) {
    return {
      platform: "INSTAGRAM",
      embedUrl: `https://www.instagram.com/p/${match[1]}/embed`,
    };
  }
  return null;
}

// ─── Public API ──────────────────────────────────────────────

/**
 * Parse a video URL and return the platform and embeddable URL.
 * Returns null for unrecognized or invalid URLs.
 */
export function getEmbedUrl(videoUrl: string): EmbedResult | null {
  if (!videoUrl) return null;

  // Normalize — trim whitespace
  const url = videoUrl.trim();

  return parseYouTube(url) ?? parseTikTok(url) ?? parseInstagram(url) ?? null;
}
