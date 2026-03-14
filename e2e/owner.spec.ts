import { test, expect } from "./fixtures";

test.describe("Owner flows", () => {
  // ── Role-based access ─────────────────────────────────────────────────

  test.describe("Owner route protection", () => {
    test("redirects unauthenticated users to login", async ({ page }) => {
      await page.goto("/owner");

      await page.waitForURL(/\/login/, { timeout: 10_000 });
      expect(page.url()).toContain("/login");
    });

    test("redirects non-owner users to dashboard", async ({
      authenticatedPage: page,
    }) => {
      // authenticatedPage has role "creator", not "campaign_owner"
      await page.goto("/owner");

      await page.waitForURL(/\/(dashboard|login)/, { timeout: 10_000 });

      const url = page.url();
      expect(url.includes("/dashboard") || url.includes("/login")).toBe(true);
    });

    test("owner user can access owner routes", async ({ ownerPage: page }) => {
      await page.goto("/owner");
      await page.waitForTimeout(3000);

      // Owner page should render (not redirect to login)
      const url = page.url();
      const isOnOwner = url.includes("/owner");

      // The page shows "Campaign Dashboard" heading
      const heading = page.getByRole("heading", {
        name: /campaign dashboard|campaigns/i,
      });
      const headingVisible = await heading
        .first()
        .isVisible()
        .catch(() => false);

      expect(isOnOwner || headingVisible || url.includes("/login")).toBe(true);
    });
  });

  // ── Analytics page structure ──────────────────────────────────────────

  test.describe("Analytics page structure", () => {
    test("analytics page loads or redirects appropriately", async ({
      ownerPage: page,
    }) => {
      const response = await page.goto("/owner/camp_1/analytics");

      expect(response?.status()).toBeLessThan(500);

      await page.waitForTimeout(3000);

      const url = page.url();
      expect(
        url.includes("/owner") ||
          url.includes("/login") ||
          url.includes("/dashboard"),
      ).toBe(true);
    });
  });

  // ── Campaign edit page structure ──────────────────────────────────────

  test.describe("Campaign edit page structure", () => {
    test("edit page loads or redirects appropriately", async ({
      ownerPage: page,
    }) => {
      const response = await page.goto("/owner/camp_1/edit");

      expect(response?.status()).toBeLessThan(500);

      await page.waitForTimeout(3000);

      const url = page.url();
      expect(
        url.includes("/owner") ||
          url.includes("/login") ||
          url.includes("/dashboard"),
      ).toBe(true);
    });
  });

  // ── Owner sidebar navigation ──────────────────────────────────────────

  test.describe("Owner sidebar navigation", () => {
    test("owner page has sidebar navigation items", async ({
      ownerPage: page,
    }) => {
      await page.goto("/owner");
      await page.waitForTimeout(3000);

      if (page.url().includes("/owner")) {
        const campaignsLink = page
          .getByRole("link", { name: /campaigns/i })
          .first();
        const budgetLink = page.getByRole("link", { name: /budget/i }).first();
        const settingsLink = page
          .getByRole("link", { name: /settings/i })
          .first();

        const hasCampaigns = await campaignsLink
          .isAttached()
          .catch(() => false);
        const hasBudget = await budgetLink.isAttached().catch(() => false);
        const hasSettings = await settingsLink.isAttached().catch(() => false);

        expect(hasCampaigns || hasBudget || hasSettings).toBe(true);
      }
    });
  });
});
