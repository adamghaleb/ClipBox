"use client";

import { StepCard } from "@/components/onboarding/step-card";
import { SelectableOption } from "@/components/onboarding/selectable-option";
import { platformOptions } from "@/lib/config/onboarding-config";

export interface OnboardingDevicesProps {
  selected: string[];
  onToggle: (label: string) => void;
}

export function OnboardingDevices({
  selected,
  onToggle,
}: OnboardingDevicesProps) {
  return (
    <StepCard
      title="What do you play or create on?"
      subtitle="Select all that apply"
    >
      {platformOptions.map((opt) => (
        <SelectableOption
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          selected={selected.includes(opt.label)}
          onToggle={() => onToggle(opt.label)}
          mode="multi"
        />
      ))}
    </StepCard>
  );
}
