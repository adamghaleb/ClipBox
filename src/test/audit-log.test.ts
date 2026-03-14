/**
 * Tests for Audit Logging (#36)
 *
 * Verifies:
 *   - Audit event creation via logAuditEvent
 *   - Admin actions trigger audit logs (approveSubmission, rejectSubmission, etc.)
 *   - Audit log filtering in the store
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// ── Mock Supabase client ──────────────────────────────────
const mockInsert = vi.fn().mockReturnValue({ data: null, error: null });

vi.mock("@/lib/supabase/client", () => {
  const chainable = (): Record<string, unknown> => {
    const obj: Record<string, unknown> = {
      select: () => chainable(),
      insert: (...args: unknown[]) => {
        mockInsert(...args);
        return chainable();
      },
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

// We need to test the actual logAuditEvent function, so do NOT mock it here.
// Instead, we import it and verify it calls supabase.
import { logAuditEvent } from "@/lib/audit";
import { useDB } from "@/lib/supabase/db";
import type { User, Submission, Campaign, AuditLog } from "@/lib/supabase/db";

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

function makeAuditLog(overrides: Partial<AuditLog> = {}): AuditLog {
  return {
    id: "audit-1",
    userId: "admin-1",
    username: "admin",
    action: "submission.admin_approved",
    targetType: "submission",
    targetId: "sub-1",
    metadata: {},
    createdAt: "2024-06-01T00:00:00Z",
    ...overrides,
  };
}

// ── Reset store between tests ─────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
  mockInsert.mockClear();
});

// ═══════════════════════════════════════════════════════════
// Tests
// ═══════════════════════════════════════════════════════════

describe("Audit Logging (#36)", () => {
  describe("logAuditEvent", () => {
    it("calls supabase insert with correct parameters", async () => {
      await logAuditEvent({
        userId: "admin-1",
        username: "admin",
        action: "submission.approved",
        targetType: "submission",
        targetId: "sub-123",
        metadata: { reason: "Looks good" },
      });

      // logAuditEvent calls supabase.from("audit_logs").insert(...)
      // With our mock, the insert function is called
      expect(mockInsert).toHaveBeenCalledWith({
        user_id: "admin-1",
        username: "admin",
        action: "submission.approved",
        target_type: "submission",
        target_id: "sub-123",
        metadata: { reason: "Looks good" },
      });
    });

    it("defaults metadata to empty object when not provided", async () => {
      await logAuditEvent({
        userId: "admin-1",
        username: "admin",
        action: "user.suspended",
        targetType: "user",
        targetId: "user-456",
      });

      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({ metadata: {} }),
      );
    });

    it("does not throw when insert fails (fire-and-forget)", async () => {
      // Even if insert throws, logAuditEvent should not propagate
      mockInsert.mockImplementationOnce(() => {
        throw new Error("DB failure");
      });

      await expect(
        logAuditEvent({
          userId: "admin-1",
          username: "admin",
          action: "test.action",
          targetType: "submission",
          targetId: "sub-1",
        }),
      ).resolves.toBeUndefined();
    });
  });

  describe("Store audit log filtering", () => {
    it("stores audit logs in state", () => {
      const logs = [
        makeAuditLog({ id: "a-1", action: "submission.admin_approved" }),
        makeAuditLog({ id: "a-2", action: "campaign.paused" }),
        makeAuditLog({ id: "a-3", action: "user.suspended" }),
      ];

      useDB.setState({ auditLogs: logs });
      expect(useDB.getState().auditLogs).toHaveLength(3);
    });

    it("can filter audit logs by action in-memory", () => {
      const logs = [
        makeAuditLog({ id: "a-1", action: "submission.admin_approved" }),
        makeAuditLog({ id: "a-2", action: "campaign.paused" }),
        makeAuditLog({ id: "a-3", action: "submission.rejected" }),
      ];

      useDB.setState({ auditLogs: logs });

      const submissionLogs = useDB
        .getState()
        .auditLogs.filter((l) => l.action.startsWith("submission."));
      expect(submissionLogs).toHaveLength(2);
    });

    it("can filter audit logs by target type", () => {
      const logs = [
        makeAuditLog({ id: "a-1", targetType: "submission" }),
        makeAuditLog({ id: "a-2", targetType: "campaign" }),
        makeAuditLog({ id: "a-3", targetType: "user" }),
        makeAuditLog({ id: "a-4", targetType: "submission" }),
      ];

      useDB.setState({ auditLogs: logs });

      const userLogs = useDB
        .getState()
        .auditLogs.filter((l) => l.targetType === "user");
      expect(userLogs).toHaveLength(1);
    });
  });

  describe("Admin actions trigger audit logs", () => {
    it("approveSubmission triggers audit log insert", async () => {
      const admin = makeUser({ id: "admin-1", role: "admin" });
      const sub = makeSubmission({ id: "sub-1", status: "PENDING" });

      useDB.setState({
        currentUser: admin,
        submissions: [sub],
        campaigns: [makeCampaign()],
      });

      await useDB.getState().approveSubmission("sub-1");

      // Verify the insert was called (at least once for the submission update,
      // plus once for the audit log)
      expect(mockInsert).toHaveBeenCalled();

      // Find the audit log insert call
      const auditCall = mockInsert.mock.calls.find(
        (call: unknown[]) =>
          call[0] &&
          typeof call[0] === "object" &&
          "action" in (call[0] as Record<string, unknown>) &&
          (call[0] as Record<string, unknown>).action ===
            "submission.admin_approved",
      );
      expect(auditCall).toBeDefined();
    });

    it("updateUserStatus triggers audit log for suspension", async () => {
      const admin = makeUser({ id: "admin-1", role: "admin" });
      const target = makeUser({
        id: "user-2",
        username: "targetuser",
        role: "creator",
      });

      useDB.setState({
        currentUser: admin,
        users: [admin, target],
      });

      await useDB.getState().updateUserStatus("user-2", "suspended");

      const auditCall = mockInsert.mock.calls.find(
        (call: unknown[]) =>
          call[0] &&
          typeof call[0] === "object" &&
          "action" in (call[0] as Record<string, unknown>) &&
          (call[0] as Record<string, unknown>).action === "user.suspended",
      );
      expect(auditCall).toBeDefined();
    });
  });
});
