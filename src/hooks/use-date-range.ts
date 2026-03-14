"use client";

import { useState, useCallback, useMemo, useEffect } from "react";

// ─── Date Range Presets ──────────────────────────────────────

export type DateRangePreset =
  | "today"
  | "this_week"
  | "this_month"
  | "last_30"
  | "last_90"
  | "all_time"
  | "custom";

export type DateRange = {
  from: Date;
  to: Date;
};

export type DateRangeState = {
  preset: DateRangePreset;
  range: DateRange;
  previousRange: DateRange;
  setPreset: (preset: DateRangePreset) => void;
  setCustomRange: (from: Date, to: Date) => void;
  label: string;
};

const PRESET_LABELS: Record<DateRangePreset, string> = {
  today: "Today",
  this_week: "This Week",
  this_month: "This Month",
  last_30: "Last 30 Days",
  last_90: "Last 90 Days",
  all_time: "All Time",
  custom: "Custom",
};

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function getPresetRange(preset: DateRangePreset): DateRange {
  const now = new Date();
  const today = startOfDay(now);

  switch (preset) {
    case "today":
      return { from: today, to: endOfDay(now) };

    case "this_week": {
      const dayOfWeek = now.getDay();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - dayOfWeek);
      return { from: startOfWeek, to: endOfDay(now) };
    }

    case "this_month": {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      return { from: startOfMonth, to: endOfDay(now) };
    }

    case "last_30": {
      const thirtyAgo = new Date(today);
      thirtyAgo.setDate(today.getDate() - 30);
      return { from: thirtyAgo, to: endOfDay(now) };
    }

    case "last_90": {
      const ninetyAgo = new Date(today);
      ninetyAgo.setDate(today.getDate() - 90);
      return { from: ninetyAgo, to: endOfDay(now) };
    }

    case "all_time":
      return {
        from: new Date("2020-01-01"),
        to: endOfDay(now),
      };

    case "custom":
      // Default to last 30 days for custom
      return getPresetRange("last_30");
  }
}

function getPreviousRange(range: DateRange): DateRange {
  const durationMs = range.to.getTime() - range.from.getTime();
  const previousTo = new Date(range.from.getTime() - 1);
  const previousFrom = new Date(previousTo.getTime() - durationMs);
  return { from: previousFrom, to: previousTo };
}

// ─── URL Search Params Persistence ──────────────────────────

function getPresetFromUrl(): DateRangePreset {
  if (typeof window === "undefined") return "last_30";
  const params = new URLSearchParams(window.location.search);
  const preset = params.get("range");
  if (preset && preset in PRESET_LABELS) {
    return preset as DateRangePreset;
  }
  return "last_30";
}

function setPresetInUrl(preset: DateRangePreset) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set("range", preset);
  window.history.replaceState({}, "", url.toString());
}

// ─── Hook ───────────────────────────────────────────────────

export function useDateRange(): DateRangeState {
  const [preset, setPresetState] = useState<DateRangePreset>(() =>
    getPresetFromUrl(),
  );
  const [customRange, setCustomRangeState] = useState<DateRange | null>(null);

  const range = useMemo(() => {
    if (preset === "custom" && customRange) {
      return customRange;
    }
    return getPresetRange(preset);
  }, [preset, customRange]);

  const previousRange = useMemo(() => getPreviousRange(range), [range]);

  const setPreset = useCallback((newPreset: DateRangePreset) => {
    setPresetState(newPreset);
    setPresetInUrl(newPreset);
  }, []);

  const setCustomRange = useCallback((from: Date, to: Date) => {
    setCustomRangeState({ from, to });
    setPresetState("custom");
    setPresetInUrl("custom");
  }, []);

  // Sync preset from URL on mount
  useEffect(() => {
    const urlPreset = getPresetFromUrl();
    if (urlPreset !== preset) {
      setPresetState(urlPreset);
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    preset,
    range,
    previousRange,
    setPreset,
    setCustomRange,
    label: PRESET_LABELS[preset],
  };
}

// ─── Filter Helper ──────────────────────────────────────────

export function filterByDateRange<T>(
  items: T[],
  range: DateRange,
  getDate: (item: T) => string | Date,
): T[] {
  return items.filter((item) => {
    const date = new Date(getDate(item));
    return date >= range.from && date <= range.to;
  });
}

export function computeDelta(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}
