/**
 * Supabase Realtime subscriptions for ClipBox.
 *
 * Each function subscribes to Postgres Changes on a specific table
 * and returns an unsubscribe cleanup function.
 * Includes reconnection logic with exponential backoff (1s -> 2s -> 4s).
 */
import { createClient } from "@/lib/supabase/client";
import { logError, logInfo } from "@/lib/logger";
import type {
  Submission,
  Notification,
  SupportTicket,
  Campaign,
} from "@/lib/supabase/db";
import type { RealtimeChannel } from "@supabase/supabase-js";

// ─── Types ────────────────────────────────────────────────

type RealtimeEvent = "INSERT" | "UPDATE" | "DELETE";

type RealtimePayload<T> = {
  eventType: RealtimeEvent;
  new: T;
  old: Partial<T>;
};

type UnsubscribeFn = () => void;

// ─── Reconnection logic ──────────────────────────────────

const MAX_RECONNECT_RETRIES = 5;
const BASE_DELAY = 1000;

function scheduleReconnect(
  subscribeFn: () => RealtimeChannel,
  attempt: number,
  channelRef: { current: RealtimeChannel | null },
): void {
  if (attempt >= MAX_RECONNECT_RETRIES) {
    logError(
      "realtime:reconnect",
      `Max reconnection retries (${MAX_RECONNECT_RETRIES}) exceeded`,
    );
    return;
  }

  const delay = BASE_DELAY * Math.pow(2, attempt);
  logInfo(
    "realtime:reconnect",
    `Reconnecting in ${delay}ms (attempt ${attempt + 1})`,
  );

  setTimeout(() => {
    try {
      const newChannel = subscribeFn();
      channelRef.current = newChannel;
    } catch (err) {
      logError("realtime:reconnect", err);
      scheduleReconnect(subscribeFn, attempt + 1, channelRef);
    }
  }, delay);
}

// ─── Submissions ─────────────────────────────────────────

export function subscribeToSubmissions(
  campaignId: string | undefined,
  callback: (payload: RealtimePayload<Record<string, unknown>>) => void,
): UnsubscribeFn {
  const supabase = createClient();
  const channelName = campaignId
    ? `submissions:campaign:${campaignId}`
    : "submissions:all";

  const channelRef: { current: RealtimeChannel | null } = { current: null };

  const createSubscription = (): RealtimeChannel => {
    const filter = campaignId ? `campaign_id=eq.${campaignId}` : undefined;

    const channelConfig: Parameters<
      ReturnType<typeof createClient>["channel"]
    > = [channelName];

    const channel = supabase.channel(channelConfig[0]);

    // Subscribe to INSERT events
    const insertOpts: Record<string, unknown> = {
      event: "INSERT" as const,
      schema: "public",
      table: "submissions",
    };
    if (filter) insertOpts.filter = filter;

    channel.on(
      "postgres_changes" as never,
      insertOpts as never,
      (payload: {
        eventType: string;
        new: Record<string, unknown>;
        old: Record<string, unknown>;
      }) => {
        callback({
          eventType: "INSERT",
          new: payload.new,
          old: payload.old,
        });
      },
    );

    // Subscribe to UPDATE events
    const updateOpts: Record<string, unknown> = {
      event: "UPDATE" as const,
      schema: "public",
      table: "submissions",
    };
    if (filter) updateOpts.filter = filter;

    channel.on(
      "postgres_changes" as never,
      updateOpts as never,
      (payload: {
        eventType: string;
        new: Record<string, unknown>;
        old: Record<string, unknown>;
      }) => {
        callback({
          eventType: "UPDATE",
          new: payload.new,
          old: payload.old,
        });
      },
    );

    channel.subscribe((status: string) => {
      if (status === "SUBSCRIBED") {
        logInfo("realtime", `Subscribed to ${channelName}`);
      } else if (status === "CHANNEL_ERROR") {
        logError("realtime", `Channel error on ${channelName}`);
        scheduleReconnect(createSubscription, 0, channelRef);
      }
    });

    return channel;
  };

  channelRef.current = createSubscription();

  return () => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  };
}

