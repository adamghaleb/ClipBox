/**
 * Tests for the referral system utilities and store actions.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mock Supabase client before importing the store ───────
vi.mock("@/lib/supabase/client", () => {
  const chainable = (): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(),
      insert: () => chainable(),
      update: () => chainable(),
      delete: () => chainable(),
      eq: () => chainable(),
      single: () => Promise.resolve({ data: null, error: null }),
      order: () => chainable(),
      range: () => chainable(),
      rpc: () => Promise.resolve({ data: null, error: null }),
      then: (resolve: (v: unknown) => void) =>
        resolve({ data: [], error: null }),
    };
    return obj;
  };

  return {
    createClient: () => ({
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        signOut: () => Promise.resolve({ error: null }),
      },
      from: () => chainable(),
      rpc: () => Promise.resolve({ data: null, error: null }),
    }),
  };
});

import {
  generateReferralCode,
  isValidReferralCode,
  getReferralUrl,
  REFERRAL_BONUS,
  REFEREE_BONUS,
} from "@/lib/referrals";
import { useDB } from "@/lib/supabase/db";
import type { User } from "@/lib/supabase/db";

// ─── Helpers ──────────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "test@example.com",
    username: "testuser",
    role: "creator",
    onboardingCompleted: false,
    contentTypes: [],
    gameNiches: [],
    devicePlatforms: [],
    reachTier: "never_posted",
    acquisitionSource: "",
    verifiedPlatforms: [],
    socialLinks: {},
    approvalRate: 0,
    totalSubmissions: 0,
    approvedSubmissions: 0,
    availableBalance: 10,
    pendingBalance: 0,
    lifetimeEarnings: 0,
    stripeConnected: false,
    profilePublic: false,
    showEarnings: false,
    joinDate: "2024-01-01",
    status: "active",
    flags: 0,
    verifiedGamer: false,
    referralCode: "ABCD1234",
    referralCount: 0,
    referralEarnings: 0,
    xp: 0,
    rank: "Rookie",
    badges: [],
    streak: 0,
    ...overrides,
  };
}

// ─── Code Generation Tests ────────────────────────────────

describe("Referral Code Generation", () => {
  it("generates an 8-character code", () => {
    const code = generateReferralCode();
    expect(code).toHaveLength(8);
  });

  it("generates codes with only uppercase letters and digits", () => {
    for (let i = 0; i < 20; i++) {
      const code = generateReferralCode();
      expect(code).toMatch(/^[A-Z0-9]+$/);
    }
  });

  it("generates unique codes (statistical test)", () => {
    const codes = new Set<string>();
    for (let i = 0; i < 100; i++) {
      codes.add(generateReferralCode());
    }
    // With 8 chars from 30-char alphabet, collision probability is negligible
    // but let's allow for up to 2 collisions in 100 codes
    expect(codes.size).toBeGreaterThanOrEqual(98);
  });

  it("never generates empty codes", () => {
    for (let i = 0; i < 50; i++) {
      const code = generateReferralCode();
      expect(code.length).toBeGreaterThan(0);
    }
  });
});

// ─── Code Validation Tests ────────────────────────────────

describe("Referral Code Validation", () => {
  it("validates correct codes", () => {
    expect(isValidReferralCode("ABCD1234")).toBe(true);
    expect(isValidReferralCode("ZZZZZZZZ")).toBe(true);
    expect(isValidReferralCode("12345678")).toBe(true);
  });

  it("rejects codes that are too short", () => {
    expect(isValidReferralCode("ABC")).toBe(false);
    expect(isValidReferralCode("")).toBe(false);
  });

  it("rejects codes that are too long", () => {
    expect(isValidReferralCode("ABCDEFGHIJ")).toBe(false);
  });

  it("rejects codes with lowercase letters", () => {
    expect(isValidReferralCode("abcd1234")).toBe(false);
  });

  it("rejects codes with special characters", () => {
    expect(isValidReferralCode("ABCD-123")).toBe(false);
    expect(isValidReferralCode("ABCD_123")).toBe(false);
    expect(isValidReferralCode("AB CD123")).toBe(false);
  });

  it("validates generated codes", () => {
    for (let i = 0; i < 20; i++) {
      const code = generateReferralCode();
      expect(isValidReferralCode(code)).toBe(true);
    }
  });
});

// ─── Referral URL Tests ───────────────────────────────────

describe("Referral URL", () => {
  it("generates correct referral URL", () => {
    const url = getReferralUrl("ABCD1234");
    expect(url).toBe("https://clipbox.gg/register?ref=ABCD1234");
  });
});

// ─── Bonus Constants Tests ────────────────────────────────

describe("Referral Bonus Constants", () => {
  it("has correct referral bonus amount", () => {
    expect(REFERRAL_BONUS).toBe(5);
  });

  it("has correct referee bonus amount", () => {
    expect(REFEREE_BONUS).toBe(2);
  });
});

// ─── Store Action Tests ───────────────────────────────────

describe("Referral Store Actions", () => {
  beforeEach(() => {
    useDB.setState({
      currentUser: null,
      users: [],
      isAuthenticated: false,
    });
  });

  it("does not apply referral code when user is not authenticated", async () => {
    await useDB.getState().applyReferralCode("user-1", "ZZZZ9999");
    expect(useDB.getState().currentUser).toBeNull();
  });

  it("does not allow self-referral", async () => {
    const user = makeUser({ id: "user-1", referralCode: "SELF1234" });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    await useDB.getState().applyReferralCode("user-1", "SELF1234");
    // referredBy should not be set (self-referral blocked)
    expect(useDB.getState().currentUser?.referredBy).toBeUndefined();
  });

  it("linkSteamAccount sets verifiedGamer true when hours >= 50", async () => {
    const user = makeUser({ id: "user-1" });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    await useDB.getState().linkSteamAccount("user-1", "steam-id-123", {
      displayName: "TestPlayer",
      avatarUrl: "https://example.com/avatar.jpg",
      gameCount: 100,
      hoursPlayed: 200,
    });

    const updated = useDB.getState().currentUser;
    expect(updated?.steamId).toBe("steam-id-123");
    expect(updated?.verifiedGamer).toBe(true);
    expect(updated?.steamProfile?.hoursPlayed).toBe(200);
  });

  it("linkSteamAccount sets verifiedGamer false when hours < 50", async () => {
    const user = makeUser({ id: "user-1" });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    await useDB.getState().linkSteamAccount("user-1", "steam-id-123", {
      displayName: "NewPlayer",
      avatarUrl: "https://example.com/avatar.jpg",
      gameCount: 5,
      hoursPlayed: 10,
    });

    const updated = useDB.getState().currentUser;
    expect(updated?.verifiedGamer).toBe(false);
  });

  it("linkDiscordAccount stores discord info", async () => {
    const user = makeUser({ id: "user-1" });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    await useDB
      .getState()
      .linkDiscordAccount("user-1", "discord-123", "TestUser#1234");

    const updated = useDB.getState().currentUser;
    expect(updated?.discordId).toBe("discord-123");
    expect(updated?.discordUsername).toBe("TestUser#1234");
  });

  it("unlinkPlatform clears steam data and resets verifiedGamer", async () => {
    const user = makeUser({
      id: "user-1",
      steamId: "steam-id-123",
      steamProfile: {
        displayName: "Test",
        avatarUrl: "",
        gameCount: 100,
        hoursPlayed: 200,
      },
      verifiedGamer: true,
    });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    await useDB.getState().unlinkPlatform("user-1", "steam");

    const updated = useDB.getState().currentUser;
    expect(updated?.steamId).toBeUndefined();
    expect(updated?.steamProfile).toBeUndefined();
    expect(updated?.verifiedGamer).toBe(false);
  });

  it("unlinkPlatform clears discord data", async () => {
    const user = makeUser({
      id: "user-1",
      discordId: "discord-123",
      discordUsername: "TestUser#1234",
    });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    await useDB.getState().unlinkPlatform("user-1", "discord");

    const updated = useDB.getState().currentUser;
    expect(updated?.discordId).toBeUndefined();
    expect(updated?.discordUsername).toBeUndefined();
  });

  it("fetchReferralStats returns current user stats from local state", async () => {
    const user = makeUser({
      id: "user-1",
      referralCount: 5,
      referralEarnings: 25,
    });
    useDB.setState({
      currentUser: user,
      users: [user],
      isAuthenticated: true,
    });

    const stats = await useDB.getState().fetchReferralStats("user-1");
    expect(stats.referralCount).toBe(5);
    expect(stats.referralEarnings).toBe(25);
  });
});
