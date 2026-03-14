import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Toast Types ─────────────────────────────────────────────────────────────

export type Toast = {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  exiting?: boolean;
};

// ─── Notification Types (HEAD optimistic) ────────────────────────────────────

export type Notification = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

// ─── Notification Types (swarm — rich typed notifications) ───────────────────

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

// ─── Submission Draft ────────────────────────────────────────────────────────

export type SubmissionDraft = {
  campaignId: string;
  videoUrl: string;
  requirementChecks: Record<string, boolean>;
  ftcAgreed: boolean;
  rulesAgreed: boolean;
  savedAt: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

let toastCounter = 0;

function generateToastId(): string {
  toastCounter += 1;
  return `toast_${toastCounter}_${Date.now()}`;
}

/** Simulate an async server call. Resolves after a short delay. */
function simulateAsync(delayMs = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

/** Simulate a failing async call for testing rollback. */
function simulateAsyncFailure(failRate = 0, delayMs = 600): Promise<void> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (Math.random() < failRate) {
        reject(new Error("Network error"));
      } else {
        resolve();
      }
    }, delayMs),
  );
}

// ─── App Store (HEAD optimistic patterns) ────────────────────────────────────

type OptimisticAppStore = {
  // Campaign join state
  joinedCampaignIds: Set<string>;
  joinCampaign: (campaignId: string) => void;
  leaveCampaign: (campaignId: string) => void;

  // Bookmark state
  bookmarkedCampaignIds: Set<string>;
  toggleBookmark: (campaignId: string) => void;

  // Notifications
  notifications: Notification[];
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;

  // Toasts
  toasts: Toast[];
  addToast: (message: string, type?: Toast["type"]) => void;
  removeToast: (id: string) => void;

  // Admin status changes
  campaignStatuses: Record<string, string>;
  setCampaignStatus: (campaignId: string, status: string) => void;

  // Admin moderation — optimistic approve/reject/viewbot actions
  removedSubmissionIds: Set<string>;
  approveSubmission: (submissionId: string) => void;
  rejectSubmission: (submissionId: string, reason: string) => void;
  removedViewbotIds: Set<string>;
  resolveViewbotFlag: (
    flagId: string,
    action: "approve" | "uphold" | "escalate",
  ) => void;

  // Admin user management — optimistic suspend/unsuspend
  userStatusOverrides: Record<string, "active" | "suspended">;
  toggleUserSuspension: (userId: string, currentStatus: string) => void;
};

