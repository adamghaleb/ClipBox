/**
 * React hooks for Supabase Realtime subscriptions.
 *
 * Subscribe on mount, unsubscribe on unmount.
 * On receiving events, update the Zustand store directly.
 */
import { useEffect } from "react";
import { useDB } from "@/lib/supabase/db";
import type {
  Submission,
  Notification,
  SupportTicket,
  Campaign,
  SubmissionStatus,
  TicketStatus,
  CampaignStatus,
  SocialPlatform,
} from "@/lib/supabase/db";
import {
  subscribeToSubmissions,
  subscribeToNotifications,
  subscribeToTickets,
  subscribeToCampaigns,
} from "@/lib/supabase/realtime";
import { logInfo } from "@/lib/logger";

// ─── Row → Entity mappers (duplicated from db.ts to avoid export coupling) ──

function submissionFromRow(row: Record<string, unknown>): Submission {
  return {
    id: row.id as string,
    campaignId: row.campaign_id as string,
    campaignName: row.campaign_name as string,
    userId: row.user_id as string,
    username: row.username as string,
    videoUrl: row.video_url as string,
    platform: row.platform as SocialPlatform,
    status: row.status as SubmissionStatus,
    views: Number(row.views) || 0,
    estimatedEarnings: Number(row.estimated_earnings) || 0,
    rejectionReason: (row.rejection_reason as string) || undefined,
    flagReason: (row.flag_reason as string) || undefined,
    submittedAt: row.submitted_at as string,
    reviewedAt: (row.reviewed_at as string) || undefined,
    reviewedBy: (row.reviewed_by as string) || undefined,
  };
}

function notificationFromRow(row: Record<string, unknown>): Notification {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    title: row.title as string,
    message: row.message as string,
    read: row.read as boolean,
    createdAt: row.created_at as string,
  };
}

function ticketFromRow(row: Record<string, unknown>): SupportTicket {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    username: row.username as string,
    category: row.category as string,
    subject: row.subject as string,
    message: row.message as string,
    status: row.status as TicketStatus,
    messages:
      (row.messages as {
        sender: "user" | "support";
        text: string;
        timestamp: string;
      }[]) || [],
    createdAt: row.created_at as string,
  };
}

function campaignFromRow(row: Record<string, unknown>): Partial<Campaign> {
  return {
    id: row.id as string,
    status: row.status as CampaignStatus,
  };
}

// ─── useRealtimeSubmissions ──────────────────────────────

export function useRealtimeSubmissions(campaignId?: string): void {
  useEffect(() => {
    const unsubscribe = subscribeToSubmissions(campaignId, (payload) => {
      const newRow = payload.new;
      if (!newRow?.id) return;

      const submission = submissionFromRow(newRow);

      if (payload.eventType === "INSERT") {
        logInfo("realtime:submissions", `New submission: ${submission.id}`);
        useDB.setState((state) => {
          // Avoid duplicates (optimistic insert may already exist)
          const exists = state.submissions.some((s) => s.id === submission.id);
          if (exists) return state;
          return {
            submissions: [submission, ...state.submissions],
          };
        });
      } else if (payload.eventType === "UPDATE") {
        logInfo("realtime:submissions", `Updated submission: ${submission.id}`);
        useDB.setState((state) => ({
          submissions: state.submissions.map((s) =>
            s.id === submission.id ? submission : s,
          ),
        }));
      }
    });

    return unsubscribe;
  }, [campaignId]);
}

// ─── useRealtimeNotifications ────────────────────────────

export function useRealtimeNotifications(): void {
  const userId = useDB((s) => s.currentUser?.id);

  useEffect(() => {
    if (!userId) return;

    const unsubscribe = subscribeToNotifications(userId, (payload) => {
      const newRow = payload.new;
      if (!newRow?.id) return;

      const notification = notificationFromRow(newRow);

      logInfo("realtime:notifications", `New notification: ${notification.id}`);
      useDB.setState((state) => {
        // Avoid duplicates
        const exists = state.notifications.some(
          (n) => n.id === notification.id,
        );
        if (exists) return state;
        return {
          notifications: [notification, ...state.notifications],
        };
      });
    });

    return unsubscribe;
  }, [userId]);
}

// ─── useRealtimeTickets ──────────────────────────────────

export function useRealtimeTickets(): void {
  const userId = useDB((s) => s.currentUser?.id);

  useEffect(() => {
    if (!userId) return;

    const unsubscribe = subscribeToTickets(userId, (payload) => {
      const newRow = payload.new;
      if (!newRow?.id) return;

      const ticket = ticketFromRow(newRow);

      logInfo("realtime:tickets", `Updated ticket: ${ticket.id}`);
      useDB.setState((state) => ({
        tickets: state.tickets.map((t) => (t.id === ticket.id ? ticket : t)),
      }));
    });

    return unsubscribe;
  }, [userId]);
}

// ─── useRealtimeCampaigns ────────────────────────────────

export function useRealtimeCampaigns(): void {
  useEffect(() => {
    const unsubscribe = subscribeToCampaigns((payload) => {
      const newRow = payload.new;
      if (!newRow?.id) return;

      const partial = campaignFromRow(newRow);

      logInfo(
        "realtime:campaigns",
        `Campaign ${partial.id} status changed to ${partial.status}`,
      );
      useDB.setState((state) => ({
        campaigns: state.campaigns.map((c) =>
          c.id === partial.id ? { ...c, ...partial } : c,
        ),
      }));
    });

    return unsubscribe;
  }, []);
}
