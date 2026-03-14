"use client";

import { StepCard } from "@/components/onboarding/step-card";
import { SelectableOption } from "@/components/onboarding/selectable-option";
import { reachOptions } from "@/lib/config/onboarding-config";

export interface OnboardingReachTierProps {
  selected: string;
  onSelect: (label: string) => void;
}

export function OnboardingReachTier({
  selected,
  onSelect,
}: OnboardingReachTierProps) {
  return (
    <StepCard
      title="If you posted a video right now, how many views do you think it would get?"
      subtitle="No wrong answer — this helps us recommend campaigns"
    >
      {reachOptions.map((opt) => (
        <SelectableOption
          key={opt.label}
          icon={opt.icon}
          label={opt.label}
          selected={selected === opt.label}
          onToggle={() => onSelect(opt.label)}
          mode="single"
        />
      ))}
    </StepCard>
  );
}