export const useAppStore = create<OptimisticAppStore>((set, get) => ({
  // ── Campaign Join ─────────────────────────────────────────────────────────

  joinedCampaignIds: new Set(["camp_1", "camp_2", "camp_3"]),

  joinCampaign: (campaignId: string) => {
    const prev = new Set(get().joinedCampaignIds);

    // Optimistic: add immediately
    set({ joinedCampaignIds: new Set([...prev, campaignId]) });
    get().addToast("Joined campaign", "success");

    // Fire async operation
    simulateAsyncFailure(0, 500).catch(() => {
      // Revert on failure
      set({ joinedCampaignIds: prev });
      get().addToast("Failed to join campaign. Please try again.", "error");
    });
  },

  leaveCampaign: (campaignId: string) => {
    const prev = new Set(get().joinedCampaignIds);

    // Optimistic: remove immediately
    const next = new Set(prev);
    next.delete(campaignId);
    set({ joinedCampaignIds: next });
    get().addToast("Left campaign", "info");

    // Fire async operation
    simulateAsyncFailure(0, 500).catch(() => {
      // Revert on failure
      set({ joinedCampaignIds: prev });
      get().addToast("Failed to leave campaign. Please try again.", "error");
    });
  },

  // ── Bookmarks ─────────────────────────────────────────────────────────────

  bookmarkedCampaignIds: new Set<string>(),

  toggleBookmark: (campaignId: string) => {
    const prev = new Set(get().bookmarkedCampaignIds);
    const isBookmarked = prev.has(campaignId);

    // Optimistic toggle
    const next = new Set(prev);
    if (isBookmarked) {
      next.delete(campaignId);
    } else {
      next.add(campaignId);
    }
    set({ bookmarkedCampaignIds: next });
    get().addToast(
      isBookmarked ? "Removed from bookmarks" : "Bookmarked campaign",
      "success",
    );

    // Fire async operation
    simulateAsyncFailure(0, 400).catch(() => {
      // Revert on failure
      set({ bookmarkedCampaignIds: prev });
      get().addToast("Failed to update bookmark. Please try again.", "error");
    });
  },

  // ── Notifications ─────────────────────────────────────────────────────────

  notifications: [
    {
      id: "notif_1",
      title: "Clip Approved",
      body: 'Your clip for "Beast Games Season 2" has been approved and is now earning.',
      read: false,
      createdAt: "2026-03-10T14:30:00Z",
    },
    {
      id: "notif_2",
      title: "Payout Processed",
      body: "$494.00 has been sent to your Stripe account.",
      read: false,
      createdAt: "2026-03-09T10:00:00Z",
    },
    {
      id: "notif_3",
      title: "New Campaign",
      body: '"Razer x Gaming Creators" just launched. You might be a good fit.',
      read: true,
      createdAt: "2026-03-08T16:00:00Z",
    },
    {
      id: "notif_4",
      title: "Clip Rejected",
      body: 'Your clip for "HypeLands SMP" was rejected: Missing required hashtags.',
      read: false,
      createdAt: "2026-03-07T09:00:00Z",
    },
  ],

  markNotificationRead: (notificationId: string) => {
    const prev = get().notifications;

    // Optimistic: mark as read immediately
    set({
      notifications: prev.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n,
      ),
    });

    // Fire async
    simulateAsync(300).catch(() => {
      // Revert on failure
      set({ notifications: prev });
      get().addToast("Failed to update notification.", "error");
    });
  },

  markAllNotificationsRead: () => {
    const prev = get().notifications;

    // Optimistic: mark all as read
    set({
      notifications: prev.map((n) => ({ ...n, read: true })),
    });

    // Fire async
    simulateAsync(300).catch(() => {
      set({ notifications: prev });
      get().addToast("Failed to update notifications.", "error");
    });
  },

  // ── Toasts ────────────────────────────────────────────────────────────────

  toasts: [],

  addToast: (message: string, type: Toast["type"] = "info") => {
    const id = generateToastId();
    set({ toasts: [...get().toasts, { id, message, type }] });

    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      // Mark as exiting for animation
      set({
        toasts: get().toasts.map((t) =>
          t.id === id ? { ...t, exiting: true } : t,
        ),
      });
      // Remove after exit animation
      setTimeout(() => {
        set({ toasts: get().toasts.filter((t) => t.id !== id) });
      }, 150);
    }, 3000);
  },

  removeToast: (id: string) => {
    // Mark as exiting for animation
    set({
      toasts: get().toasts.map((t) =>
        t.id === id ? { ...t, exiting: true } : t,
      ),
    });
    // Remove after exit animation
    setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== id) });
    }, 150);
  },

  // ── Admin Status Changes ──────────────────────────────────────────────────

  campaignStatuses: {},

  setCampaignStatus: (campaignId: string, status: string) => {
    const prev = { ...get().campaignStatuses };

    // Optimistic: update status immediately
    set({
      campaignStatuses: { ...prev, [campaignId]: status },
    });
    get().addToast(`Campaign status updated to ${status}`, "success");

    // Fire async
    simulateAsyncFailure(0, 600).catch(() => {
      set({ campaignStatuses: prev });
      get().addToast("Failed to update status. Please try again.", "error");
    });
  },

  // ── Admin Moderation ────────────────────────────────────────────────────

  removedSubmissionIds: new Set<string>(),

  approveSubmission: (submissionId: string) => {
    const prev = new Set(get().removedSubmissionIds);

    // Optimistic: mark as removed immediately
    set({ removedSubmissionIds: new Set([...prev, submissionId]) });
    get().addToast("Submission approved", "success");

    // Fire async
    simulateAsyncFailure(0, 500).catch(() => {
      set({ removedSubmissionIds: prev });
      get().addToast("Failed to approve submission.", "error");
    });
  },

  rejectSubmission: (submissionId: string, reason: string) => {
    const prev = new Set(get().removedSubmissionIds);

    // Optimistic: mark as removed immediately
    set({ removedSubmissionIds: new Set([...prev, submissionId]) });
    get().addToast(`Submission rejected: ${reason.slice(0, 40)}...`, "info");

    // Fire async
    simulateAsyncFailure(0, 500).catch(() => {
      set({ removedSubmissionIds: prev });
      get().addToast("Failed to reject submission.", "error");
    });
  },

  removedViewbotIds: new Set<string>(),

  resolveViewbotFlag: (
    flagId: string,
    action: "approve" | "uphold" | "escalate",
  ) => {
    const prev = new Set(get().removedViewbotIds);

    // Optimistic: remove from queue immediately
    set({ removedViewbotIds: new Set([...prev, flagId]) });

    const labels = {
      approve: "Flag cleared — views approved",
      uphold: "Flag upheld — earnings paused",
      escalate: "Flag escalated for review",
    };
    get().addToast(labels[action], action === "approve" ? "success" : "info");

    // Fire async
    simulateAsyncFailure(0, 500).catch(() => {
      set({ removedViewbotIds: prev });
      get().addToast("Failed to update flag. Please try again.", "error");
    });
  },

  // ── Admin User Management ───────────────────────────────────────────────

  userStatusOverrides: {},

  toggleUserSuspension: (userId: string, currentStatus: string) => {
    const prev = { ...get().userStatusOverrides };
    const newStatus = currentStatus === "active" ? "suspended" : "active";

    // Optimistic: toggle status immediately
    set({
      userStatusOverrides: { ...prev, [userId]: newStatus },
    });
    get().addToast(
      newStatus === "suspended" ? "User suspended" : "Suspension lifted",
      newStatus === "suspended" ? "info" : "success",
    );

    // Fire async
    simulateAsyncFailure(0, 600).catch(() => {
      set({ userStatusOverrides: prev });
      get().addToast("Failed to update user status.", "error");
    });
  },
}));

// ─── Notification Store (swarm — persisted, rich typed) ──────────────────────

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

// ─── Recently Viewed Store (persisted) ───────────────────────────────────────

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

// ─── Onboarding State Store (persisted) ──────────────────────────────────────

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

// ─── Submission Draft Store (persisted) ──────────────────────────────────────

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

// ─── Persisted App State Store (user role + recent pages) ────────────────────

type PersistedAppState = {
  userRole: UserRole;
  recentPages: { href: string; label: string; visitedAt: string }[];
  setUserRole: (role: UserRole) => void;
  addRecentPage: (href: string, label: string) => void;
};

export const usePersistedAppStore = create<PersistedAppState>()(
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
