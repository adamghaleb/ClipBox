import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Toast = {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  exiting?: boolean;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

// ─── Store Interface ──────────────────────────────────────────────────────────

type AppStore = {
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

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// ─── Zustand Store ────────────────────────────────────────────────────────────

export const useAppStore = create<AppStore>((set, get) => ({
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
