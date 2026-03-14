"use client";

import { useProtectedRoute } from "@/hooks/use-protected-route";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTimeAgo } from "@/lib/utils";

export default function NotificationsPage() {
  const { ready } = useProtectedRoute();
  const notifications = useDB((s) => s.notifications);
  const markNotificationRead = useDB((s) => s.markNotificationRead);

  if (!ready) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  function handleMarkAllRead() {
    notifications
      .filter((n) => !n.read)
      .forEach((n) => markNotificationRead(n.id));
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Stay updated on your submissions and payouts
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </Button>
        )}
      </div>

      {/* Notification list */}
      <Card className="overflow-hidden">
        {notifications.length > 0 ? (
          notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                if (!n.read) markNotificationRead(n.id);
              }}
              className={cn(
                "flex w-full items-start gap-3 border-b border-border px-5 py-4 text-left transition-colors last:border-b-0",
                n.read
                  ? "bg-transparent hover:bg-bg-elevated/50"
                  : "bg-brand/[0.03] hover:bg-brand/[0.06]",
              )}
            >
              {/* Unread indicator */}
              <div className="mt-1.5 flex h-2 w-2 shrink-0">
                {!n.read && <span className="h-2 w-2 rounded-full bg-brand" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium",
                    n.read ? "text-text-secondary" : "text-text-primary",
                  )}
                >
                  {n.title}
                </p>
                <p className="mt-0.5 text-sm text-text-muted">{n.message}</p>
              </div>

              {/* Timestamp */}
              <span className="shrink-0 text-xs text-text-muted">
                {formatTimeAgo(new Date(n.createdAt))}
              </span>
            </button>
          ))
        ) : (
          <div className="flex flex-col items-center gap-4 px-4 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-bg-elevated">
              <Bell className="h-6 w-6 text-text-muted" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-secondary">
                No notifications yet
              </p>
              <p className="mt-1 text-xs text-text-muted">
                You will be notified when your submissions are reviewed or
                payouts are processed.
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
