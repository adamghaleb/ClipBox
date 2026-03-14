import { test, expect, assertHeading } from "./fixtures";

test.describe("Campaign flows", () => {
  // ── Campaigns listing page ─────────────────────────────────────────────

  test.describe("Campaigns page", () => {
    test("renders the page heading", async ({ authenticatedPage: page }) => {
      await page.goto("/campaigns");

      // Wait for auth guard / hydration
      await page.waitForTimeout(2000);

      await assertHeading(page, /browse campaigns|campaigns/i);
    });

    test("renders search input", async ({ authenticatedPage: page }) => {
      await page.goto("/campaigns");
      await page.waitForTimeout(2000);

      const searchInput = page.getByPlaceholder(
        /search.*campaign|search.*brand/i,
      );
      await expect(searchInput.first()).toBeVisible();
    });

    test("renders filter UI elements", async ({ authenticatedPage: page }) => {
      await page.goto("/campaigns");
      await page.waitForTimeout(2000);

      // Platform filter pills should exist
      const platformLabel = page.getByText(/platform/i).first();
      await expect(platformLabel).toBeAttached();

      // Type filter pills
      const typeLabel = page.getByText(/^type$/i).first();
      await expect(typeLabel).toBeAttached();
    });

    test("search input accepts text", async ({ authenticatedPage: page }) => {
      await page.goto("/campaigns");
      await page.waitForTimeout(2000);

      const searchInput = page
        .getByPlaceholder(/search.*campaign|search.*brand/i)
        .first();
      await searchInput.fill("Minecraft");
      await expect(searchInput).toHaveValue("Minecraft");
    });

    test("shows campaign count or empty state", async ({
      authenticatedPage: page,
    }) => {
      await page.goto("/campaigns");
      await page.waitForTimeout(2000);

      // Either shows "X campaigns found" or "No campaigns found"
      const countText = page.getByText(/campaign.*found/i).first();
      await expect(countText).toBeVisible();
    });
  });

  // ── Campaign detail page ──────────────────────────────────────────────

  test.describe("Campaign detail page", () => {
    test("renders campaign detail content or 404", async ({
      authenticatedPage: page,
    }) => {
      // Navigate to a campaign detail page with a test ID
      const response = await page.goto("/campaigns/test-campaign-1");

      // The page should either render detail content or show a 404/empty state
      // We verify the response is not a server error
      expect(response?.status()).toBeLessThan(500);
    });
  });
});
