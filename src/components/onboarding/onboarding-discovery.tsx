"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { StepCard } from "@/components/onboarding/step-card";
import { SelectableOption } from "@/components/onboarding/selectable-option";
import { discoveryOptions } from "@/lib/config/onboarding-config";
import { cn } from "@/lib/utils";

export interface OnboardingDiscoveryProps {
  selected: string;
  onSelect: (label: string) => void;
  showOther: boolean;
  onToggleOther: () => void;
  otherValue: string;
  onOtherChange: (value: string) => void;
}

export function OnboardingDiscovery({
  selected,
  onSelect,
  showOther,
  onToggleOther,
  otherValue,
  onOtherChange,
}: OnboardingDiscoveryProps) {
  return (
    <StepCard title="How did you find ClipBox?" subtitle="Select one">
      {discoveryOptions.map((opt) => (
        <SelectableOption
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          selected={selected === opt.label}
          onToggle={() => onSelect(opt.label)}
          mode="single"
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
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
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
            placeholder="How did you hear about us?"
            value={otherValue}
            onChange={(e) => onOtherChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-bg-elevated px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
          />
        </motion.div>
      )}
    </StepCard>
  );
}
