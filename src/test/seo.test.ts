import { describe, it, expect } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { faqSections } from "@/app/(marketing)/faq/faq-data";

// ═════════════════════════════════════════════════════════════════════════════
// Sitemap
// ═════════════════════════════════════════════════════════════════════════════

describe("sitemap", () => {
  const entries = sitemap();

  it("returns an array of sitemap entries", () => {
    expect(Array.isArray(entries)).toBe(true);
    expect(entries.length).toBeGreaterThan(0);
  });

  it("includes the homepage with priority 1", () => {
    const home = entries.find((e) => e.url === "https://clipbox.gg");
    expect(home).toBeDefined();
    expect(home!.priority).toBe(1);
  });

  it("includes all key marketing pages", () => {
    const expectedUrls = [
      "https://clipbox.gg",
      "https://clipbox.gg/campaigns",
      "https://clipbox.gg/for-brands",
      "https://clipbox.gg/faq",
      "https://clipbox.gg/blog",
      "https://clipbox.gg/contact",
    ];

    for (const url of expectedUrls) {
      const entry = entries.find((e) => e.url === url);
      expect(entry).toBeDefined();
    }
  });

  it("every entry has a valid URL starting with https://clipbox.gg", () => {
    for (const entry of entries) {
      expect(entry.url).toMatch(/^https:\/\/clipbox\.gg/);
    }
  });

  it("every entry has a lastModified date", () => {
    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });

  it("every entry has a priority between 0 and 1", () => {
    for (const entry of entries) {
      expect(entry.priority).toBeGreaterThanOrEqual(0);
      expect(entry.priority).toBeLessThanOrEqual(1);
    }
  });

  it("every entry has a valid changeFrequency", () => {
    const validFrequencies = [
      "always",
      "hourly",
      "daily",
      "weekly",
      "monthly",
      "yearly",
      "never",
    ];
    for (const entry of entries) {
      expect(validFrequencies).toContain(entry.changeFrequency);
    }
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Robots
// ═════════════════════════════════════════════════════════════════════════════

describe("robots", () => {
  const config = robots();

  it("returns a robots configuration object", () => {
    expect(config).toBeDefined();
    expect(config.rules).toBeDefined();
  });

  it("allows the root path", () => {
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const wildcardRule = rules.find((r) => r.userAgent === "*");
    expect(wildcardRule).toBeDefined();
    expect(wildcardRule!.allow).toBe("/");
  });

  it("disallows protected routes", () => {
    const rules = Array.isArray(config.rules) ? config.rules : [config.rules];
    const wildcardRule = rules.find((r) => r.userAgent === "*");
    expect(wildcardRule).toBeDefined();

    const disallowed = wildcardRule!.disallow;
    const disallowedList = Array.isArray(disallowed)
      ? disallowed
      : [disallowed];

    expect(disallowedList).toContain("/dashboard");
    expect(disallowedList).toContain("/admin");
    expect(disallowedList).toContain("/owner");
    expect(disallowedList).toContain("/api/");
    expect(disallowedList).toContain("/auth/");
  });

  it("includes sitemap URL", () => {
    expect(config.sitemap).toBe("https://clipbox.gg/sitemap.xml");
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// FAQ Structured Data (JSON-LD schema validity)
// ═════════════════════════════════════════════════════════════════════════════

describe("FAQ structured data", () => {
  function buildFaqSchema() {
    const allItems = faqSections.flatMap((section) => section.items);
    return {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: allItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    };
  }

  const schema = buildFaqSchema();

  it("has the correct @context", () => {
    expect(schema["@context"]).toBe("https://schema.org");
  });

  it("has the correct @type of FAQPage", () => {
    expect(schema["@type"]).toBe("FAQPage");
  });

  it("has a mainEntity array with at least one question", () => {
    expect(Array.isArray(schema.mainEntity)).toBe(true);
    expect(schema.mainEntity.length).toBeGreaterThan(0);
  });

  it("every question has the correct @type", () => {
    for (const q of schema.mainEntity) {
      expect(q["@type"]).toBe("Question");
    }
  });

  it("every question has a non-empty name", () => {
    for (const q of schema.mainEntity) {
      expect(typeof q.name).toBe("string");
      expect(q.name.length).toBeGreaterThan(0);
    }
  });

  it("every answer has the correct @type", () => {
    for (const q of schema.mainEntity) {
      expect(q.acceptedAnswer["@type"]).toBe("Answer");
    }
  });

  it("every answer has non-empty text", () => {
    for (const q of schema.mainEntity) {
      expect(typeof q.acceptedAnswer.text).toBe("string");
      expect(q.acceptedAnswer.text.length).toBeGreaterThan(0);
    }
  });

  it("includes all FAQ items from every section", () => {
    const totalItems = faqSections.reduce(
      (sum, section) => sum + section.items.length,
      0,
    );
    expect(schema.mainEntity.length).toBe(totalItems);
  });

  it("produces valid JSON when stringified", () => {
    const json = JSON.stringify(schema);
    expect(() => JSON.parse(json)).not.toThrow();
  });
});
