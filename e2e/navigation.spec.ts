import { test, expect } from "./fixtures";

test.describe("Navigation & Layout", () => {
  // ── Navbar ──────────────────────────────────────────────────────────────

  test.describe("Navbar", () => {
    test("renders the ClipBox logo/brand on the home page", async ({
      page,
    }) => {
      await page.goto("/");

      // The navbar contains the brand text "ClipBox"
      const brand = page.getByRole("link", { name: /clipbox/i }).first();
      await expect(brand).toBeVisible();
    });

    test("renders navigation links on desktop", async ({ page }) => {
      await page.goto("/");

      // Desktop nav links should be present (may be hidden on mobile via CSS)
      const browseLink = page.getByRole("link", {
        name: /browse campaigns/i,
      });
      await expect(browseLink.first()).toBeAttached();
    });

    test("navbar is present on marketing pages", async ({ page }) => {
      await page.goto("/");

      // Look for the nav element or header
      const nav = page.locator("nav").first();
      await expect(nav).toBeVisible();
    });
  });

  // ── Mobile hamburger menu ──────────────────────────────────────────────

  test.describe("Mobile hamburger menu", () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test("hamburger button is visible on mobile", async ({ page }) => {
      await page.goto("/");

      const hamburger = page.getByRole("button", {
        name: /open menu|close menu/i,
      });
      await expect(hamburger.first()).toBeVisible();
    });

    test("opens and closes mobile menu", async ({ page }) => {
      await page.goto("/");

      // Open menu
      const hamburger = page.getByRole("button", { name: /open menu/i });
      await hamburger.first().click();

      // The mobile panel should now be visible (dialog role)
      const mobileMenu = page.getByRole("dialog", {
        name: /mobile navigation/i,
      });
      await expect(mobileMenu).toBeVisible();

      // Close menu
      const closeButton = page.getByRole("button", { name: /close menu/i });
      await closeButton.first().click();

      // Menu should be hidden
      await expect(mobileMenu).toBeHidden();
    });
  });

  // ── Dashboard sidebar navigation ──────────────────────────────────────

  test.describe("Dashboard sidebar navigation", () => {
    test("sidebar renders navigation items", async ({
      authenticatedPage: page,
    }) => {
      await page.goto("/dashboard");

      // Wait for the layout to render (the protected route may show a loading state first)
      await page.waitForTimeout(2000);

      // Sidebar should have navigation links for the dashboard layout
      const dashboardLink = page
        .getByRole("link", { name: /dashboard/i })
        .first();
      await expect(dashboardLink).toBeAttached();

      const campaignsLink = page
        .getByRole("link", { name: /campaigns/i })
        .first();
      await expect(campaignsLink).toBeAttached();
    });
  });

  // ── Route transitions ─────────────────────────────────────────────────

  test.describe("Route transitions", () => {
    test("navigating between marketing pages works", async ({ page }) => {
      await page.goto("/");

      // Navigate to login
      const loginLink = page.getByRole("link", { name: /log in/i }).first();

      if (await loginLink.isVisible()) {
        await loginLink.click();
        await page.waitForURL(/\/login/);
        await expect(page).toHaveURL(/\/login/);
      }
    });

    test("navigating from login to register works", async ({ page }) => {
      await page.goto("/login");

      const signUpLink = page.getByRole("link", { name: /sign up/i });
      await signUpLink.click();

      await page.waitForURL(/\/register/);
      await expect(page).toHaveURL(/\/register/);
    });
  });
});
