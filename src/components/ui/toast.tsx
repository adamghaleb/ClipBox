"use client";

import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { X, CheckCircle2, AlertCircle, Info } from "lucide-react";

const iconMap = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const colorMap = {
  success: "text-status-green",
  error: "text-status-red",
  info: "text-status-blue",
};

const bgMap = {
  success: "bg-status-green-bg border-status-green/20",
  error: "bg-status-red-bg border-status-red/20",
  info: "bg-status-blue-bg border-status-blue/20",
};

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.type];
        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm",
              bgMap[toast.type],
              toast.exiting ? "toast-exit" : "toast-enter",
            )}
          >
            <Icon
              className={cn("h-4 w-4 mt-0.5 shrink-0", colorMap[toast.type])}
            />
            <p className="flex-1 text-sm font-medium text-text-primary">
              {toast.message}
            </p>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 rounded-lg p-0.5 text-text-muted transition-colors hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
