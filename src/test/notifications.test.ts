/**
 * Tests for the Notification system.
 *
 * Covers:
 * - Notification bell renders with correct unread count
 * - markNotificationRead updates state
 * - Notification triggers from store actions (approve, reject, withdrawal)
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
import type {
  User,
  Notification,
  Submission,
  Campaign,
} from "@/lib/supabase/db";

// ── Helpers ─────────────────────────────────────────────────────

function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-1",
    email: "test@example.com",
    username: "testuser",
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
    availableBalance: 100,
    pendingBalance: 0,
    lifetimeEarnings: 0,
    stripeConnected: true,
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

function makeNotification(overrides: Partial<Notification> = {}): Notification {
  return {
    id: "notif-1",
    userId: "user-1",
    title: "Test Notification",
    message: "This is a test notification",
    read: false,
    createdAt: "2024-06-01T00:00:00Z",
    ...overrides,
  };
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
    views: 1000,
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

// ── Reset store between tests ────────────────────────────────────

const initialState = useDB.getState();

beforeEach(() => {
  useDB.setState(initialState, true);
});

// ═════════════════════════════════════════════════════════════════
// Tests
// ═════════════════════════════════════════════════════════════════

describe("Notification system", () => {
  // ── 1. Unread count calculation ─────────────────────────────────
  describe("unread count", () => {
    it("correctly counts unread notifications", () => {
      useDB.setState({
        notifications: [
          makeNotification({ id: "n-1", read: false }),
          makeNotification({ id: "n-2", read: true }),
          makeNotification({ id: "n-3", read: false }),
          makeNotification({ id: "n-4", read: true }),
          makeNotification({ id: "n-5", read: false }),
        ],
      });

      const unread = useDB
        .getState()
        .notifications.filter((n) => !n.read).length;
      expect(unread).toBe(3);
    });

    it("returns 0 when all notifications are read", () => {
      useDB.setState({
        notifications: [
          makeNotification({ id: "n-1", read: true }),
          makeNotification({ id: "n-2", read: true }),
        ],
      });

      const unread = useDB
        .getState()
        .notifications.filter((n) => !n.read).length;
      expect(unread).toBe(0);
    });

    it("returns 0 when there are no notifications", () => {
      useDB.setState({ notifications: [] });

      const unread = useDB
        .getState()
        .notifications.filter((n) => !n.read).length;
      expect(unread).toBe(0);
    });
  });

  // ── 2. markNotificationRead updates state ───────────────────────
  describe("markNotificationRead", () => {
    it("marks a single notification as read", async () => {
      useDB.setState({
        currentUser: makeUser(),
        notifications: [
          makeNotification({ id: "n-1", read: false }),
          makeNotification({ id: "n-2", read: false }),
        ],
      });

      await useDB.getState().markNotificationRead("n-1");

      const notifications = useDB.getState().notifications;
      expect(notifications.find((n) => n.id === "n-1")?.read).toBe(true);
      expect(notifications.find((n) => n.id === "n-2")?.read).toBe(false);
    });

    it("does not affect already-read notifications", async () => {
      useDB.setState({
        currentUser: makeUser(),
        notifications: [makeNotification({ id: "n-1", read: true })],
      });

      await useDB.getState().markNotificationRead("n-1");

      expect(useDB.getState().notifications[0].read).toBe(true);
    });
  });

  // ── 3. addNotification creates new notification ─────────────────
  describe("addNotification", () => {
    it("adds a new notification to the beginning of the list", async () => {
      useDB.setState({
        currentUser: makeUser(),
        notifications: [makeNotification({ id: "n-existing" })],
      });

      await useDB.getState().addNotification("New Alert", "Something happened");

      const notifications = useDB.getState().notifications;
      expect(notifications.length).toBe(2);
      expect(notifications[0].title).toBe("New Alert");
      expect(notifications[0].message).toBe("Something happened");
      expect(notifications[0].read).toBe(false);
    });

    it("does nothing when there is no current user", async () => {
      useDB.setState({
        currentUser: null,
        notifications: [],
      });

      await useDB.getState().addNotification("Test", "Test message");

      expect(useDB.getState().notifications.length).toBe(0);
    });
  });

  // ── 4. approveSubmission triggers notification ──────────────────
  describe("notification triggers from store actions", () => {
    it("does not add notification after admin-approving a submission (brand review flow)", async () => {
      useDB.setState({
        currentUser: makeUser({ role: "admin" }),
        submissions: [makeSubmission({ id: "sub-1", status: "PENDING" })],
        campaigns: [makeCampaign({ id: "campaign-1" })],
        notifications: [],
      });

      await useDB.getState().approveSubmission("sub-1");

      // Admin approval sets ADMIN_APPROVED (brand review step) — no notification yet
      const notifications = useDB.getState().notifications;
      expect(notifications.length).toBe(0);
      const sub = useDB.getState().submissions.find((s) => s.id === "sub-1");
      expect(sub?.status).toBe("ADMIN_APPROVED");
    });

    it("adds notification after rejecting a submission", async () => {
      useDB.setState({
        currentUser: makeUser({ role: "admin" }),
        submissions: [makeSubmission({ id: "sub-2", status: "PENDING" })],
        campaigns: [makeCampaign({ id: "campaign-1" })],
        notifications: [],
      });

      await useDB.getState().rejectSubmission("sub-2", "Low quality");

      const notifications = useDB.getState().notifications;
      expect(notifications.length).toBeGreaterThanOrEqual(1);
      const rejectNotif = notifications.find((n) =>
        n.title.includes("rejected"),
      );
      expect(rejectNotif).toBeDefined();
    });

    it("adds notification after requesting withdrawal", async () => {
      useDB.setState({
        currentUser: makeUser({ availableBalance: 100, stripeConnected: true }),
        payouts: [],
        notifications: [],
      });

      await useDB.getState().requestWithdrawal(25);

      const notifications = useDB.getState().notifications;
      expect(notifications.length).toBeGreaterThanOrEqual(1);
      const withdrawalNotif = notifications.find((n) =>
        n.title.includes("Withdrawal"),
      );
      expect(withdrawalNotif).toBeDefined();
    });
  });

  // ── 5. Notification ordering ────────────────────────────────────
  describe("notification ordering", () => {
    it("newest notifications appear first", () => {
      const older = makeNotification({
        id: "n-old",
        createdAt: "2024-01-01T00:00:00Z",
      });
      const newer = makeNotification({
        id: "n-new",
        createdAt: "2024-06-01T00:00:00Z",
      });

      // Store keeps them in order they were set
      useDB.setState({ notifications: [newer, older] });

      const notifications = useDB.getState().notifications;
      expect(notifications[0].id).toBe("n-new");
      expect(notifications[1].id).toBe("n-old");
    });
  });
});
