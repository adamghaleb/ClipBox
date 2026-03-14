"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Check } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { cn, formatTimeAgo } from "@/lib/utils";
import { transition, fadeDownVariants, scaleVariants } from "@/lib/motion";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore(
    (s) => s.markAllNotificationsRead,
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <motion.button
        type="button"
        onClick={() => setOpen(!open)}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.1 }}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors duration-[var(--duration-instant)] ease-[var(--easing-default)] hover:bg-bg-elevated hover:text-text-primary"
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
      >
        <Bell className="h-4.5 w-4.5" />
        {unreadCount > 0 && (
          <motion.span
            key={unreadCount}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 15, stiffness: 400 }}
            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-status-red px-1 text-[10px] font-bold text-white"
          >
            {unreadCount}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />

            {/* Dropdown */}
            <motion.div
              variants={fadeDownVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={transition.fast}
              className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-border bg-bg-surface p-1 shadow-xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-sm font-semibold text-text-primary">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markAllNotificationsRead()}
                    className="flex items-center gap-1 text-xs font-medium text-brand transition-colors duration-[var(--duration-instant)] ease-[var(--easing-default)] hover:text-brand-light"
                  >
                    <Check className="h-3 w-3" />
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification list */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-3 py-8 text-center text-sm text-text-muted">
                    No notifications yet
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <motion.button
                      key={notif.id}
                      type="button"
                      onClick={() => {
                        if (!notif.read) {
                          markNotificationRead(notif.id);
                        }
                      }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-[var(--duration-instant)] ease-[var(--easing-default)] hover:bg-bg-elevated",
                        !notif.read && "bg-brand/5",
                      )}
                    >
                      {/* Unread dot */}
                      <div className="mt-1.5 shrink-0">
                        <div
                          className={cn(
                            "h-2 w-2 rounded-full transition-colors duration-[var(--duration-instant)] ease-[var(--easing-default)]",
                            notif.read ? "bg-transparent" : "bg-brand",
                          )}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary">
                          {notif.title}
                        </p>
                        <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">
                          {notif.body}
                        </p>
                        <p className="mt-1 text-[10px] text-text-muted">
                          {formatTimeAgo(new Date(notif.createdAt))}
                        </p>
                      </div>
                    </motion.button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
