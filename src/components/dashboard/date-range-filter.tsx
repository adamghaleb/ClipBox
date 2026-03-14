"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import type { DateRangePreset } from "@/hooks/use-date-range";

type DateRangeFilterProps = {
  preset: DateRangePreset;
  label: string;
  onPresetChange: (preset: DateRangePreset) => void;
  onCustomRange?: (from: Date, to: Date) => void;
};

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_30", label: "Last 30 Days" },
  { value: "last_90", label: "Last 90 Days" },
  { value: "all_time", label: "All Time" },
];

export function DateRangeFilter({
  preset,
  label,
  onPresetChange,
  onCustomRange,
}: DateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setShowCustom(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  function handlePresetSelect(presetValue: DateRangePreset) {
    onPresetChange(presetValue);
    setIsOpen(false);
    setShowCustom(false);
  }

  function handleCustomSubmit() {
    if (customFrom && customTo && onCustomRange) {
      onCustomRange(new Date(customFrom), new Date(customTo));
      setIsOpen(false);
      setShowCustom(false);
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-200",
          "border-border-strong bg-bg-card text-text-secondary hover:bg-bg-card-hover hover:text-text-primary",
          "focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
          isOpen && "border-brand/30 bg-bg-card-hover text-text-primary",
        )}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        {/* Calendar icon */}
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-text-muted"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        {label}
        {/* Chevron */}
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-text-muted transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 w-56 rounded-xl border border-border-strong bg-bg-card shadow-lg shadow-black/20 z-50 overflow-hidden">
          <div className="py-1">
            {PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => handlePresetSelect(p.value)}
                className={cn(
                  "w-full text-left px-3 py-2 text-xs transition-colors",
                  preset === p.value
                    ? "bg-brand/10 text-brand font-medium"
                    : "text-text-secondary hover:bg-bg-card-hover hover:text-text-primary",
                )}
                role="option"
                aria-selected={preset === p.value}
              >
                {p.label}
              </button>
            ))}

            {/* Custom range */}
            <div className="border-t border-border mt-1 pt-1">
              {!showCustom ? (
                <button
                  type="button"
                  onClick={() => setShowCustom(true)}
                  className={cn(
                    "w-full text-left px-3 py-2 text-xs transition-colors",
                    preset === "custom"
                      ? "bg-brand/10 text-brand font-medium"
                      : "text-text-secondary hover:bg-bg-card-hover hover:text-text-primary",
                  )}
                >
                  Custom Range...
                </button>
              ) : (
                <div className="px-3 py-2 space-y-2">
                  <div>
                    <label className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">
                      From
                    </label>
                    <input
                      type="date"
                      value={customFrom}
                      onChange={(e) => setCustomFrom(e.target.value)}
                      className="w-full rounded-lg border border-border bg-bg-elevated px-2 py-1 text-xs text-text-primary focus:border-brand/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">
                      To
                    </label>
                    <input
                      type="date"
                      value={customTo}
                      onChange={(e) => setCustomTo(e.target.value)}
                      className="w-full rounded-lg border border-border bg-bg-elevated px-2 py-1 text-xs text-text-primary focus:border-brand/50 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCustomSubmit}
                    disabled={!customFrom || !customTo}
                    className="w-full rounded-lg bg-brand px-2 py-1.5 text-xs font-medium text-white hover:bg-brand-hover disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  >
                    Apply
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
