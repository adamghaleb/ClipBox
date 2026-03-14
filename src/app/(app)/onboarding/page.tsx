"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ClipBoxLogo } from "@/components/ui/clipbox-logo";
import { useDB } from "@/lib/supabase/db";
import type { OnboardingData, OnboardingStep } from "@/types";
import {
  slideVariants,
  canProceedFromStep,
  buildOnboardingPayload,
  TOTAL_STEPS,
} from "@/lib/config/onboarding-config";
import type { SocialLinksState } from "@/components/onboarding/onboarding-social-links";
import { OnboardingStepRenderer } from "@/components/onboarding/onboarding-step-renderer";
import { OnboardingCompletion } from "@/components/onboarding/onboarding-completion";

// ─── Component ───────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const [step, setStep] = useState<OnboardingStep>(1);
  const [direction, setDirection] = useState(1);
  const [otherGameNiche, setOtherGameNiche] = useState("");
  const [otherDiscovery, setOtherDiscovery] = useState("");
  const [showOtherGame, setShowOtherGame] = useState(false);
  const [showOtherDiscovery, setShowOtherDiscovery] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [data, setData] = useState<OnboardingData>({
    contentTypes: [],
    gameNiches: [],
    devicePlatforms: [],
    socialLinks: {},
    reachTier: "",
    acquisitionSource: "",
  });

  const [socialLinks, setSocialLinks] = useState<SocialLinksState>({
    tiktok: "",
    instagram: "",
    youtube: "",
    facebook: "",
  });

  // ─── Handlers ────────────────────────────────────────────────────────────

  const toggleMultiSelect = useCallback(
    (
      field: "contentTypes" | "gameNiches" | "devicePlatforms",
      value: string,
    ) => {
      setData((prev) => {
        const current = prev[field];
        const next = current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value];
        return { ...prev, [field]: next };
      });
    },
    [],
  );

  const setSingleSelect = useCallback(
    (field: "reachTier" | "acquisitionSource", value: string) => {
      setData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleSocialLinkChange = useCallback(
    (field: keyof SocialLinksState, value: string) => {
      setSocialLinks((p) => ({ ...p, [field]: value }));
    },
    [],
  );

  // ─── Validation ──────────────────────────────────────────────────────────

  const canProceed = useMemo(
    () =>
      canProceedFromStep(
        step,
        data,
        showOtherGame,
        otherGameNiche,
        showOtherDiscovery,
        otherDiscovery,
      ),
    [
      step,
      data,
      showOtherGame,
      otherGameNiche,
      showOtherDiscovery,
      otherDiscovery,
    ],
  );

  // ─── Navigation ──────────────────────────────────────────────────────────

  function goNext() {
    if (!canProceed) return;

    if (step === 4) {
      setData((prev) => ({
        ...prev,
        socialLinks: {
          tiktok: socialLinks.tiktok || undefined,
          instagram: socialLinks.instagram || undefined,
          youtube: socialLinks.youtube || undefined,
          facebook: socialLinks.facebook || undefined,
        },
      }));
    }

    if (step === 2 && showOtherGame && otherGameNiche.trim()) {
      setData((prev) => ({
        ...prev,
        gameNiches: [
          ...prev.gameNiches.filter((n) => n !== otherGameNiche.trim()),
          otherGameNiche.trim(),
        ],
      }));
    }

    if (step === 6 && showOtherDiscovery && otherDiscovery.trim()) {
      setData((prev) => ({
        ...prev,
        acquisitionSource: otherDiscovery.trim(),
      }));
    }

    if (step === TOTAL_STEPS) {
      const payload = buildOnboardingPayload(
        data,
        socialLinks,
        otherGameNiche,
        showOtherGame,
        otherDiscovery,
        showOtherDiscovery,
      );
      useDB.getState().completeOnboarding(payload);
      setCompleted(true);
      return;
    }

    setDirection(1);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS) as OnboardingStep);
  }

  function goBack() {
    if (step === 1) return;
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 1) as OnboardingStep);
  }

  // ─── Render ────────────────────────────────────────────────────────────

  if (completed) return <OnboardingCompletion />;

  return (
    <div className="flex min-h-screen flex-col hero-gradient">
      {/* Top progress area */}
      <div className="mx-auto w-full max-w-lg px-4 pt-8 sm:pt-12">
        <div className="mb-8 flex items-center justify-center gap-2">
          <ClipBoxLogo size={28} />
          <span className="text-lg font-bold text-brand">ClipBox</span>
        </div>

        <div className="mb-2 flex items-center justify-between text-xs text-text-muted">
          <span>
            Step {step} of {TOTAL_STEPS}
          </span>
          <span>{Math.round((step / TOTAL_STEPS) * 100)}%</span>
        </div>
        <Progress value={step} max={TOTAL_STEPS} className="mb-8 h-2" />
      </div>

      {/* Step content */}
      <div className="flex flex-1 flex-col items-center px-4 pb-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-lg"
          >
            <OnboardingStepRenderer
              step={step}
              data={data}
              socialLinks={socialLinks}
              showOtherGame={showOtherGame}
              otherGameNiche={otherGameNiche}
              showOtherDiscovery={showOtherDiscovery}
              otherDiscovery={otherDiscovery}
              onToggleMulti={toggleMultiSelect}
              onSingleSelect={setSingleSelect}
              onSocialLinkChange={handleSocialLinkChange}
              onToggleOtherGame={() => setShowOtherGame(!showOtherGame)}
              onOtherGameChange={setOtherGameNiche}
              onToggleOtherDiscovery={() =>
                setShowOtherDiscovery(!showOtherDiscovery)
              }
              onOtherDiscoveryChange={setOtherDiscovery}
              onClearAcquisition={() =>
                setData((p) => ({ ...p, acquisitionSource: "" }))
              }
              onSkipSocial={goNext}
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="mx-auto mt-8 flex w-full max-w-lg items-center justify-between gap-4">
          {step > 1 ? (
            <Button variant="ghost" onClick={goBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          ) : (
            <div />
          )}

          <Button onClick={goNext} disabled={!canProceed} className="gap-2">
            {step === TOTAL_STEPS ? "Complete Setup" : "Continue"}
            {step < TOTAL_STEPS ? (
              <ArrowRight className="h-4 w-4" />
            ) : (
              <Check className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
