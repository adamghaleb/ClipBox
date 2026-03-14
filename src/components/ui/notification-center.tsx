"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  X,
  Check,
  CheckCheck,
  FileVideo,
  Megaphone,
  Wallet,
  Info,
  AlertTriangle,
} from "lucide-react";
import { cn, formatTimeAgo } from "@/lib/utils";
import {
  useNotificationStore,
  type AppNotification,
  type NotificationCategory,
} from "@/lib/store";

// ─── Category tabs ───────────────────────────────────────────────────────────

type TabValue = "all" | NotificationCategory;

const tabs: { value: TabValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "submissions", label: "Submissions" },
  { value: "campaigns", label: "Campaigns" },
  { value: "payouts", label: "Payouts" },
  { value: "system", label: "System" },
];

// ─── Notification icon mapping ───────────────────────────────────────────────

function NotificationIcon({ type }: { type: AppNotification["type"] }) {
  switch (type) {
    case "submission_approved":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-green-bg">
          <Check className="h-4 w-4 text-status-green" />
        </div>
      );
    case "submission_rejected":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-red-bg">
          <AlertTriangle className="h-4 w-4 text-status-red" />
        </div>
      );
    case "campaign_new":
    case "campaign_ending":
    case "campaign_ended":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-blue-bg">
          <Megaphone className="h-4 w-4 text-status-blue" />
        </div>
      );
    case "payout_completed":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-green-bg">
          <Wallet className="h-4 w-4 text-status-green" />
        </div>
      );
    case "payout_failed":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-red-bg">
          <Wallet className="h-4 w-4 text-status-red" />
        </div>
      );
    case "profile_reminder":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-amber-bg">
          <Info className="h-4 w-4 text-status-amber" />
        </div>
      );
    case "system_announcement":
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-purple-bg">
          <Info className="h-4 w-4 text-status-purple" />
        </div>
      );
    default:
      return (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bg-elevated">
          <Bell className="h-4 w-4 text-text-muted" />
        </div>
      );
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabValue>("all");
  const panelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const unreadCount = useNotificationStore((s) => s.unreadCount);

  const currentUnread = unreadCount();

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
    }
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Filter by tab
  const filteredNotifications =
    activeTab === "all"
      ? notifications
      : notifications.filter((n) => n.category === activeTab);

  function handleNotificationClick(notification: AppNotification) {
    markAsRead(notification.id);
    if (notification.href) {
      router.push(notification.href);
      setOpen(false);
    }
  }

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell trigger */}
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary"
        aria-label="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" />
        {currentUnread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-status-red px-1 text-[10px] font-bold text-white">
            {currentUnread > 9 ? "9+" : currentUnread}
          </span>
        )}
      </button>

      {/* Slide-over panel */}
      <AnimatePresence>
        {open && (
          <>
            {/* Mobile backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
              onClick={() => setOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed right-0 top-0 z-50 flex h-full w-full max-w-sm flex-col border-l border-border bg-bg-surface shadow-2xl lg:absolute lg:right-0 lg:top-12 lg:h-auto lg:max-h-[calc(100vh-8rem)] lg:w-96 lg:rounded-2xl lg:border"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <h2 className="text-sm font-semibold text-text-primary">
                  Notifications
                </h2>
                <div className="flex items-center gap-2">
                  {currentUnread > 0 && (
                    <button
                      onClick={markAllRead}
                      className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-brand transition-colors hover:bg-brand/10"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={() => setOpen(false)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-secondary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Category tabs */}
              <div className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setActiveTab(tab.value)}
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      activeTab === tab.value
                        ? "bg-brand/10 text-brand"
                        : "text-text-muted hover:bg-bg-elevated hover:text-text-secondary",
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Notification list */}
              <div className="flex-1 overflow-y-auto">
                {filteredNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-4 py-12">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-bg-elevated">
                      <Bell className="h-5 w-5 text-text-muted" />
                    </div>
                    <p className="text-sm font-medium text-text-primary">
                      No notifications
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      You&apos;re all caught up!
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {filteredNotifications.map((notification) => (
                      <button
                        key={notification.id}
                        onClick={() => handleNotificationClick(notification)}
                        className={cn(
                          "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-bg-elevated",
                          !notification.read && "bg-brand/[0.03]",
                        )}
                      >
                        <NotificationIcon type={notification.type} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p
                              className={cn(
                                "text-sm font-medium truncate",
                                notification.read
                                  ? "text-text-secondary"
                                  : "text-text-primary",
                              )}
                            >
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-text-muted line-clamp-2">
                            {notification.description}
                          </p>
                          <p className="mt-1 text-[11px] text-text-muted">
                            {formatTimeAgo(new Date(notification.timestamp))}
                          </p>
                          {notification.batchCount &&
                            notification.batchCount > 1 && (
                              <span className="mt-1 inline-flex items-center rounded-full bg-bg-elevated px-2 py-0.5 text-[10px] font-medium text-text-muted">
                                {notification.batchCount} items
                              </span>
                            )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
