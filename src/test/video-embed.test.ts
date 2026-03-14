/**
 * Tests for the video embed URL parser (src/lib/video-embed.ts).
 *
 * Pure function tests — no React or Supabase mocking required.
 */
import { describe, it, expect } from "vitest";
import { getEmbedUrl } from "@/lib/video-embed";

// ─── YouTube URLs ────────────────────────────────────────────

describe("getEmbedUrl — YouTube", () => {
  it("parses youtube.com/watch?v= URL", () => {
    const result = getEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("parses youtube.com/watch without www", () => {
    const result = getEmbedUrl("https://youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("parses youtube.com/watch with extra query params", () => {
    const result = getEmbedUrl(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120&list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf",
    );
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("parses youtu.be short URL", () => {
    const result = getEmbedUrl("https://youtu.be/dQw4w9WgXcQ");
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("parses youtube.com/shorts/ URL", () => {
    const result = getEmbedUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ");
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("parses youtube shorts without www", () => {
    const result = getEmbedUrl("https://youtube.com/shorts/dQw4w9WgXcQ");
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });

  it("parses http:// youtube URLs", () => {
    const result = getEmbedUrl("http://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(result).toEqual({
      platform: "YOUTUBE",
      embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    });
  });
});

// ─── TikTok URLs ─────────────────────────────────────────────

describe("getEmbedUrl — TikTok", () => {
  it("parses standard TikTok video URL", () => {
    const result = getEmbedUrl(
      "https://www.tiktok.com/@username/video/7123456789012345678",
    );
    expect(result).toEqual({
      platform: "TIKTOK",
      embedUrl: "https://www.tiktok.com/embed/v2/7123456789012345678",
    });
  });

  it("parses TikTok URL without www", () => {
    const result = getEmbedUrl(
      "https://tiktok.com/@creator123/video/7123456789012345678",
    );
    expect(result).toEqual({
      platform: "TIKTOK",
      embedUrl: "https://www.tiktok.com/embed/v2/7123456789012345678",
    });
  });

  it("parses TikTok short URL (vm.tiktok.com)", () => {
    const result = getEmbedUrl("https://vm.tiktok.com/ZMhAbCdEf");
    expect(result).not.toBeNull();
    expect(result!.platform).toBe("TIKTOK");
    // Short URLs can't be resolved to an embed ID client-side
  });
});

// ─── Instagram URLs ──────────────────────────────────────────

describe("getEmbedUrl — Instagram", () => {
  it("parses Instagram post URL", () => {
    const result = getEmbedUrl("https://www.instagram.com/p/CxAbCdEfGhI");
    expect(result).toEqual({
      platform: "INSTAGRAM",
      embedUrl: "https://www.instagram.com/p/CxAbCdEfGhI/embed",
    });
  });

  it("parses Instagram reel URL", () => {
    const result = getEmbedUrl("https://www.instagram.com/reel/CxAbCdEfGhI");
    expect(result).toEqual({
      platform: "INSTAGRAM",
      embedUrl: "https://www.instagram.com/p/CxAbCdEfGhI/embed",
    });
  });

  it("parses Instagram reels URL (plural)", () => {
    const result = getEmbedUrl("https://www.instagram.com/reels/CxAbCdEfGhI");
    expect(result).toEqual({
      platform: "INSTAGRAM",
      embedUrl: "https://www.instagram.com/p/CxAbCdEfGhI/embed",
    });
  });

  it("parses Instagram URL without www", () => {
    const result = getEmbedUrl("https://instagram.com/p/CxAbCdEfGhI");
    expect(result).toEqual({
      platform: "INSTAGRAM",
      embedUrl: "https://www.instagram.com/p/CxAbCdEfGhI/embed",
    });
  });
});

// ─── Invalid / Unsupported URLs ──────────────────────────────

describe("getEmbedUrl — invalid URLs", () => {
  it("returns null for empty string", () => {
    expect(getEmbedUrl("")).toBeNull();
  });

  it("returns null for random URL", () => {
    expect(getEmbedUrl("https://example.com/video/123")).toBeNull();
  });

  it("returns null for malformed YouTube URL", () => {
    expect(getEmbedUrl("https://www.youtube.com/channel/UCtest")).toBeNull();
  });

  it("returns null for Facebook video URL (not supported)", () => {
    expect(getEmbedUrl("https://www.facebook.com/watch?v=123456")).toBeNull();
  });

  it("returns null for Twitch URL (not supported)", () => {
    expect(getEmbedUrl("https://www.twitch.tv/videos/123456")).toBeNull();
  });

  it("handles URLs with whitespace by trimming", () => {
    const result = getEmbedUrl(
      "  https://www.youtube.com/watch?v=dQw4w9WgXcQ  ",
    );
    expect(result).not.toBeNull();
    expect(result!.platform).toBe("YOUTUBE");
  });
});
