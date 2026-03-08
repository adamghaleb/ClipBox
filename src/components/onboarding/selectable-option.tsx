"use client";

import { cn } from "@/lib/utils";

type SelectableOptionProps = {
  icon: string;
  label: string;
  selected: boolean;
  onToggle: () => void;
  mode?: "multi" | "single";
};

export function SelectableOption({
  icon,
  label,
  selected,
  onToggle,
  mode = "multi",
}: SelectableOptionProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer w-full",
        selected
          ? "border-brand bg-brand/10 shadow-[0_0_0_1px_rgba(26,86,255,0.3)]"
          : "border-border hover:border-border-strong hover:bg-bg-elevated",
      )}
    >
      {/* Selection indicator */}
      <div
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200",
          mode === "single" ? "rounded-full" : "rounded-md",
          selected
            ? "border-brand bg-brand"
            : "border-border-strong group-hover:border-text-muted",
        )}
      >
        {selected && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className="text-white"
          >
            <path
              d="M2.5 6L5 8.5L9.5 3.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>

      {/* Icon */}
      <span className="text-lg shrink-0">{icon}</span>

      {/* Label */}
      <span
        className={cn(
          "text-sm font-medium transition-colors duration-200",
          selected ? "text-text-primary" : "text-text-secondary",
        )}
      >
        {label}
      </span>
    </button>
  );
}
