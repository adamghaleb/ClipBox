"use client";

import { useToastStore } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { X, CheckCircle2, AlertTriangle, Info, XCircle } from "lucide-react";

const iconMap = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  success: "border-status-green/30 bg-status-green/5 text-status-green",
  error: "border-status-red/30 bg-status-red/5 text-status-red",
  warning: "border-status-amber/30 bg-status-amber/5 text-status-amber",
  info: "border-brand/30 bg-brand/5 text-brand",
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = iconMap[toast.type];
        return (
          <div
            key={toast.id}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm animate-in slide-in-from-right-5 fade-in duration-200",
              colorMap[toast.type],
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="text-sm font-medium text-text-primary">
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-2 shrink-0 rounded-lg p-0.5 text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
