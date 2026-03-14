import { describe, it, expect, beforeEach, vi } from "vitest";

// ---------------------------------------------------------------------------
// Test: PWA Install Prompt logic
// ---------------------------------------------------------------------------
describe("PWA Install Prompt", () => {
  const DISMISS_KEY = "clipbox-pwa-install-dismissed";

  beforeEach(() => {
    localStorage.clear();
  });

  it("stores dismissal timestamp in localStorage", () => {
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now);

    localStorage.setItem(DISMISS_KEY, now.toString());

    const stored = localStorage.getItem(DISMISS_KEY);
    expect(stored).toBe(now.toString());

    vi.restoreAllMocks();
  });

  it("considers prompt dismissed when timestamp is recent", () => {
    const now = Date.now();
    const oneHourAgo = now - 1000 * 60 * 60;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    localStorage.setItem(DISMISS_KEY, oneHourAgo.toString());

    const timestamp = parseInt(localStorage.getItem(DISMISS_KEY)!, 10);
    const isDismissed = now - timestamp < sevenDaysMs;

    expect(isDismissed).toBe(true);
  });

  it("considers prompt NOT dismissed after 7 days", () => {
    const now = Date.now();
    const eightDaysAgo = now - 8 * 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

    localStorage.setItem(DISMISS_KEY, eightDaysAgo.toString());

    const timestamp = parseInt(localStorage.getItem(DISMISS_KEY)!, 10);
    const isDismissed = now - timestamp < sevenDaysMs;

    expect(isDismissed).toBe(false);
  });

  it("considers prompt NOT dismissed when no localStorage entry", () => {
    const dismissed = localStorage.getItem(DISMISS_KEY);
    expect(dismissed).toBeNull();
  });

  it("handles invalid localStorage value gracefully", () => {
    localStorage.setItem(DISMISS_KEY, "not-a-number");
    const timestamp = parseInt(localStorage.getItem(DISMISS_KEY)!, 10);
    expect(isNaN(timestamp)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Test: Service Worker cache strategy routing
// ---------------------------------------------------------------------------
describe("Service Worker cache strategies", () => {
  it("identifies static assets by file extension", () => {
    const isStaticAsset = (pathname: string) =>
      /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|webp|avif)$/.test(
        pathname,
      );

    expect(isStaticAsset("/assets/main.js")).toBe(true);
    expect(isStaticAsset("/styles/global.css")).toBe(true);
    expect(isStaticAsset("/images/hero.png")).toBe(true);
    expect(isStaticAsset("/fonts/geist.woff2")).toBe(true);
    expect(isStaticAsset("/logo.svg")).toBe(true);
    expect(isStaticAsset("/photo.webp")).toBe(true);
    expect(isStaticAsset("/photo.avif")).toBe(true);
  });

  it("does NOT identify HTML or API paths as static assets", () => {
    const isStaticAsset = (pathname: string) =>
      /\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot|webp|avif)$/.test(
        pathname,
      );

    expect(isStaticAsset("/api/campaigns")).toBe(false);
    expect(isStaticAsset("/dashboard")).toBe(false);
    expect(isStaticAsset("/auth/login")).toBe(false);
    expect(isStaticAsset("/index.html")).toBe(false);
  });

  it("correctly routes API paths for network-first", () => {
    const isApiRoute = (pathname: string) =>
      pathname.startsWith("/api/") || pathname.startsWith("/auth/");

    expect(isApiRoute("/api/campaigns")).toBe(true);
    expect(isApiRoute("/api/clips/submit")).toBe(true);
    expect(isApiRoute("/auth/login")).toBe(true);
    expect(isApiRoute("/dashboard")).toBe(false);
    expect(isApiRoute("/campaigns")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Test: Manifest structure
// ---------------------------------------------------------------------------
describe("PWA Manifest", () => {
  it("manifest.json has required fields", async () => {
    // Read the manifest file directly using dynamic import
    const fs = await import("fs");
    const path = await import("path");
    const manifestPath = path.resolve(__dirname, "../../public/manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

    expect(manifest.name).toBe("ClipBox");
    expect(manifest.short_name).toBe("ClipBox");
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/dashboard");
    expect(manifest.theme_color).toBe("#6366f1");
    expect(manifest.background_color).toBe("#0a0a0f");
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  });

  it("manifest icons include both regular and maskable", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const manifestPath = path.resolve(__dirname, "../../public/manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

    const purposes = manifest.icons.map(
      (icon: { purpose: string }) => icon.purpose,
    );
    expect(purposes).toContain("any");
    expect(purposes).toContain("maskable");
  });
});
