/**
 * Tests for brand registration approval/rejection store actions.
 *
 * Pure store tests using useDB.getState() / useDB.setState().
 * Supabase client is mocked so nothing hits the network.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock Supabase client before importing the store ─────────────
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

import { useDB } from "@/lib/supabase/db";
import type { User } from "@/lib/supabase/db";

// ── Helpers ─────────────────────────────────────────────────────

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
    availableBalance: 0,
    pendingBalance: 0,
    lifetimeEarnings: 0,
    stripeConnected: false,
    profilePublic: false,
    showEarnings: false,
    joinDate: "2024-01-01",
    status: "active",
    flags: 0,
    ...overrides,
  } as User;
}

// ── Reset store between tests ────────────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
});

// ═════════════════════════════════════════════════════════════════
// Tests
// ═════════════════════════════════════════════════════════════════

describe("Brand Approval Actions", () => {
  // ── approveBrand ───────────────────────────────────────────────
  describe("approveBrand", () => {
    it("sets user role to campaign_owner", async () => {
      const brandUser = makeUser({ id: "brand-1", role: "creator" });
      useDB.setState({ users: [brandUser] });

      await useDB.getState().approveBrand("brand-1");

      const updated = useDB.getState().users.find((u) => u.id === "brand-1");
      expect(updated?.role).toBe("campaign_owner");
    });

    it("does not affect other users", async () => {
      const brand = makeUser({ id: "brand-1", role: "creator" });
      const creator = makeUser({ id: "creator-1", role: "creator" });
      useDB.setState({ users: [brand, creator] });

      await useDB.getState().approveBrand("brand-1");

      expect(useDB.getState().users.find((u) => u.id === "brand-1")?.role).toBe(
        "campaign_owner",
      );
      expect(
        useDB.getState().users.find((u) => u.id === "creator-1")?.role,
      ).toBe("creator");
    });

    it("does nothing when user is not found", async () => {
      const user = makeUser({ id: "user-1", role: "creator" });
      useDB.setState({ users: [user] });

      await useDB.getState().approveBrand("nonexistent");

      expect(useDB.getState().users.find((u) => u.id === "user-1")?.role).toBe(
        "creator",
      );
    });
  });

  // ── rejectBrand ────────────────────────────────────────────────
  describe("rejectBrand", () => {
    it("keeps user role as creator", async () => {
      const brandUser = makeUser({ id: "brand-1", role: "creator" });
      useDB.setState({ users: [brandUser] });

      await useDB.getState().rejectBrand("brand-1");

      const updated = useDB.getState().users.find((u) => u.id === "brand-1");
      expect(updated?.role).toBe("creator");
    });

    it("does not affect other users", async () => {
      const brand = makeUser({ id: "brand-1", role: "creator" });
      const admin = makeUser({ id: "admin-1", role: "admin" });
      useDB.setState({ users: [brand, admin] });

      await useDB.getState().rejectBrand("brand-1");

      expect(useDB.getState().users.find((u) => u.id === "brand-1")?.role).toBe(
        "creator",
      );
      expect(useDB.getState().users.find((u) => u.id === "admin-1")?.role).toBe(
        "admin",
      );
    });

    it("does nothing when user is not found", async () => {
      const user = makeUser({ id: "user-1", role: "creator" });
      useDB.setState({ users: [user] });

      await useDB.getState().rejectBrand("nonexistent");

      expect(useDB.getState().users.find((u) => u.id === "user-1")?.role).toBe(
        "creator",
      );
    });
  });

  // ── Combined scenarios ─────────────────────────────────────────
  describe("approval workflow", () => {
    it("approve then reject does not revert to creator (separate user)", async () => {
      const brand1 = makeUser({ id: "brand-1", role: "creator" });
      const brand2 = makeUser({ id: "brand-2", role: "creator" });
      useDB.setState({ users: [brand1, brand2] });

      // Approve brand1
      await useDB.getState().approveBrand("brand-1");
      // Reject brand2
      await useDB.getState().rejectBrand("brand-2");

      expect(useDB.getState().users.find((u) => u.id === "brand-1")?.role).toBe(
        "campaign_owner",
      );
      expect(useDB.getState().users.find((u) => u.id === "brand-2")?.role).toBe(
        "creator",
      );
    });

    it("handles multiple approvals sequentially", async () => {
      const brands = [
        makeUser({ id: "b-1", role: "creator" }),
        makeUser({ id: "b-2", role: "creator" }),
        makeUser({ id: "b-3", role: "creator" }),
      ];
      useDB.setState({ users: brands });

      await useDB.getState().approveBrand("b-1");
      await useDB.getState().approveBrand("b-3");

      const users = useDB.getState().users;
      expect(users.find((u) => u.id === "b-1")?.role).toBe("campaign_owner");
      expect(users.find((u) => u.id === "b-2")?.role).toBe("creator");
      expect(users.find((u) => u.id === "b-3")?.role).toBe("campaign_owner");
    });
  });
});
