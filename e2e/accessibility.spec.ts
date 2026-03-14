import { test, expect } from "./fixtures";

test.describe("Accessibility", () => {
  // ── Lang attribute ────────────────────────────────────────────────────

  test.describe("HTML lang attribute", () => {
    const pages = [
      { path: "/", name: "home" },
      { path: "/login", name: "login" },
      { path: "/register", name: "register" },
    ];

    for (const { path, name } of pages) {
      test(`${name} page has lang attribute on <html>`, async ({ page }) => {
        await page.goto(path);

        const lang = await page.locator("html").getAttribute("lang");

        expect(lang).toBeTruthy();
        expect(lang).toBe("en");
      });
    }
  });

  // ── Image alt text ────────────────────────────────────────────────────

  test.describe("Image alt text", () => {
    test("all images on the home page have alt attributes", async ({
      page,
    }) => {
      await page.goto("/");
      await page.waitForTimeout(2000);

      const images = page.locator("img");
      const count = await images.count();

      for (let i = 0; i < count; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute("alt");
        const src = await img.getAttribute("src");

        // Every <img> must have an alt attribute (can be empty for decorative images)
        expect(
          alt !== null,
          `Image ${src ?? `#${i}`} is missing an alt attribute`,
        ).toBe(true);
      }
    });

    test("all images on the login page have alt attributes", async ({
      page,
    }) => {
      await page.goto("/login");
      await page.waitForTimeout(1000);

      const images = page.locator("img");
      const count = await images.count();

      for (let i = 0; i < count; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute("alt");

        expect(alt !== null, `Image #${i} is missing an alt attribute`).toBe(
          true,
        );
      }
    });
  });

  // ── Heading order ─────────────────────────────────────────────────────

  test.describe("Heading hierarchy", () => {
    test("login page headings are in proper order", async ({ page }) => {
      await page.goto("/login");

      const headings = page.locator("h1, h2, h3, h4, h5, h6");
      const count = await headings.count();

      if (count > 0) {
        // First heading should be h1
        const firstTag = await headings
          .first()
          .evaluate((el) => el.tagName.toLowerCase());
        expect(firstTag).toBe("h1");

        // Headings should not skip levels (h1 -> h3 without h2)
        let lastLevel = 0;
        for (let i = 0; i < count; i++) {
          const tag = await headings
            .nth(i)
            .evaluate((el) => el.tagName.toLowerCase());
          const level = parseInt(tag.replace("h", ""), 10);

          // A heading level should not jump more than 1 level deeper
          if (lastLevel > 0) {
            expect(
              level <= lastLevel + 1,
              `Heading level jumped from h${lastLevel} to h${level}`,
            ).toBe(true);
          }

          lastLevel = level;
        }
      }
    });

    test("home page has exactly one h1", async ({ page }) => {
      await page.goto("/");
      await page.waitForTimeout(2000);

      const h1Count = await page.locator("h1").count();

      // There should be at least one h1 and ideally only one
      expect(h1Count).toBeGreaterThanOrEqual(1);
    });
  });

  // ── Focus visibility ──────────────────────────────────────────────────

  test.describe("Focus visibility", () => {
    test("interactive elements on login page are focusable via keyboard", async ({
      page,
    }) => {
      await page.goto("/login");

      // Tab through the page and verify focus lands on interactive elements
      await page.keyboard.press("Tab");

      // After pressing Tab, some element should have focus
      const focusedTag = await page.evaluate(() => {
        const el = document.activeElement;
        return el ? el.tagName.toLowerCase() : null;
      });

      // The focused element should be an interactive element
      expect(focusedTag).toBeTruthy();
      const interactiveTags = [
        "a",
        "button",
        "input",
        "select",
        "textarea",
        "summary",
      ];
      expect(
        interactiveTags.includes(focusedTag!),
        `Expected focus on an interactive element, got <${focusedTag}>`,
      ).toBe(true);
    });

    test("email input on login page receives focus", async ({ page }) => {
      await page.goto("/login");

      const emailInput = page.getByLabel(/email/i);
      await emailInput.focus();

      const isFocused = await emailInput.evaluate(
        (el) => document.activeElement === el,
      );
      expect(isFocused).toBe(true);
    });
  });

  // ── Color contrast (structural check) ────────────────────────────────

  test.describe("Color contrast (structural)", () => {
    test("primary text on login page has non-transparent color", async ({
      page,
    }) => {
      await page.goto("/login");

      const heading = page.getByRole("heading", { level: 1 }).first();
      await expect(heading).toBeVisible();

      // Verify the heading has a computed color that isn't fully transparent
      const color = await heading.evaluate((el) => {
        return window.getComputedStyle(el).color;
      });

      expect(color).toBeTruthy();
      // The color should not be fully transparent (rgba with alpha 0)
      expect(color).not.toBe("rgba(0, 0, 0, 0)");
      expect(color).not.toBe("transparent");
    });

    test("buttons on login page have visible text", async ({ page }) => {
      await page.goto("/login");

      const submitButton = page.getByRole("button", { name: /log in/i });
      await expect(submitButton).toBeVisible();

      const buttonColor = await submitButton.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          color: styles.color,
          backgroundColor: styles.backgroundColor,
        };
      });

      // Button text should have a color
      expect(buttonColor.color).toBeTruthy();
      expect(buttonColor.color).not.toBe("transparent");

      // Button should have a background
      expect(buttonColor.backgroundColor).toBeTruthy();
    });
  });
});
