import { test as base, expect, type Page } from "@playwright/test";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type AuthRole = "creator" | "admin" | "campaign_owner";

interface AuthCookies {
  role: AuthRole;
  userId: string;
  email: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Injects mock Supabase auth cookies so the client-side auth guard
 * (`useProtectedRoute`) sees an authenticated session.
 *
 * This is a lightweight stub — it sets the cookies that Supabase SSR checks
 * without needing a real Supabase instance.
 */
async function setAuthCookies(page: Page, opts: AuthCookies): Promise<void> {
  const mockSession = {
    access_token: `mock-access-token-${opts.userId}`,
    refresh_token: `mock-refresh-token-${opts.userId}`,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    user: {
      id: opts.userId,
      email: opts.email,
      user_metadata: {
        role: opts.role,
        username: opts.email.split("@")[0],
      },
    },
  };

  await page.context().addCookies([
    {
      name: "sb-auth-token",
      value: JSON.stringify(mockSession),
      domain: "localhost",
      path: "/",
      httpOnly: false,
      secure: false,
      sameSite: "Lax",
    },
  ]);
}

// ---------------------------------------------------------------------------
// Common assertions
// ---------------------------------------------------------------------------

/** Assert the page title contains the given substring (case-insensitive). */
async function assertTitleContains(page: Page, text: string): Promise<void> {
  const title = await page.title();
  expect(title.toLowerCase()).toContain(text.toLowerCase());
}

/** Assert the current URL path matches the expected path. */
async function assertPath(page: Page, expectedPath: string): Promise<void> {
  await expect(page).toHaveURL(new RegExp(`${expectedPath}(\\?.*)?$`));
}

/** Assert that a heading with the given level and text is visible. */
async function assertHeading(
  page: Page,
  text: string | RegExp,
  level?: 1 | 2 | 3 | 4 | 5 | 6,
): Promise<void> {
  const locator = level
    ? page.getByRole("heading", { level, name: text })
    : page.getByRole("heading", { name: text });

  await expect(locator.first()).toBeVisible();
}

/** Assert a meta tag with the given name or property has content. */
async function assertMetaTag(
  page: Page,
  attr: { name?: string; property?: string },
): Promise<void> {
  const selector = attr.name
    ? `meta[name="${attr.name}"]`
    : `meta[property="${attr.property}"]`;

  const el = page.locator(selector).first();
  await expect(el).toHaveAttribute("content", /.+/);
}

// ---------------------------------------------------------------------------
// Extended test fixture
// ---------------------------------------------------------------------------

interface ClipBoxFixtures {
  /** Navigate and authenticate as a creator. */
  authenticatedPage: Page;
  /** Navigate and authenticate as an admin. */
  adminPage: Page;
  /** Navigate and authenticate as a campaign owner. */
  ownerPage: Page;
}

export const test = base.extend<ClipBoxFixtures>({
  authenticatedPage: async ({ page }, use) => {
    await setAuthCookies(page, {
      role: "creator",
      userId: "test-creator-001",
      email: "creator@test.com",
    });
    await use(page);
  },

  adminPage: async ({ page }, use) => {
    await setAuthCookies(page, {
      role: "admin",
      userId: "test-admin-001",
      email: "admin@test.com",
    });
    await use(page);
  },

  ownerPage: async ({ page }, use) => {
    await setAuthCookies(page, {
      role: "campaign_owner",
      userId: "test-owner-001",
      email: "owner@test.com",
    });
    await use(page);
  },
});

export {
  expect,
  setAuthCookies,
  assertTitleContains,
  assertPath,
  assertHeading,
  assertMetaTag,
};
export type { AuthRole, AuthCookies };
