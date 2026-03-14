import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Notification Types ──────────────────────────────────────────────────────

export type NotificationType =
  | "submission_approved"
  | "submission_rejected"
  | "campaign_new"
  | "campaign_ending"
  | "campaign_ended"
  | "payout_completed"
  | "payout_failed"
  | "profile_reminder"
  | "system_announcement";

export type NotificationCategory =
  | "submissions"
  | "campaigns"
  | "payouts"
  | "system";

export type AppNotification = {
  id: string;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  href?: string;
  batchCount?: number;
};

// ─── User Role ───────────────────────────────────────────────────────────────

export type UserRole = "CREATOR" | "OWNER" | "ADMIN";

// ─── Recently Viewed ─────────────────────────────────────────────────────────

export type RecentCampaign = {
  id: string;
  name: string;
  ownerName: string;
  thumbnail?: string;
  viewedAt: string;
};

// ─── Notification Store ──────────────────────────────────────────────────────

type NotificationState = {
  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, "id">) => void;
  markAsRead: (id: string) => void;
  markAllRead: () => void;
  clearAll: () => void;
  unreadCount: () => number;
};

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: generateMockNotifications(),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            },
            ...state.notifications,
          ],
        })),
      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        })),
      markAllRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),
      clearAll: () => set({ notifications: [] }),
      unreadCount: () => get().notifications.filter((n) => !n.read).length,
    }),
    {
      name: "clipbox-notifications",
    },
  ),
);

// ─── Recently Viewed Store ───────────────────────────────────────────────────

type RecentlyViewedState = {
  recentCampaigns: RecentCampaign[];
  addRecentCampaign: (campaign: Omit<RecentCampaign, "viewedAt">) => void;
  getRecentCampaigns: () => RecentCampaign[];
};

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      recentCampaigns: [],
      addRecentCampaign: (campaign) =>
        set((state) => {
          const filtered = state.recentCampaigns.filter(
            (c) => c.id !== campaign.id,
          );
          return {
            recentCampaigns: [
              { ...campaign, viewedAt: new Date().toISOString() },
              ...filtered,
            ].slice(0, 10),
          };
        }),
      getRecentCampaigns: () => get().recentCampaigns,
    }),
    {
      name: "clipbox-recently-viewed",
    },
  ),
);

// ─── Onboarding State Store ──────────────────────────────────────────────────

type OnboardingState = {
  completedOnboarding: boolean;
  lastOnboardingStep: number;
  setCompletedOnboarding: (completed: boolean) => void;
  setLastOnboardingStep: (step: number) => void;
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      completedOnboarding: false,
      lastOnboardingStep: 0,
      setCompletedOnboarding: (completed) =>
        set({ completedOnboarding: completed }),
      setLastOnboardingStep: (step) => set({ lastOnboardingStep: step }),
    }),
    {
      name: "clipbox-onboarding",
    },
  ),
);

// ─── Submission Draft Store ──────────────────────────────────────────────────

export type SubmissionDraft = {
  campaignId: string;
  videoUrl: string;
  requirementChecks: Record<string, boolean>;
  ftcAgreed: boolean;
  rulesAgreed: boolean;
  savedAt: string;
};

type SubmissionDraftState = {
  drafts: Record<string, SubmissionDraft>;
  saveDraft: (draft: SubmissionDraft) => void;
  getDraft: (campaignId: string) => SubmissionDraft | null;
  removeDraft: (campaignId: string) => void;
  hasDraft: (campaignId: string) => boolean;
};

export const useSubmissionDraftStore = create<SubmissionDraftState>()(
  persist(
    (set, get) => ({
      drafts: {},
      saveDraft: (draft) =>
        set((state) => ({
          drafts: {
            ...state.drafts,
            [draft.campaignId]: { ...draft, savedAt: new Date().toISOString() },
          },
        })),
      getDraft: (campaignId) => get().drafts[campaignId] ?? null,
      removeDraft: (campaignId) =>
        set((state) => {
          const { [campaignId]: _, ...rest } = state.drafts;
          return { drafts: rest };
        }),
      hasDraft: (campaignId) => !!get().drafts[campaignId],
    }),
    {
      name: "clipbox-submission-drafts",
    },
  ),
);

// ─── App Store (user role + recent pages) ────────────────────────────────────

type AppState = {
  userRole: UserRole;
  recentPages: { href: string; label: string; visitedAt: string }[];
  setUserRole: (role: UserRole) => void;
  addRecentPage: (href: string, label: string) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      userRole: "CREATOR",
      recentPages: [],
      setUserRole: (role) => set({ userRole: role }),
      addRecentPage: (href, label) =>
        set((state) => {
          const filtered = state.recentPages.filter((p) => p.href !== href);
          return {
            recentPages: [
              { href, label, visitedAt: new Date().toISOString() },
              ...filtered,
            ].slice(0, 10),
          };
        }),
    }),
    {
      name: "clipbox-app-state",
    },
  ),
);

// ─── Mock Notification Data ──────────────────────────────────────────────────

function generateMockNotifications(): AppNotification[] {
  return [
    {
      id: "notif_1",
      type: "submission_approved",
      category: "submissions",
      title: "Submission Approved",
      description:
        'Your clip for "Beast Games Season 2" has been approved. Views are now being tracked.',
      timestamp: "2026-03-14T10:30:00Z",
      read: false,
      href: "/dashboard",
    },
    {
      id: "notif_2",
      type: "submission_approved",
      category: "submissions",
      title: "3 Submissions Approved",
      description:
        "3 of your recent submissions have been approved across multiple campaigns.",
      timestamp: "2026-03-13T15:00:00Z",
      read: false,
      batchCount: 3,
      href: "/dashboard",
    },
    {
      id: "notif_3",
      type: "campaign_ending",
      category: "campaigns",
      title: "Campaign Ending Soon",
      description:
        '"Blox Fruits Update 25" ends in 1 day. Submit your clips before the deadline.',
      timestamp: "2026-03-13T09:00:00Z",
      read: false,
      href: "/campaigns/blox-fruits-update-25",
    },
    {
      id: "notif_4",
      type: "payout_completed",
      category: "payouts",
      title: "Payout Completed",
      description:
        "Your withdrawal of $494.00 has been deposited to your bank account.",
      timestamp: "2026-03-12T12:00:00Z",
      read: true,
      href: "/payouts",
    },
    {
      id: "notif_5",
      type: "campaign_new",
      category: "campaigns",
      title: "New Campaign Available",
      description:
        '"PEAK Launch Campaign" matches your content style. Check it out!',
      timestamp: "2026-03-11T08:00:00Z",
      read: true,
      href: "/campaigns/peak-launch-campaign",
    },
    {
      id: "notif_6",
      type: "submission_rejected",
      category: "submissions",
      title: "Submission Rejected",
      description:
        'Your clip for "HypeLands SMP" was rejected: Missing required hashtags or caption elements.',
      timestamp: "2026-03-10T15:00:00Z",
      read: true,
      href: "/dashboard",
    },
    {
      id: "notif_7",
      type: "profile_reminder",
      category: "system",
      title: "Complete Your Profile",
      description:
        "Add your social media links to get recommended for more campaigns.",
      timestamp: "2026-03-09T10:00:00Z",
      read: true,
      href: "/profile",
    },
    {
      id: "notif_8",
      type: "system_announcement",
      category: "system",
      title: "New Feature: Submission Analytics",
      description:
        "You can now see detailed view breakdowns for each of your approved submissions.",
      timestamp: "2026-03-08T12:00:00Z",
      read: true,
    },
  ];
}
