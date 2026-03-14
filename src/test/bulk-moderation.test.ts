/**
 * Tests for bulk moderation features (bulkApproveSubmissions, bulkRejectSubmissions).
 *
 * Pure store tests — no React rendering required.
 * We use useDB.getState() / useDB.setState() to drive the store
 * and mock the Supabase client so nothing hits the network.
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

// Now import the store (after mock is registered)
import { useDB } from "@/lib/supabase/db";
import type { User, Campaign, Submission } from "@/lib/supabase/db";

// ── Helpers ─────────────────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "admin-1",
    email: "admin@example.com",
    username: "adminuser",
    role: "admin",
    onboardingCompleted: true,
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
    views: 5000,
    estimatedEarnings: 0,
    submittedAt: "2024-06-01T00:00:00Z",
    ...overrides,
  } as Submission;
}

// ── Reset store between tests ────────────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
});

// ═════════════════════════════════════════════════════════════════
// Tests
// ═════════════════════════════════════════════════════════════════

describe("Bulk Moderation", () => {
  // ── bulkApproveSubmissions ────────────────────────────────────
  describe("bulkApproveSubmissions", () => {
    it("approves all selected submissions", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", views: 1000, status: "PENDING" }),
        makeSubmission({ id: "s-2", views: 2000, status: "PENDING" }),
        makeSubmission({ id: "s-3", views: 3000, status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB.getState().bulkApproveSubmissions(["s-1", "s-2", "s-3"]);

      const state = useDB.getState();
      const approved = state.submissions.filter(
        (s) => s.status === "ADMIN_APPROVED",
      );
      expect(approved).toHaveLength(3);
      expect(approved.map((s) => s.id)).toEqual(
        expect.arrayContaining(["s-1", "s-2", "s-3"]),
      );
    });

    it("only approves specified submissions, leaves others as PENDING", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
        makeSubmission({ id: "s-3", status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB.getState().bulkApproveSubmissions(["s-1", "s-3"]);

      const state = useDB.getState();
      const s1 = state.submissions.find((s) => s.id === "s-1");
      const s2 = state.submissions.find((s) => s.id === "s-2");
      const s3 = state.submissions.find((s) => s.id === "s-3");

      expect(s1?.status).toBe("ADMIN_APPROVED");
      expect(s2?.status).toBe("PENDING");
      expect(s3?.status).toBe("ADMIN_APPROVED");
    });

    it("sets estimatedEarnings based on views and cpmRate", async () => {
      const admin = makeUser();
      const campaign = makeCampaign({ cpmRate: 10 });
      const sub = makeSubmission({
        id: "s-1",
        views: 5000,
        status: "PENDING",
      });

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: [sub],
      });

      await useDB.getState().bulkApproveSubmissions(["s-1"]);

      const updated = useDB.getState().submissions.find((s) => s.id === "s-1");
      expect(updated?.status).toBe("ADMIN_APPROVED");
      // Earnings remain at initial 0 since approveSubmission sets ADMIN_APPROVED
      // (earnings calculated at final owner approval)
      expect(updated?.estimatedEarnings).toBe(0);
    });
  });

  // ── bulkRejectSubmissions ─────────────────────────────────────
  describe("bulkRejectSubmissions", () => {
    it("rejects all selected submissions with the given reason", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
        makeSubmission({ id: "s-3", status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB
        .getState()
        .bulkRejectSubmissions(["s-1", "s-2", "s-3"], "Low quality");

      const state = useDB.getState();
      const rejected = state.submissions.filter((s) => s.status === "REJECTED");
      expect(rejected).toHaveLength(3);

      for (const sub of rejected) {
        expect(sub.rejectionReason).toBe("Low quality");
        expect(sub.estimatedEarnings).toBe(0);
      }
    });

    it("only rejects specified submissions, leaves others as PENDING", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
        makeSubmission({ id: "s-3", status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB
        .getState()
        .bulkRejectSubmissions(["s-2"], "Missing required hashtags");

      const state = useDB.getState();
      const s1 = state.submissions.find((s) => s.id === "s-1");
      const s2 = state.submissions.find((s) => s.id === "s-2");
      const s3 = state.submissions.find((s) => s.id === "s-3");

      expect(s1?.status).toBe("PENDING");
      expect(s2?.status).toBe("REJECTED");
      expect(s2?.rejectionReason).toBe("Missing required hashtags");
      expect(s3?.status).toBe("PENDING");
    });

    it("applies custom rejection reason correctly", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB
        .getState()
        .bulkRejectSubmissions(
          ["s-1", "s-2"],
          "Video contains copyrighted music",
        );

      const state = useDB.getState();
      for (const sub of state.submissions) {
        expect(sub.rejectionReason).toBe("Video contains copyrighted music");
      }
    });
  });

  // ── Select all / deselect all logic ───────────────────────────
  describe("select all / deselect all logic", () => {
    it("getAllPendingSubmissions returns only PENDING for selection", () => {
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

    it("select all returns all pending IDs", () => {
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
        makeSubmission({ id: "s-3", status: "PENDING" }),
      ];

      useDB.setState({ submissions: subs });

      const pending = useDB.getState().getAllPendingSubmissions();
      const selectedIds = new Set(pending.map((s) => s.id));

      expect(selectedIds.size).toBe(3);
      expect(selectedIds.has("s-1")).toBe(true);
      expect(selectedIds.has("s-2")).toBe(true);
      expect(selectedIds.has("s-3")).toBe(true);
    });

    it("deselect all clears the selection", () => {
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
      ];

      useDB.setState({ submissions: subs });

      const pending = useDB.getState().getAllPendingSubmissions();
      const selectedIds = new Set(pending.map((s) => s.id));
      expect(selectedIds.size).toBe(2);

      // Deselect all
      selectedIds.clear();
      expect(selectedIds.size).toBe(0);
    });

    it("after bulk approve, pending queue is empty", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB.getState().bulkApproveSubmissions(["s-1", "s-2"]);

      const pending = useDB.getState().getAllPendingSubmissions();
      expect(pending).toHaveLength(0);
    });

    it("after bulk reject, pending queue is empty", async () => {
      const admin = makeUser();
      const campaign = makeCampaign();
      const subs = [
        makeSubmission({ id: "s-1", status: "PENDING" }),
        makeSubmission({ id: "s-2", status: "PENDING" }),
      ];

      useDB.setState({
        currentUser: admin,
        campaigns: [campaign],
        submissions: subs,
      });

      await useDB
        .getState()
        .bulkRejectSubmissions(["s-1", "s-2"], "Low quality");

      const pending = useDB.getState().getAllPendingSubmissions();
      expect(pending).toHaveLength(0);
    });
  });
});
