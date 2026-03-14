/**
 * Tests for the useDB Zustand store (src/lib/supabase/db.ts).
 *
 * These are pure store tests — no React rendering required.
 * We use useDB.getState() / useDB.setState() to drive the store
 * and mock the Supabase client so nothing hits the network.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock Supabase client before importing the store ─────────────
// The store calls `createClient()` from "@/lib/supabase/client" inside
// async methods. We stub it to return a chainable mock so those methods
// don't blow up, but we never await them in these sync-only tests.
vi.mock("@/lib/supabase/client", () => {
  // Build a chainable query-builder stub
  const chainable = (): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(),
      insert: () => chainable(),
      update: () => chainable(),
      delete: () => chainable(),
      eq: () => chainable(),
      single: () => Promise.resolve({ data: null, error: null }),
      order: () => chainable(),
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
    }),
  };
});

// Now import the store (after mock is registered)
import { useDB } from "@/lib/supabase/db";
import type {
  User,
  Campaign,
  Submission,
  CampaignMember,
  Payout,
  SupportTicket,
} from "@/lib/supabase/db";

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
    verifiedGamer: false,
    referralCode: "TEST-REF",
    referralCount: 0,
    referralEarnings: 0,
    xp: 0,
    rank: "Rookie",
    badges: [],
    streak: 0,
    ...overrides,
  } as User;
}

function makeCampaign(overrides: Partial<Campaign> = {}): Campaign {
  return {
    id: "campaign-1",
    slug: "test-campaign",
    name: "Test Campaign",
    description: "A test campaign",
    type: "GAMEPLAY",
    goal: "PLAYER_ACQUISITION",
    status: "ACTIVE",
    ownerName: "Owner",
    platforms: ["TIKTOK"],
    cpmRate: 5,
    totalDeposited: 1000,
    totalPaidOut: 0,
    totalViews: 0,
    totalCreators: 0,
    totalSubmissions: 0,
    approvalRate: 0,
    minViews: 100,
    maxPayPerClip: 50,
    maxSubmissionsPerDay: 3,
    gameCategory: ["minecraft"],
    requirements: [],
    hashtags: [],
    ideaStarters: [],
    contentLinks: [],
    faq: [],
    minVideoLength: 30,
    captionInstructions: "",
    requireApplication: false,
    requireSound: false,
    requireDemographics: false,
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    createdAt: "2024-01-01",
    ...overrides,
  } as Campaign;
}

function makeSubmission(overrides: Partial<Submission> = {}): Submission {
  return {
    id: "sub-1",
    campaignId: "campaign-1",
    campaignName: "Test Campaign",
    userId: "user-1",
    username: "testuser",
    videoUrl: "https://example.com/video",
    platform: "TIKTOK",
    status: "PENDING",
    views: 0,
    estimatedEarnings: 0,
    submittedAt: "2024-06-01T00:00:00Z",
    ...overrides,
  } as Submission;
}

function makeMember(overrides: Partial<CampaignMember> = {}): CampaignMember {
  return {
    campaignId: "campaign-1",
    userId: "user-1",
    joinedAt: "2024-06-01T00:00:00Z",
    status: "active",
    ...overrides,
  } as CampaignMember;
}

function makePayout(overrides: Partial<Payout> = {}): Payout {
  return {
    id: "payout-1",
    userId: "user-1",
    amount: 25,
    method: "Stripe Connect",
    status: "completed",
    createdAt: "2024-06-15T00:00:00Z",
    ...overrides,
  } as Payout;
}

function makeTicket(overrides: Partial<SupportTicket> = {}): SupportTicket {
  return {
    id: "ticket-1",
    userId: "user-1",
    username: "testuser",
    category: "payment",
    subject: "Missing payout",
    message: "I did not receive my payout",
    status: "OPEN",
    messages: [
      {
        sender: "user",
        text: "I did not receive my payout",
        timestamp: "2024-06-01T00:00:00Z",
      },
    ],
    createdAt: "2024-06-01",
    ...overrides,
  } as SupportTicket;
}

// ── Reset store between tests ────────────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
});

// ═════════════════════════════════════════════════════════════════
// Tests
// ═════════════════════════════════════════════════════════════════

describe("useDB store", () => {
  // ── 1. Initial state ──────────────────────────────────────────
  describe("initial state", () => {
    it("starts with hydrated=false", () => {
      expect(useDB.getState().hydrated).toBe(false);
    });

    it("starts with currentUser=null", () => {
      expect(useDB.getState().currentUser).toBeNull();
    });

    it("starts with isAuthenticated=false", () => {
      expect(useDB.getState().isAuthenticated).toBe(false);
    });

    it("starts with empty arrays for all collections", () => {
      const state = useDB.getState();
      expect(state.campaigns).toEqual([]);
      expect(state.submissions).toEqual([]);
      expect(state.campaignMembers).toEqual([]);
      expect(state.payouts).toEqual([]);
      expect(state.tickets).toEqual([]);
      expect(state.crmEntries).toEqual([]);
      expect(state.notifications).toEqual([]);
      expect(state.users).toEqual([]);
    });
  });

  // ── 2. getCampaign ────────────────────────────────────────────
  describe("getCampaign", () => {
    it("returns a campaign by id", () => {
      const campaign = makeCampaign({ id: "c-42", slug: "slug-42" });
      useDB.setState({ campaigns: [campaign] });

      const result = useDB.getState().getCampaign("c-42");
      expect(result).toEqual(campaign);
    });

    it("returns a campaign by slug", () => {
      const campaign = makeCampaign({ id: "c-42", slug: "cool-campaign" });
      useDB.setState({ campaigns: [campaign] });

      const result = useDB.getState().getCampaign("cool-campaign");
      expect(result).toEqual(campaign);
    });

    it("returns undefined when no campaign matches", () => {
      useDB.setState({ campaigns: [makeCampaign()] });
      expect(useDB.getState().getCampaign("nonexistent")).toBeUndefined();
    });
  });

  // ── 3. isJoined ───────────────────────────────────────────────
  describe("isJoined", () => {
    it("returns false when there is no current user", () => {
      useDB.setState({ currentUser: null, campaignMembers: [] });
      expect(useDB.getState().isJoined("campaign-1")).toBe(false);
    });

    it("returns false when user has not joined the campaign", () => {
      useDB.setState({
        currentUser: makeUser(),
        campaignMembers: [],
      });
      expect(useDB.getState().isJoined("campaign-1")).toBe(false);
    });

    it("returns true when user has an active membership", () => {
      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        campaignMembers: [
          makeMember({
            campaignId: "campaign-1",
            userId: "user-1",
            status: "active",
          }),
        ],
      });
      expect(useDB.getState().isJoined("campaign-1")).toBe(true);
    });

    it('returns false when membership status is "applied" (not active)', () => {
      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        campaignMembers: [
          makeMember({
            campaignId: "campaign-1",
            userId: "user-1",
            status: "applied",
          }),
        ],
      });
      expect(useDB.getState().isJoined("campaign-1")).toBe(false);
    });

    it("returns false for a different campaign id", () => {
      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        campaignMembers: [
          makeMember({
            campaignId: "campaign-1",
            userId: "user-1",
            status: "active",
          }),
        ],
      });
      expect(useDB.getState().isJoined("campaign-OTHER")).toBe(false);
    });
  });

  // ── 4. getUserSubmissions ─────────────────────────────────────
  describe("getUserSubmissions", () => {
    it("returns empty array when there is no current user", () => {
      useDB.setState({ currentUser: null, submissions: [makeSubmission()] });
      expect(useDB.getState().getUserSubmissions()).toEqual([]);
    });

    it("returns only submissions belonging to the current user", () => {
      const mine = makeSubmission({ id: "s-1", userId: "user-1" });
      const theirs = makeSubmission({ id: "s-2", userId: "user-other" });

      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        submissions: [mine, theirs],
      });

      const result = useDB.getState().getUserSubmissions();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("s-1");
    });
  });

  // ── 5. getUserPayouts ─────────────────────────────────────────
  describe("getUserPayouts", () => {
    it("returns empty array when there is no current user", () => {
      useDB.setState({ currentUser: null, payouts: [makePayout()] });
      expect(useDB.getState().getUserPayouts()).toEqual([]);
    });

    it("returns only payouts belonging to the current user", () => {
      const mine = makePayout({ id: "p-1", userId: "user-1" });
      const theirs = makePayout({ id: "p-2", userId: "user-other" });

      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        payouts: [mine, theirs],
      });

      const result = useDB.getState().getUserPayouts();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("p-1");
    });
  });

  // ── 6. getUserTickets ─────────────────────────────────────────
  describe("getUserTickets", () => {
    it("returns empty array when there is no current user", () => {
      useDB.setState({ currentUser: null, tickets: [makeTicket()] });
      expect(useDB.getState().getUserTickets()).toEqual([]);
    });

    it("returns only tickets belonging to the current user (creator role)", () => {
      const mine = makeTicket({ id: "t-1", userId: "user-1" });
      const theirs = makeTicket({ id: "t-2", userId: "user-other" });

      useDB.setState({
        currentUser: makeUser({ id: "user-1", role: "creator" }),
        tickets: [mine, theirs],
      });

      const result = useDB.getState().getUserTickets();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t-1");
    });

    it("returns ALL tickets when current user is admin", () => {
      const t1 = makeTicket({ id: "t-1", userId: "user-1" });
      const t2 = makeTicket({ id: "t-2", userId: "user-other" });

      useDB.setState({
        currentUser: makeUser({ id: "user-1", role: "admin" }),
        tickets: [t1, t2],
      });

      const result = useDB.getState().getUserTickets();
      expect(result).toHaveLength(2);
    });
  });

  // ── 7. getAllPendingSubmissions ────────────────────────────────
  describe("getAllPendingSubmissions", () => {
    it("returns only submissions with status PENDING", () => {
      useDB.setState({
        submissions: [
          makeSubmission({ id: "s-1", status: "PENDING" }),
          makeSubmission({ id: "s-2", status: "APPROVED" }),
          makeSubmission({ id: "s-3", status: "PENDING" }),
          makeSubmission({ id: "s-4", status: "REJECTED" }),
          makeSubmission({ id: "s-5", status: "FLAGGED" }),
        ],
      });

      const pending = useDB.getState().getAllPendingSubmissions();
      expect(pending).toHaveLength(2);
      expect(pending.map((s) => s.id)).toEqual(["s-1", "s-3"]);
    });

    it("returns empty array when no submissions are pending", () => {
      useDB.setState({
        submissions: [
          makeSubmission({ id: "s-1", status: "APPROVED" }),
          makeSubmission({ id: "s-2", status: "REJECTED" }),
        ],
      });
      expect(useDB.getState().getAllPendingSubmissions()).toEqual([]);
    });
  });

  // ── 8. getAllFlaggedSubmissions ────────────────────────────────
  describe("getAllFlaggedSubmissions", () => {
    it("returns only submissions with status FLAGGED", () => {
      useDB.setState({
        submissions: [
          makeSubmission({ id: "s-1", status: "FLAGGED" }),
          makeSubmission({ id: "s-2", status: "APPROVED" }),
          makeSubmission({ id: "s-3", status: "FLAGGED" }),
          makeSubmission({ id: "s-4", status: "PENDING" }),
        ],
      });

      const flagged = useDB.getState().getAllFlaggedSubmissions();
      expect(flagged).toHaveLength(2);
      expect(flagged.map((s) => s.id)).toEqual(["s-1", "s-3"]);
    });

    it("returns empty array when no submissions are flagged", () => {
      useDB.setState({
        submissions: [makeSubmission({ id: "s-1", status: "PENDING" })],
      });
      expect(useDB.getState().getAllFlaggedSubmissions()).toEqual([]);
    });
  });

  // ── 9. logout ─────────────────────────────────────────────────
  describe("logout", () => {
    it("clears currentUser and resets session-scoped arrays", async () => {
      // Pre-populate the store
      useDB.setState({
        currentUser: makeUser(),
        isAuthenticated: true,
        hydrated: true,
        submissions: [makeSubmission()],
        campaignMembers: [makeMember()],
        payouts: [makePayout()],
        tickets: [makeTicket()],
        notifications: [
          {
            id: "n-1",
            userId: "user-1",
            title: "Hello",
            message: "World",
            read: false,
            createdAt: "2024-06-01",
          },
        ],
      });

      await useDB.getState().logout();

      const state = useDB.getState();
      expect(state.currentUser).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.hydrated).toBe(true);
      expect(state.submissions).toEqual([]);
      expect(state.campaignMembers).toEqual([]);
      expect(state.payouts).toEqual([]);
      expect(state.tickets).toEqual([]);
      expect(state.notifications).toEqual([]);
    });
  });

  // ── 10. sanitizeProfileUpdate (via updateProfile) ─────────────
  describe("updateProfile (sanitization)", () => {
    it("allows safe fields: username, profilePublic, showEarnings", async () => {
      const user = makeUser({
        username: "old",
        profilePublic: false,
        showEarnings: false,
      });
      useDB.setState({
        currentUser: user,
        users: [user],
      });

      // updateProfile calls sanitizeProfileUpdate internally
      await useDB.getState().updateProfile({
        username: "newname",
        profilePublic: true,
        showEarnings: true,
      });

      const updated = useDB.getState().currentUser!;
      expect(updated.username).toBe("newname");
      expect(updated.profilePublic).toBe(true);
      expect(updated.showEarnings).toBe(true);
    });

    it("allows safe array fields: contentTypes, gameNiches, devicePlatforms", async () => {
      const user = makeUser();
      useDB.setState({ currentUser: user, users: [user] });

      await useDB.getState().updateProfile({
        contentTypes: ["gameplay_clips", "scripted_voiceover"],
        gameNiches: ["minecraft", "roblox"],
        devicePlatforms: ["PC", "Mobile"],
      });

      const updated = useDB.getState().currentUser!;
      expect(updated.contentTypes).toEqual([
        "gameplay_clips",
        "scripted_voiceover",
      ]);
      expect(updated.gameNiches).toEqual(["minecraft", "roblox"]);
      expect(updated.devicePlatforms).toEqual(["PC", "Mobile"]);
    });

    it("strips unsafe fields (role, availableBalance, etc.) from the update", async () => {
      const user = makeUser({
        role: "creator",
        availableBalance: 100,
        status: "active",
      });
      useDB.setState({ currentUser: user, users: [user] });

      // Pass unsafe fields alongside a safe one
      await useDB.getState().updateProfile({
        username: "safe-update",
        // These are intentionally cast to bypass TS — testing runtime safety
        ...({
          role: "admin",
          availableBalance: 99999,
          status: "suspended",
          lifetimeEarnings: 99999,
          email: "hacker@evil.com",
        } as unknown as Record<string, unknown>),
      });

      const updated = useDB.getState().currentUser!;
      // Safe field applied
      expect(updated.username).toBe("safe-update");
      // Unsafe fields unchanged
      expect(updated.role).toBe("creator");
      expect(updated.availableBalance).toBe(100);
      expect(updated.status).toBe("active");
      expect(updated.lifetimeEarnings).toBe(0);
      expect(updated.email).toBe("test@example.com");
    });
  });

  // ── 11. getCampaign with multiple campaigns ───────────────────
  describe("getCampaign with multiple campaigns", () => {
    it("returns the correct campaign from a list of many", () => {
      const c1 = makeCampaign({ id: "c-1", slug: "alpha" });
      const c2 = makeCampaign({ id: "c-2", slug: "beta" });
      const c3 = makeCampaign({ id: "c-3", slug: "gamma" });
      useDB.setState({ campaigns: [c1, c2, c3] });

      expect(useDB.getState().getCampaign("c-2")).toEqual(c2);
      expect(useDB.getState().getCampaign("gamma")).toEqual(c3);
    });
  });

  // ── 12. Mixed submission statuses ─────────────────────────────
  describe("submission filtering across all statuses", () => {
    it("pending and flagged filters are mutually exclusive", () => {
      useDB.setState({
        submissions: [
          makeSubmission({ id: "s-1", status: "PENDING" }),
          makeSubmission({ id: "s-2", status: "FLAGGED" }),
          makeSubmission({ id: "s-3", status: "APPROVED" }),
          makeSubmission({ id: "s-4", status: "REJECTED" }),
        ],
      });

      const pending = useDB.getState().getAllPendingSubmissions();
      const flagged = useDB.getState().getAllFlaggedSubmissions();

      expect(pending).toHaveLength(1);
      expect(flagged).toHaveLength(1);
      // No overlap
      const pendingIds = new Set(pending.map((s) => s.id));
      const flaggedIds = new Set(flagged.map((s) => s.id));
      for (const id of flaggedIds) {
        expect(pendingIds.has(id)).toBe(false);
      }
    });
  });

  // ── 13. getUserSubmissions with no submissions ────────────────
  describe("getUserSubmissions with empty submissions", () => {
    it("returns empty array when there are no submissions at all", () => {
      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        submissions: [],
      });
      expect(useDB.getState().getUserSubmissions()).toEqual([]);
    });
  });

  // ── 14. isJoined with multiple members ────────────────────────
  describe("isJoined distinguishes between users", () => {
    it("returns false for the current user when only another user is a member", () => {
      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        campaignMembers: [
          makeMember({
            campaignId: "campaign-1",
            userId: "user-other",
            status: "active",
          }),
        ],
      });
      expect(useDB.getState().isJoined("campaign-1")).toBe(false);
    });
  });

  // ── 15. getUserPayouts with mixed ownership ───────────────────
  describe("getUserPayouts filters correctly", () => {
    it("only includes payouts for the current user when mixed ownership exists", () => {
      useDB.setState({
        currentUser: makeUser({ id: "user-1" }),
        payouts: [
          makePayout({ id: "p-1", userId: "user-1", amount: 10 }),
          makePayout({ id: "p-2", userId: "user-2", amount: 20 }),
          makePayout({ id: "p-3", userId: "user-1", amount: 30 }),
          makePayout({ id: "p-4", userId: "user-3", amount: 40 }),
        ],
      });

      const result = useDB.getState().getUserPayouts();
      expect(result).toHaveLength(2);
      expect(result.map((p) => p.id)).toEqual(["p-1", "p-3"]);
    });
  });

  // ── 16. getUserTickets for creator filters by userId ──────────
  describe("getUserTickets for campaign_owner role", () => {
    it("filters tickets to only the user's own (non-admin role)", () => {
      const mine = makeTicket({ id: "t-1", userId: "user-1" });
      const theirs = makeTicket({ id: "t-2", userId: "user-2" });

      useDB.setState({
        currentUser: makeUser({ id: "user-1", role: "campaign_owner" }),
        tickets: [mine, theirs],
      });

      const result = useDB.getState().getUserTickets();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("t-1");
    });
  });
});
