"use client";

import { create } from "zustand";

export type ToastType = "success" | "error" | "warning" | "info";

type ToastAction = {
  label: string;
  onClick: () => void;
};

type Toast = {
  id: string;
  type: ToastType;
  message: string;
  action?: ToastAction;
  /** Duration in ms before auto-dismiss. Defaults to 4000, undo toasts use 5000. */
  duration: number;
  createdAt: number;
};

type AddToastOptions = {
  action?: ToastAction;
  /** Custom duration in ms. Defaults to 4000 (5000 for toasts with actions). */
  duration?: number;
};

type ToastStore = {
  toasts: Toast[];
  addToast: (
    type: ToastType,
    message: string,
    options?: AddToastOptions,
  ) => string;
  removeToast: (id: string) => void;
};

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (type, message, options) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const hasAction = !!options?.action;
    const duration = options?.duration ?? (hasAction ? 5000 : 4000);

    const toast: Toast = {
      id,
      type,
      message,
      action: options?.action,
      duration,
      createdAt: Date.now(),
    };

    set((s) => ({ toasts: [...s.toasts, toast].slice(-5) }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, duration);

    return id;
  },
  removeToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));

export function useToast() {
  const addToast = useToastStore((s) => s.addToast);

  return {
    success: (message: string, options?: AddToastOptions) =>
      addToast("success", message, options),
    error: (message: string, options?: AddToastOptions) =>
      addToast("error", message, options),
    warning: (message: string, options?: AddToastOptions) =>
      addToast("warning", message, options),
    info: (message: string, options?: AddToastOptions) =>
      addToast("info", message, options),
  };
}
