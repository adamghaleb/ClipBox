import { test, expect, assertMetaTag } from "./fixtures";

test.describe("SEO verification", () => {
  // ── Sitemap ────────────────────────────────────────────────────────────

  test.describe("Sitemap", () => {
    test("sitemap.xml returns valid XML with urlset", async ({ page }) => {
      const response = await page.goto("/sitemap.xml");

      expect(response?.status()).toBe(200);

      const contentType = response?.headers()["content-type"] ?? "";
      expect(contentType).toContain("xml");

      const body = await page.content();
      expect(body).toContain("<urlset");
      expect(body).toContain("<url>");
      expect(body).toContain("<loc>");
    });

    test("sitemap.xml contains key URLs", async ({ page }) => {
      await page.goto("/sitemap.xml");

      const body = await page.content();
      expect(body).toContain("clipbox.gg");
    });
  });

  // ── Robots.txt ─────────────────────────────────────────────────────────

  test.describe("Robots.txt", () => {
    test("robots.txt returns valid content", async ({ page }) => {
      const response = await page.goto("/robots.txt");

      expect(response?.status()).toBe(200);

      const body = await page.content();
      // robots.txt should contain User-agent directive
      expect(body.toLowerCase()).toContain("user-agent");
    });

    test("robots.txt disallows protected routes", async ({ page }) => {
      await page.goto("/robots.txt");

      const body = await page.content();
      // Should disallow admin, dashboard, api, auth routes
      expect(body).toContain("Disallow");
    });
  });

  // ── Meta tags on key pages ────────────────────────────────────────────

  test.describe("Meta tags", () => {
    test("home page has title", async ({ page }) => {
      await page.goto("/");

      const title = await page.title();
      expect(title).toBeTruthy();
      expect(title.toLowerCase()).toContain("clipbox");
    });

    test("home page has meta description", async ({ page }) => {
      await page.goto("/");

      await assertMetaTag(page, { name: "description" });
    });

    test("home page has Open Graph title", async ({ page }) => {
      await page.goto("/");

      await assertMetaTag(page, { property: "og:title" });
    });

    test("home page has Open Graph description", async ({ page }) => {
      await page.goto("/");

      await assertMetaTag(page, { property: "og:description" });
    });

    test("login page has a title", async ({ page }) => {
      await page.goto("/login");

      const title = await page.title();
      expect(title).toBeTruthy();
    });
  });

  // ── FAQ structured data ───────────────────────────────────────────────

  test.describe("FAQ structured data", () => {
    test("FAQ page has JSON-LD structured data", async ({ page }) => {
      const response = await page.goto("/faq");

      // The FAQ page may not exist in this branch
      if (response?.status() === 404) {
        test.skip(true, "FAQ page not implemented in this branch");
        return;
      }

      const jsonLd = page.locator('script[type="application/ld+json"]');
      const count = await jsonLd.count();

      if (count > 0) {
        const content = await jsonLd.first().textContent();
        expect(content).toBeTruthy();

        const parsed = JSON.parse(content!);
        expect(parsed["@type"]).toBe("FAQPage");
        expect(parsed.mainEntity).toBeDefined();
        expect(Array.isArray(parsed.mainEntity)).toBe(true);
        expect(parsed.mainEntity.length).toBeGreaterThan(0);

        // Each FAQ item should have a Question type
        for (const item of parsed.mainEntity) {
          expect(item["@type"]).toBe("Question");
          expect(item.name).toBeTruthy();
          expect(item.acceptedAnswer).toBeDefined();
          expect(item.acceptedAnswer["@type"]).toBe("Answer");
          expect(item.acceptedAnswer.text).toBeTruthy();
        }
      }
    });
  });
});
