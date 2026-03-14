"use client";

import { StepCard } from "@/components/onboarding/step-card";
import { SelectableOption } from "@/components/onboarding/selectable-option";
import { contentTypeOptions } from "@/lib/config/onboarding-config";

export interface OnboardingContentTypesProps {
  selected: string[];
  onToggle: (label: string) => void;
}

export function OnboardingContentTypes({
  selected,
  onToggle,
}: OnboardingContentTypesProps) {
  return (
    <StepCard
      title="What type of content do you want to make?"
      subtitle="Select all that apply"
    >
      {contentTypeOptions.map((opt) => (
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
