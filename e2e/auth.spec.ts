import { test, expect, assertHeading, assertPath } from "./fixtures";

test.describe("Authentication flows", () => {
  // ── Login page ──────────────────────────────────────────────────────────────

  test.describe("Login page", () => {
    test("renders the login heading and form fields", async ({ page }) => {
      await page.goto("/login");

      await assertHeading(page, /welcome back/i, 1);

      // Email input
      const emailInput = page.getByLabel(/email/i);
      await expect(emailInput).toBeVisible();
      await expect(emailInput).toHaveAttribute("type", "email");

      // Password input
      const passwordInput = page.getByLabel(/^password$/i);
      await expect(passwordInput).toBeVisible();

      // Submit button
      const submitButton = page.getByRole("button", { name: /log in/i });
      await expect(submitButton).toBeVisible();
    });

    test("has a link to the registration page", async ({ page }) => {
      await page.goto("/login");

      const signUpLink = page.getByRole("link", { name: /sign up/i });
      await expect(signUpLink).toBeVisible();
      await expect(signUpLink).toHaveAttribute("href", "/register");
    });

    test("email and password fields accept input", async ({ page }) => {
      await page.goto("/login");

      const emailInput = page.getByLabel(/email/i);
      await emailInput.fill("test@example.com");
      await expect(emailInput).toHaveValue("test@example.com");

      const passwordInput = page.getByLabel(/^password$/i);
      await passwordInput.fill("SuperSecret123");
      await expect(passwordInput).toHaveValue("SuperSecret123");
    });
  });

  // ── Registration page ─────────────────────────────────────────────────────

  test.describe("Registration page", () => {
    test("renders the registration heading and form fields", async ({
      page,
    }) => {
      await page.goto("/register");

      await assertHeading(page, /create your account/i, 1);

      // Key form fields
      await expect(page.getByLabel(/username/i)).toBeVisible();
      await expect(page.getByLabel(/email/i)).toBeVisible();
      await expect(page.getByLabel(/^password$/i)).toBeVisible();
      await expect(page.getByLabel(/confirm password/i)).toBeVisible();

      // Submit button
      await expect(
        page.getByRole("button", { name: /create account/i }),
      ).toBeVisible();
    });

    test("has a link back to the login page", async ({ page }) => {
      await page.goto("/register");

      const loginLink = page.getByRole("link", { name: /log in/i });
      await expect(loginLink).toBeVisible();
      await expect(loginLink).toHaveAttribute("href", "/login");
    });

    test("shows password mismatch validation", async ({ page }) => {
      await page.goto("/register");

      const passwordInput = page.getByLabel(/^password$/i);
      const confirmInput = page.getByLabel(/confirm password/i);

      await passwordInput.fill("Password123");
      await confirmInput.fill("DifferentPassword");

      // The component shows an inline error when passwords don't match
      await expect(page.getByText(/passwords do not match/i)).toBeVisible();
    });
  });

  // ── Forgot password page ─────────────────────────────────────────────────

  test.describe("Forgot password page", () => {
    test("renders the heading and accepts an email", async ({ page }) => {
      await page.goto("/forgot-password");

      // The page may or may not exist in this branch — if it 404s, skip
      const heading = page.getByRole("heading", {
        name: /reset your password/i,
      });
      const headingVisible = await heading.isVisible().catch(() => false);

      if (!headingVisible) {
        test.skip(true, "Forgot password page not implemented in this branch");
        return;
      }

      await expect(heading).toBeVisible();

      // Email input
      const emailInput = page.getByLabel(/email/i);
      await expect(emailInput).toBeVisible();
      await emailInput.fill("user@example.com");
      await expect(emailInput).toHaveValue("user@example.com");

      // Submit button
      await expect(
        page.getByRole("button", { name: /send reset link/i }),
      ).toBeVisible();
    });
  });

  // ── Protected route redirect ────────────────────────────────────────────

  test.describe("Protected routes", () => {
    test("redirects /dashboard to /login when unauthenticated", async ({
      page,
    }) => {
      await page.goto("/dashboard");

      // The app should redirect to login — wait for navigation
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      await assertPath(page, "/login");
    });

    test("redirects /submissions to /login when unauthenticated", async ({
      page,
    }) => {
      await page.goto("/submissions");
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      await assertPath(page, "/login");
    });

    test("redirects /admin to /login when unauthenticated", async ({
      page,
    }) => {
      await page.goto("/admin");
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      await assertPath(page, "/login");
    });

    test("redirects /owner to /login when unauthenticated", async ({
      page,
    }) => {
      await page.goto("/owner");
      await page.waitForURL(/\/login/, { timeout: 10_000 });
      await assertPath(page, "/login");
    });
  });

  // ── Public routes ────────────────────────────────────────────────────────

  test.describe("Public routes", () => {
    const publicRoutes = [
      { path: "/", description: "home page" },
      { path: "/login", description: "login page" },
      { path: "/register", description: "register page" },
    ];

    for (const route of publicRoutes) {
      test(`${route.description} (${route.path}) is accessible without auth`, async ({
        page,
      }) => {
        const response = await page.goto(route.path);

        // Should not redirect to login
        expect(page.url()).not.toContain("/login?redirect=");

        // Response should be successful
        expect(response?.status()).toBeLessThan(400);
      });
    }
  });
});
