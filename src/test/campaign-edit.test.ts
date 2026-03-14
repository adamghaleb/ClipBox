/**
 * Tests for campaign editing, pause/resume/archive store actions.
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
import type { Campaign } from "@/lib/supabase/db";

// ── Helpers ─────────────────────────────────────────────────────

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
    requirements: ["Must include gameplay"],
    hashtags: [],
    ideaStarters: [],
    contentLinks: [{ type: "video", label: "Demo", url: "https://demo.com" }],
    faq: [{ question: "How?", answer: "Like this." }],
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

describe("Campaign Edit Actions", () => {
  // ── updateCampaign ─────────────────────────────────────────────
  describe("updateCampaign", () => {
    it("optimistically updates campaign description", async () => {
      const campaign = makeCampaign({ id: "c-1", description: "Old desc" });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().updateCampaign("c-1", {
        description: "New description",
      });

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.description).toBe("New description");
    });

    it("optimistically updates campaign requirements", async () => {
      const campaign = makeCampaign({
        id: "c-1",
        requirements: ["Old req"],
      });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().updateCampaign("c-1", {
        requirements: ["New req 1", "New req 2"],
      });

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.requirements).toEqual(["New req 1", "New req 2"]);
    });

    it("optimistically updates campaign FAQ", async () => {
      const campaign = makeCampaign({
        id: "c-1",
        faq: [{ question: "Old?", answer: "Old." }],
      });
      useDB.setState({ campaigns: [campaign] });

      const newFaq = [
        { question: "New Q1?", answer: "Answer 1" },
        { question: "New Q2?", answer: "Answer 2" },
      ];

      await useDB.getState().updateCampaign("c-1", { faq: newFaq });

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.faq).toEqual(newFaq);
    });

    it("optimistically updates campaign content links", async () => {
      const campaign = makeCampaign({
        id: "c-1",
        contentLinks: [],
      });
      useDB.setState({ campaigns: [campaign] });

      const newLinks = [
        { type: "video", label: "Tutorial", url: "https://example.com" },
      ];

      await useDB.getState().updateCampaign("c-1", {
        contentLinks: newLinks,
      });

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.contentLinks).toEqual(newLinks);
    });

    it("does nothing when campaign is not found", async () => {
      useDB.setState({ campaigns: [makeCampaign({ id: "c-1" })] });

      await useDB.getState().updateCampaign("nonexistent", {
        description: "Should not apply",
      });

      // Original campaign unchanged
      const original = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(original?.description).toBe("A test campaign");
    });

    it("preserves other campaign fields during partial update", async () => {
      const campaign = makeCampaign({
        id: "c-1",
        name: "My Campaign",
        status: "ACTIVE",
        cpmRate: 10,
      });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().updateCampaign("c-1", {
        description: "Updated desc",
      });

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.name).toBe("My Campaign");
      expect(updated?.status).toBe("ACTIVE");
      expect(updated?.cpmRate).toBe(10);
      expect(updated?.description).toBe("Updated desc");
    });
  });

  // ── pauseCampaign ──────────────────────────────────────────────
  describe("pauseCampaign", () => {
    it("sets campaign status to PAUSED", async () => {
      const campaign = makeCampaign({ id: "c-1", status: "ACTIVE" });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().pauseCampaign("c-1");

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.status).toBe("PAUSED");
    });

    it("does nothing when campaign is not found", async () => {
      useDB.setState({ campaigns: [makeCampaign({ id: "c-1" })] });
      await useDB.getState().pauseCampaign("nonexistent");

      const original = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(original?.status).toBe("ACTIVE");
    });

    it("does not affect other campaigns", async () => {
      const c1 = makeCampaign({ id: "c-1", status: "ACTIVE" });
      const c2 = makeCampaign({ id: "c-2", status: "ACTIVE" });
      useDB.setState({ campaigns: [c1, c2] });

      await useDB.getState().pauseCampaign("c-1");

      expect(
        useDB.getState().campaigns.find((c) => c.id === "c-1")?.status,
      ).toBe("PAUSED");
      expect(
        useDB.getState().campaigns.find((c) => c.id === "c-2")?.status,
      ).toBe("ACTIVE");
    });
  });

  // ── resumeCampaign ─────────────────────────────────────────────
  describe("resumeCampaign", () => {
    it("sets campaign status to ACTIVE", async () => {
      const campaign = makeCampaign({ id: "c-1", status: "PAUSED" });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().resumeCampaign("c-1");

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.status).toBe("ACTIVE");
    });

    it("does nothing when campaign is not found", async () => {
      useDB.setState({ campaigns: [makeCampaign({ id: "c-1" })] });
      await useDB.getState().resumeCampaign("nonexistent");

      const original = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(original?.status).toBe("ACTIVE");
    });
  });

  // ── archiveCampaign ────────────────────────────────────────────
  describe("archiveCampaign", () => {
    it("sets campaign status to ENDED", async () => {
      const campaign = makeCampaign({ id: "c-1", status: "ACTIVE" });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().archiveCampaign("c-1");

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.status).toBe("ENDED");
    });

    it("works on a paused campaign", async () => {
      const campaign = makeCampaign({ id: "c-1", status: "PAUSED" });
      useDB.setState({ campaigns: [campaign] });

      await useDB.getState().archiveCampaign("c-1");

      const updated = useDB.getState().campaigns.find((c) => c.id === "c-1");
      expect(updated?.status).toBe("ENDED");
    });

    it("does nothing when campaign is not found", async () => {
      useDB.setState({
        campaigns: [makeCampaign({ id: "c-1", status: "ACTIVE" })],
      });
      await useDB.getState().archiveCampaign("nonexistent");

      expect(
        useDB.getState().campaigns.find((c) => c.id === "c-1")?.status,
      ).toBe("ACTIVE");
    });
  });
});