// ─── Notifications ───────────────────────────────────────

export function subscribeToNotifications(
  userId: string,
  callback: (payload: RealtimePayload<Record<string, unknown>>) => void,
): UnsubscribeFn {
  const supabase = createClient();
  const channelName = `notifications:${userId}`;
  const channelRef: { current: RealtimeChannel | null } = { current: null };

  const createSubscription = (): RealtimeChannel => {
    const channel = supabase.channel(channelName);

    channel.on(
      "postgres_changes" as never,
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${userId}`,
      } as never,
      (payload: {
        eventType: string;
        new: Record<string, unknown>;
        old: Record<string, unknown>;
      }) => {
        callback({
          eventType: "INSERT",
          new: payload.new,
          old: payload.old,
        });
      },
    );

    channel.subscribe((status: string) => {
      if (status === "SUBSCRIBED") {
        logInfo("realtime", `Subscribed to ${channelName}`);
      } else if (status === "CHANNEL_ERROR") {
        logError("realtime", `Channel error on ${channelName}`);
        scheduleReconnect(createSubscription, 0, channelRef);
      }
    });

    return channel;
  };

  channelRef.current = createSubscription();

  return () => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  };
}

// ─── Support Tickets ─────────────────────────────────────

export function subscribeToTickets(
  userId: string,
  callback: (payload: RealtimePayload<Record<string, unknown>>) => void,
): UnsubscribeFn {
  const supabase = createClient();
  const channelName = `tickets:${userId}`;
  const channelRef: { current: RealtimeChannel | null } = { current: null };

  const createSubscription = (): RealtimeChannel => {
    const channel = supabase.channel(channelName);

    channel.on(
      "postgres_changes" as never,
      {
        event: "UPDATE",
        schema: "public",
        table: "support_tickets",
        filter: `user_id=eq.${userId}`,
      } as never,
      (payload: {
        eventType: string;
        new: Record<string, unknown>;
        old: Record<string, unknown>;
      }) => {
        callback({
          eventType: "UPDATE",
          new: payload.new,
          old: payload.old,
        });
      },
    );

    channel.subscribe((status: string) => {
      if (status === "SUBSCRIBED") {
        logInfo("realtime", `Subscribed to ${channelName}`);
      } else if (status === "CHANNEL_ERROR") {
        logError("realtime", `Channel error on ${channelName}`);
        scheduleReconnect(createSubscription, 0, channelRef);
      }
    });

    return channel;
  };

  channelRef.current = createSubscription();

  return () => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  };
}

// ─── Campaigns ───────────────────────────────────────────

export function subscribeToCampaigns(
  callback: (payload: RealtimePayload<Record<string, unknown>>) => void,
): UnsubscribeFn {
  const supabase = createClient();
  const channelName = "campaigns:status";
  const channelRef: { current: RealtimeChannel | null } = { current: null };

  const createSubscription = (): RealtimeChannel => {
    const channel = supabase.channel(channelName);

    channel.on(
      "postgres_changes" as never,
      {
        event: "UPDATE",
        schema: "public",
        table: "campaigns",
      } as never,
      (payload: {
        eventType: string;
        new: Record<string, unknown>;
        old: Record<string, unknown>;
      }) => {
        callback({
          eventType: "UPDATE",
          new: payload.new,
          old: payload.old,
        });
      },
    );

    channel.subscribe((status: string) => {
      if (status === "SUBSCRIBED") {
        logInfo("realtime", `Subscribed to ${channelName}`);
      } else if (status === "CHANNEL_ERROR") {
        logError("realtime", `Channel error on ${channelName}`);
        scheduleReconnect(createSubscription, 0, channelRef);
      }
    });

    return channel;
  };

  channelRef.current = createSubscription();

  return () => {
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  };
}

// Re-export types for consumer use
export type { RealtimePayload, UnsubscribeFn };
