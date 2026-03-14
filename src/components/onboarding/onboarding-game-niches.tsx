"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { StepCard } from "@/components/onboarding/step-card";
import { SelectableOption } from "@/components/onboarding/selectable-option";
import { gameNicheOptions } from "@/lib/config/onboarding-config";
import { cn } from "@/lib/utils";

export interface OnboardingGameNichesProps {
  selected: string[];
  onToggle: (label: string) => void;
  showOther: boolean;
  onToggleOther: () => void;
  otherValue: string;
  onOtherChange: (value: string) => void;
}

export function OnboardingGameNiches({
  selected,
  onToggle,
  showOther,
  onToggleOther,
  otherValue,
  onOtherChange,
}: OnboardingGameNichesProps) {
  return (
    <StepCard
      title="What games or content do you want to make clips for?"
      subtitle="Select all that apply"
    >
      {gameNicheOptions.map((opt) => (
        <SelectableOption
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          selected={selected.includes(opt.label)}
          onToggle={() => onToggle(opt.label)}
          mode="multi"
        />
      ))}

      {/* Other with free text */}
      <button
        type="button"
        onClick={onToggleOther}
        className={cn(
          "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer",
          showOther
            ? "border-brand bg-brand/10"
            : "border-border hover:border-border-strong hover:bg-bg-elevated",
        )}
      >
        <div
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200",
            showOther ? "border-brand bg-brand" : "border-border-strong",
          )}
        >
          {showOther && <Check className="h-3 w-3 text-white" />}
        </div>
        <span className="text-lg shrink-0">✏️</span>
        <span
          className={cn(
            "text-sm font-medium",
            showOther ? "text-text-primary" : "text-text-secondary",
          )}
        >
          Other
        </span>
      </button>

      {showOther && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <input
            type="text"
            placeholder="e.g., Fortnite, Valorant..."
            value={otherValue}
            onChange={(e) => onOtherChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-bg-elevated px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
          />
        </motion.div>
      )}
    </StepCard>
  );
}
