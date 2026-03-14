"use client";

import type { OnboardingData, OnboardingStep } from "@/types";
import { OnboardingContentTypes } from "@/components/onboarding/onboarding-content-types";
import { OnboardingGameNiches } from "@/components/onboarding/onboarding-game-niches";
import { OnboardingDevices } from "@/components/onboarding/onboarding-devices";
import {
  OnboardingSocialLinks,
  type SocialLinksState,
} from "@/components/onboarding/onboarding-social-links";
import { OnboardingReachTier } from "@/components/onboarding/onboarding-reach-tier";
import { OnboardingDiscovery } from "@/components/onboarding/onboarding-discovery";

export interface OnboardingStepRendererProps {
  step: OnboardingStep;
  data: OnboardingData;
  socialLinks: SocialLinksState;
  showOtherGame: boolean;
  otherGameNiche: string;
  showOtherDiscovery: boolean;
  otherDiscovery: string;
  onToggleMulti: (
    field: "contentTypes" | "gameNiches" | "devicePlatforms",
    value: string,
  ) => void;
  onSingleSelect: (
    field: "reachTier" | "acquisitionSource",
    value: string,
  ) => void;
  onSocialLinkChange: (field: keyof SocialLinksState, value: string) => void;
  onToggleOtherGame: () => void;
  onOtherGameChange: (value: string) => void;
  onToggleOtherDiscovery: () => void;
  onOtherDiscoveryChange: (value: string) => void;
  onClearAcquisition: () => void;
  onSkipSocial: () => void;
}

export function OnboardingStepRenderer({
  step,
  data,
  socialLinks,
  showOtherGame,
  otherGameNiche,
  showOtherDiscovery,
  otherDiscovery,
  onToggleMulti,
  onSingleSelect,
  onSocialLinkChange,
  onToggleOtherGame,
  onOtherGameChange,
  onToggleOtherDiscovery,
  onOtherDiscoveryChange,
  onClearAcquisition,
  onSkipSocial,
}: OnboardingStepRendererProps) {
  switch (step) {
    case 1:
      return (
        <OnboardingContentTypes
          selected={data.contentTypes}
          onToggle={(label) => onToggleMulti("contentTypes", label)}
        />
      );
    case 2:
      return (
        <OnboardingGameNiches
          selected={data.gameNiches}
          onToggle={(label) => onToggleMulti("gameNiches", label)}
          showOther={showOtherGame}
          onToggleOther={onToggleOtherGame}
          otherValue={otherGameNiche}
          onOtherChange={onOtherGameChange}
        />
      );
    case 3:
      return (
        <OnboardingDevices
          selected={data.devicePlatforms}
          onToggle={(label) => onToggleMulti("devicePlatforms", label)}
        />
      );
    case 4:
      return (
        <OnboardingSocialLinks
          socialLinks={socialLinks}
          onChange={onSocialLinkChange}
          onSkip={onSkipSocial}
        />
      );
    case 5:
      return (
        <OnboardingReachTier
          selected={data.reachTier}
          onSelect={(label) => onSingleSelect("reachTier", label)}
        />
      );
    case 6:
      return (
        <OnboardingDiscovery
          selected={data.acquisitionSource}
          onSelect={(label) => onSingleSelect("acquisitionSource", label)}
          showOther={showOtherDiscovery}
          onToggleOther={() => {
            onToggleOtherDiscovery();
            if (!showOtherDiscovery) {
              onClearAcquisition();
            }
          }}
          otherValue={otherDiscovery}
          onOtherChange={onOtherDiscoveryChange}
        />
      );
    default:
      return null;
  }
}
