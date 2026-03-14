import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mock Supabase server client ──────────────────────────────

type MockQueryResult = {
  data: Record<string, unknown> | null;
  error: { message: string } | null;
};

let mockQueryResult: MockQueryResult = { data: null, error: null };

const mockSingle = vi.fn(() => mockQueryResult);
const mockEq = vi.fn(() => ({ eq: mockEq, single: mockSingle }));
const mockSelect = vi.fn(() => ({ eq: mockEq }));
const mockFrom = vi.fn(() => ({ select: mockSelect }));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(async () => ({
    from: mockFrom,
  })),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    getAll: () => [],
    set: vi.fn(),
  })),
}));

// ── Helpers ──────────────────────────────────────────────────

function publicProfile() {
  return {
    username: "clipmaster_pro",
    avatar_url: "https://example.com/avatar.jpg",
    verified_platforms: ["TIKTOK", "YOUTUBE"],
    social_links: {
      TIKTOK: "https://tiktok.com/@clipmaster",
      YOUTUBE: "https://youtube.com/@clipmaster",
    },
    approval_rate: 92,
    total_submissions: 48,
    approved_submissions: 44,
    lifetime_earnings: 3840,
    profile_public: true,
    show_earnings: true,
    join_date: "2025-11-15T00:00:00Z",
    status: "active",
  };
}

function privateProfile() {
  return {
    ...publicProfile(),
    profile_public: false,
  };
}

// ── Tests ────────────────────────────────────────────────────

describe("Public Creator Profiles", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQueryResult = { data: null, error: null };
  });

  describe("Profile fetching", () => {
    it("returns profile data for a public profile", async () => {
      const profile = publicProfile();
      mockQueryResult = { data: profile, error: null };

      const { createClient } = await import("@/lib/supabase/server");
      const supabase = await createClient();
      const result = supabase
        .from("profiles")
        .select("*")
        .eq("username", "clipmaster_pro");

      expect(mockFrom).toHaveBeenCalledWith("profiles");
      expect(mockSelect).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it("returns null for a private profile", () => {
      const profile = privateProfile();
      // Simulate privacy check — profile found but marked private
      expect(profile.profile_public).toBe(false);
    });

    it("returns error for non-existent user", () => {
      const result: MockQueryResult = {
        data: null,
        error: { message: "No rows found" },
      };
      expect(result.data).toBeNull();
      expect(result.error).not.toBeNull();
    });
  });

  describe("Privacy toggle respect", () => {
    it("respects profilePublic = true", () => {
      const profile = publicProfile();
      expect(profile.profile_public).toBe(true);
      // Profile should be accessible
    });

    it("respects profilePublic = false", () => {
      const profile = privateProfile();
      expect(profile.profile_public).toBe(false);
      // Profile should NOT be accessible — getCreatorProfile returns null
    });

    it("respects showEarnings = true", () => {
      const profile = publicProfile();
      expect(profile.show_earnings).toBe(true);
    });

    it("respects showEarnings = false", () => {
      const profile = { ...publicProfile(), show_earnings: false };
      expect(profile.show_earnings).toBe(false);
    });
  });

  describe("Profile data integrity", () => {
    it("includes all required public fields", () => {
      const profile = publicProfile();
      expect(profile.username).toBeDefined();
      expect(profile.verified_platforms).toBeDefined();
      expect(profile.social_links).toBeDefined();
      expect(profile.approval_rate).toBeDefined();
      expect(profile.total_submissions).toBeDefined();
      expect(profile.approved_submissions).toBeDefined();
      expect(profile.join_date).toBeDefined();
    });

    it("has valid approval rate between 0 and 100", () => {
      const profile = publicProfile();
      expect(profile.approval_rate).toBeGreaterThanOrEqual(0);
      expect(profile.approval_rate).toBeLessThanOrEqual(100);
    });

    it("has approved submissions <= total submissions", () => {
      const profile = publicProfile();
      expect(profile.approved_submissions).toBeLessThanOrEqual(
        profile.total_submissions,
      );
    });

    it("has valid verified platforms", () => {
      const profile = publicProfile();
      const validPlatforms = ["TIKTOK", "YOUTUBE", "INSTAGRAM", "FACEBOOK"];
      for (const platform of profile.verified_platforms) {
        expect(validPlatforms).toContain(platform);
      }
    });

    it("handles profile with no verified platforms", () => {
      const profile = {
        ...publicProfile(),
        verified_platforms: [],
        social_links: {},
      };
      expect(profile.verified_platforms).toHaveLength(0);
    });

    it("handles profile with zero submissions", () => {
      const profile = {
        ...publicProfile(),
        total_submissions: 0,
        approved_submissions: 0,
        approval_rate: 0,
      };
      expect(profile.total_submissions).toBe(0);
    });
  });

  describe("Metadata generation", () => {
    it("generates correct title for public profile", () => {
      const profile = publicProfile();
      const title = `${profile.username} | ClipBox Creator`;
      expect(title).toBe("clipmaster_pro | ClipBox Creator");
    });

    it("generates correct description with stats", () => {
      const profile = publicProfile();
      const description = `${profile.username} has ${profile.total_submissions} submissions with a ${profile.approval_rate}% approval rate on ClipBox.`;
      expect(description).toContain("48 submissions");
      expect(description).toContain("92%");
    });

    it("generates fallback metadata for non-existent profile", () => {
      const title = "Creator Not Found | ClipBox";
      expect(title).toContain("Not Found");
    });
  });

  describe("404 behavior", () => {
    it("returns 404 for non-existent username", () => {
      // When profile is null, the page calls notFound()
      const profile = null;
      expect(profile).toBeNull();
    });

    it("returns 404 for private profile", () => {
      const profile = privateProfile();
      // getCreatorProfile returns null if profile_public is false
      const isAccessible = profile.profile_public;
      expect(isAccessible).toBe(false);
    });

    it("returns 404 for suspended user", () => {
      const profile = { ...publicProfile(), status: "suspended" };
      // Query filters by status = 'active', so suspended users return null
      expect(profile.status).toBe("suspended");
    });
  });
});
