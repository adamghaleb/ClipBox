/**
 * Tests for the Brand Review Workflow (#34)
 *
 * Verifies:
 *   - ADMIN_APPROVED status is part of the submission lifecycle
 *   - Admin approve sets ADMIN_APPROVED (not APPROVED)
 *   - Owner review actions: approve, request revision, reject
 *   - Revision flow returns submission to PENDING
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock Supabase client ──────────────────────────────────
vi.mock("@/lib/supabase/client", () => {
  const chainable = (): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(),
      insert: () => chainable(),
      update: () => chainable(),
      delete: () => chainable(),
      eq: () => chainable(),
      gte: () => chainable(),
      lte: () => chainable(),
      order: () => chainable(),
      single: () => Promise.resolve({ data: null, error: null }),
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

// Mock audit logging so it doesn't call Supabase
vi.mock("@/lib/audit", () => ({
  logAuditEvent: vi.fn(),
}));

import { useDB } from "@/lib/supabase/db";
import type { User, Submission, Campaign } from "@/lib/supabase/db";

// ── Helpers ───────────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "admin-1",
    email: "admin@clipbox.gg",
    username: "admin",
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
    verifiedGamer: false,
    referralCode: "TEST-REF",
    referralCount: 0,
    referralEarnings: 0,
    xp: 0,
    rank: "Rookie",
    badges: [],
    streak: 0,
    ...overrides,
  };
}

function makeSubmission(overrides: Partial<Submission> = {}): Submission {
  return {
    id: "sub-1",
    campaignId: "campaign-1",
    campaignName: "Test Campaign",
    userId: "user-1",
    username: "creator1",
    videoUrl: "https://tiktok.com/video1",
    platform: "TIKTOK",
    status: "PENDING",
    views: 5000,
    estimatedEarnings: 0,
    submittedAt: "2024-06-01T00:00:00Z",
    ...overrides,
  };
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
  };
}

// ── Reset store between tests ─────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
});

// ═══════════════════════════════════════════════════════════
// Tests
// ═══════════════════════════════════════════════════════════

describe("Brand Review Workflow (#34)", () => {
  describe("ADMIN_APPROVED status", () => {
    it("admin approveSubmission sets status to ADMIN_APPROVED, not APPROVED", async () => {
      const admin = makeUser({ id: "admin-1", role: "admin" });
      const sub = makeSubmission({ id: "sub-1", status: "PENDING" });

      useDB.setState({
        currentUser: admin,
        submissions: [sub],
        campaigns: [makeCampaign()],
      });

      await useDB.getState().approveSubmission("sub-1");

      const updated = useDB
        .getState()
        .submissions.find((s) => s.id === "sub-1");
      expect(updated).toBeDefined();
      expect(updated!.status).toBe("ADMIN_APPROVED");
    });

    it("ADMIN_APPROVED submission is not in pending queue", () => {
      useDB.setState({
        submissions: [
          makeSubmission({ id: "s-1", status: "PENDING" }),
          makeSubmission({ id: "s-2", status: "ADMIN_APPROVED" }),
          makeSubmission({ id: "s-3", status: "APPROVED" }),
        ],
      });

      const pending = useDB.getState().getAllPendingSubmissions();
      expect(pending).toHaveLength(1);
      expect(pending[0].id).toBe("s-1");
    });
  });

  describe("Owner review actions", () => {
    it("ownerApproveSubmission sets status to APPROVED and removes from review queue", async () => {
      const owner = makeUser({ id: "owner-1", role: "campaign_owner" });
      const sub = makeSubmission({ id: "sub-1", status: "ADMIN_APPROVED" });

      useDB.setState({
        currentUser: owner,
        ownerReviewQueue: [sub],
        submissions: [sub],
        campaigns: [makeCampaign({ cpmRate: 5 })],
      });

      await useDB.getState().ownerApproveSubmission("sub-1");

      const state = useDB.getState();
      expect(state.ownerReviewQueue).toHaveLength(0);

      const updated = state.submissions.find((s) => s.id === "sub-1");
      expect(updated).toBeDefined();
      expect(updated!.status).toBe("APPROVED");
      expect(updated!.estimatedEarnings).toBeGreaterThanOrEqual(0);
    });

    it("ownerRejectSubmission sets status to REJECTED with reason", async () => {
      const owner = makeUser({ id: "owner-1", role: "campaign_owner" });
      const sub = makeSubmission({ id: "sub-1", status: "ADMIN_APPROVED" });

      useDB.setState({
        currentUser: owner,
        ownerReviewQueue: [sub],
        submissions: [sub],
        campaigns: [makeCampaign()],
      });

      await useDB
        .getState()
        .ownerRejectSubmission("sub-1", "Off-brand content");

      const state = useDB.getState();
      expect(state.ownerReviewQueue).toHaveLength(0);

      const updated = state.submissions.find((s) => s.id === "sub-1");
      expect(updated).toBeDefined();
      expect(updated!.status).toBe("REJECTED");
      expect(updated!.rejectionReason).toBe("Off-brand content");
      expect(updated!.estimatedEarnings).toBe(0);
    });
  });

  describe("Revision flow", () => {
    it("ownerRequestRevision sets status back to PENDING with revision notes", async () => {
      const owner = makeUser({ id: "owner-1", role: "campaign_owner" });
      const sub = makeSubmission({ id: "sub-1", status: "ADMIN_APPROVED" });

      useDB.setState({
        currentUser: owner,
        ownerReviewQueue: [sub],
        submissions: [sub],
        campaigns: [makeCampaign()],
      });

      await useDB
        .getState()
        .ownerRequestRevision("sub-1", "Please add brand logo overlay");

      const state = useDB.getState();
      expect(state.ownerReviewQueue).toHaveLength(0);

      const updated = state.submissions.find((s) => s.id === "sub-1");
      expect(updated).toBeDefined();
      expect(updated!.status).toBe("PENDING");
      expect(updated!.revisionNotes).toBe("Please add brand logo overlay");
    });

    it("full lifecycle: PENDING -> ADMIN_APPROVED -> PENDING (revision) -> ADMIN_APPROVED -> APPROVED", async () => {
      const admin = makeUser({ id: "admin-1", role: "admin" });
      const owner = makeUser({ id: "owner-1", role: "campaign_owner" });
      const campaign = makeCampaign({ cpmRate: 5 });
      const sub = makeSubmission({
        id: "sub-1",
        status: "PENDING",
        views: 10000,
      });

      // Step 1: Admin approves -> ADMIN_APPROVED
      useDB.setState({
        currentUser: admin,
        submissions: [sub],
        campaigns: [campaign],
      });
      await useDB.getState().approveSubmission("sub-1");
      expect(useDB.getState().submissions[0].status).toBe("ADMIN_APPROVED");

      // Step 2: Owner requests revision -> PENDING
      useDB.setState({
        currentUser: owner,
        ownerReviewQueue: [useDB.getState().submissions[0]],
      });
      await useDB
        .getState()
        .ownerRequestRevision("sub-1", "Need better thumbnail");
      expect(useDB.getState().submissions[0].status).toBe("PENDING");
      expect(useDB.getState().submissions[0].revisionNotes).toBe(
        "Need better thumbnail",
      );

      // Step 3: Admin re-approves -> ADMIN_APPROVED
      useDB.setState({ currentUser: admin });
      await useDB.getState().approveSubmission("sub-1");
      expect(useDB.getState().submissions[0].status).toBe("ADMIN_APPROVED");

      // Step 4: Owner approves -> APPROVED
      useDB.setState({
        currentUser: owner,
        ownerReviewQueue: [useDB.getState().submissions[0]],
      });
      await useDB.getState().ownerApproveSubmission("sub-1");
      const final = useDB.getState().submissions[0];
      expect(final.status).toBe("APPROVED");
      expect(final.estimatedEarnings).toBeGreaterThan(0);
    });
  });
});
