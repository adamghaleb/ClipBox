"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  PartyPopper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StepCard } from "@/components/onboarding/step-card";
import { SelectableOption } from "@/components/onboarding/selectable-option";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCelebrations } from "@/hooks/use-celebrations";
import type { OnboardingData, OnboardingStep } from "@/types";
import { cn } from "@/lib/utils";
import { mockCampaigns } from "@/lib/mock-data";

// ─── Step option definitions ─────────────────────────────────────────────────

const contentTypeOptions = [
  { icon: "🎮", label: "Gameplay clips (original footage I record myself)" },
  {
    icon: "🎬",
    label:
      "Clips of existing content (trailers, YouTube videos, footage from other sources)",
  },
  { icon: "🎙️", label: "Scripted voiceovers with captions" },
  { icon: "🔍", label: "I'm not sure yet / I want to explore" },
];

const gameNicheOptions = [
  { icon: "⛏️", label: "Minecraft" },
  { icon: "🟢", label: "Roblox" },
  { icon: "🧱", label: "Other UGC/sandbox" },
  { icon: "🔫", label: "Multiplayer FPS/competitive" },
  { icon: "🖥️", label: "PC games single player" },
  { icon: "🎉", label: "Social/party games" },
  { icon: "📺", label: "YouTube/streaming content" },
];

const platformOptions = [
  { icon: "💻", label: "PC" },
  { icon: "📱", label: "Mobile" },
  { icon: "🎮", label: "Console" },
];

const reachOptions = [
  { icon: "🌱", label: "Never posted" },
  { icon: "📊", label: "0 - 1K" },
  { icon: "📈", label: "1K - 5K" },
  { icon: "🚀", label: "5K - 25K" },
  { icon: "🔥", label: "25K - 100K" },
  { icon: "⚡", label: "100K - 500K" },
  { icon: "👑", label: "500K+" },
];

const discoveryOptions = [
  { icon: "▶️", label: "YouTube" },
  { icon: "🎵", label: "TikTok" },
  { icon: "📷", label: "Instagram" },
  { icon: "💬", label: "Word of Mouth" },
  { icon: "🔎", label: "Google Search" },
];

// ─── Animation variants ──────────────────────────────────────────────────────

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -80 : 80,
    opacity: 0,
  }),
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const { triggerMilestone } = useCelebrations();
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

  // Social link input state
  const [socialLinks, setSocialLinks] = useState({
    tiktok: "",
    instagram: "",
    youtube: "",
    facebook: "",
  });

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

  const canProceed = useMemo(() => {
    switch (step) {
      case 1:
        return data.contentTypes.length > 0;
      case 2:
        return (
          data.gameNiches.length > 0 ||
          (showOtherGame && otherGameNiche.trim() !== "")
        );
      case 3:
        return data.devicePlatforms.length > 0;
      case 4:
        return true; // social links are optional
      case 5:
        return data.reachTier !== "";
      case 6:
        return (
          data.acquisitionSource !== "" ||
          (showOtherDiscovery && otherDiscovery.trim() !== "")
        );
      default:
        return false;
    }
  }, [
    step,
    data,
    showOtherGame,
    otherGameNiche,
    showOtherDiscovery,
    otherDiscovery,
  ]);

  function goNext() {
    if (!canProceed) return;

    // Save social links on step 4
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

    // Save other game niche
    if (step === 2 && showOtherGame && otherGameNiche.trim()) {
      setData((prev) => ({
        ...prev,
        gameNiches: [
          ...prev.gameNiches.filter((n) => n !== otherGameNiche.trim()),
          otherGameNiche.trim(),
        ],
      }));
    }

    // Save other discovery
    if (step === 6 && showOtherDiscovery && otherDiscovery.trim()) {
      setData((prev) => ({
        ...prev,
        acquisitionSource: otherDiscovery.trim(),
      }));
    }

    if (step === 6) {
      setCompleted(true);
      triggerMilestone("onboarding-complete");
      return;
    }

    setDirection(1);
    setStep((s) => Math.min(s + 1, 6) as OnboardingStep);
  }

  function goBack() {
    if (step === 1) return;
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 1) as OnboardingStep);
  }

  // Recommended campaigns for completion screen
  const recommendedCampaigns = mockCampaigns
    .filter((c) => c.status === "ACTIVE")
    .slice(0, 3);

  // ─── Completion screen ────────────────────────────────────────────────────

  if (completed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 hero-gradient">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg text-center"
        >
          {/* Check icon with glow */}
          <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
            <div className="absolute inset-0 animate-pulse rounded-full bg-brand/20" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand/20">
              <PartyPopper className="h-8 w-8 text-brand" />
            </div>
          </div>

          <h1 className="mb-2 text-3xl font-bold text-text-primary">
            You're all set!
          </h1>
          <p className="mb-8 text-text-secondary">
            Your profile is configured. Start exploring campaigns and earning
            money for your clips.
          </p>

          {/* Recommended campaigns */}
          <div className="mb-8 space-y-3">
            <p className="text-sm font-medium text-text-muted uppercase tracking-wider">
              Recommended for you
            </p>
            <div className="grid gap-3">
              {recommendedCampaigns.map((campaign) => (
                <Card
                  key={campaign.id}
                  hover
                  className="flex items-center gap-4 p-4"
                  onClick={() => router.push(`/campaigns/${campaign.slug}`)}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bg-elevated">
                    <Sparkles className="h-5 w-5 text-brand" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-text-primary">
                      {campaign.name}
                    </p>
                    <p className="text-xs text-text-muted">
                      ${campaign.cpmRate.toFixed(2)} CPM
                    </p>
                  </div>
                  <Badge
                    variant={
                      campaign.type === "GAMEPLAY"
                        ? "green"
                        : campaign.type === "EXISTING_CONTENT"
                          ? "blue"
                          : campaign.type === "SCRIPTED_VOICEOVER"
                            ? "purple"
                            : "amber"
                    }
                  >
                    {campaign.type === "GAMEPLAY"
                      ? "Gameplay"
                      : campaign.type === "EXISTING_CONTENT"
                        ? "Existing Content"
                        : campaign.type === "SCRIPTED_VOICEOVER"
                          ? "Voiceover"
                          : "Brand Integration"}
                  </Badge>
                </Card>
              ))}
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              onClick={() => router.push("/campaigns")}
              className="w-full sm:w-auto"
            >
              Explore Campaigns
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                window.open("https://discord.gg/clipbox", "_blank")
              }
              className="w-full sm:w-auto"
            >
              Join the ClipBox Discord
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Main onboarding flow ────────────────────────────────────────────────

  return (
    <div className="flex min-h-screen flex-col hero-gradient">
      {/* Top progress area */}
      <div className="mx-auto w-full max-w-lg px-4 pt-8 sm:pt-12">
        {/* ClipBox logo */}
        <div className="mb-8 flex items-center justify-center gap-2">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            className="text-brand"
          >
            <path
              d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-lg font-bold text-text-primary">ClipBox</span>
        </div>

        {/* Step indicator + progress */}
        <div className="mb-2 flex items-center justify-between text-xs text-text-muted">
          <span>Step {step} of 6</span>
          <span>{Math.round((step / 6) * 100)}%</span>
        </div>
        <Progress value={step} max={6} className="mb-8 h-2" />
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
            {/* Step 1: Content Type */}
            {step === 1 && (
              <StepCard
                title="What type of content do you want to make?"
                subtitle="Select all that apply"
              >
                {contentTypeOptions.map((opt) => (
                  <SelectableOption
                    key={opt.label}
                    icon={opt.icon}
                    label={opt.label}
                    selected={data.contentTypes.includes(opt.label)}
                    onToggle={() =>
                      toggleMultiSelect("contentTypes", opt.label)
                    }
                    mode="multi"
                  />
                ))}
              </StepCard>
            )}

            {/* Step 2: Game & Content Categories */}
            {step === 2 && (
              <StepCard
                title="What games or content do you want to make clips for?"
                subtitle="Select all that apply"
              >
                {gameNicheOptions.map((opt) => (
                  <SelectableOption
                    key={opt.label}
                    icon={opt.icon}
                    label={opt.label}
                    selected={data.gameNiches.includes(opt.label)}
                    onToggle={() => toggleMultiSelect("gameNiches", opt.label)}
                    mode="multi"
                  />
                ))}

                {/* Other with free text */}
                <button
                  type="button"
                  onClick={() => setShowOtherGame(!showOtherGame)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer",
                    showOtherGame
                      ? "border-brand bg-brand/10"
                      : "border-border hover:border-border-strong hover:bg-bg-elevated",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200",
                      showOtherGame
                        ? "border-brand bg-brand"
                        : "border-border-strong",
                    )}
                  >
                    {showOtherGame && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <span className="text-lg shrink-0">✏️</span>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      showOtherGame
                        ? "text-text-primary"
                        : "text-text-secondary",
                    )}
                  >
                    Other
                  </span>
                </button>

                {showOtherGame && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <input
                      type="text"
                      placeholder="e.g., Fortnite, Valorant..."
                      value={otherGameNiche}
                      onChange={(e) => setOtherGameNiche(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-border bg-bg-elevated px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
                    />
                  </motion.div>
                )}
              </StepCard>
            )}

            {/* Step 3: Platforms */}
            {step === 3 && (
              <StepCard
                title="What do you play or create on?"
                subtitle="Select all that apply"
              >
                {platformOptions.map((opt) => (
                  <SelectableOption
                    key={opt.label}
                    icon={opt.icon}
                    label={opt.label}
                    selected={data.devicePlatforms.includes(opt.label)}
                    onToggle={() =>
                      toggleMultiSelect("devicePlatforms", opt.label)
                    }
                    mode="multi"
                  />
                ))}
              </StepCard>
            )}

            {/* Step 4: Social Media */}
            {step === 4 && (
              <StepCard
                title="Do you have social media accounts you'd post to?"
                subtitle="Optional — you can add these later"
              >
                <div className="space-y-4">
                  {/* TikTok */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                      TikTok
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <svg
                          viewBox="0 0 24 24"
                          fill="#ff0050"
                          className="h-4 w-4"
                        >
                          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.88-2.88 2.89 2.89 0 012.88-2.88c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V9.31a8.16 8.16 0 004.76 1.52v-3.4a4.85 4.85 0 01-1-.74z" />
                        </svg>
                      </div>
                      <input
                        type="url"
                        placeholder="https://tiktok.com/@yourhandle"
                        value={socialLinks.tiktok}
                        onChange={(e) =>
                          setSocialLinks((p) => ({
                            ...p,
                            tiktok: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border bg-bg-elevated py-3 pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
                      />
                    </div>
                  </div>

                  {/* Instagram */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                      Instagram
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <svg
                          viewBox="0 0 24 24"
                          fill="#E4405F"
                          className="h-4 w-4"
                        >
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                        </svg>
                      </div>
                      <input
                        type="url"
                        placeholder="https://instagram.com/yourhandle"
                        value={socialLinks.instagram}
                        onChange={(e) =>
                          setSocialLinks((p) => ({
                            ...p,
                            instagram: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border bg-bg-elevated py-3 pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
                      />
                    </div>
                  </div>

                  {/* YouTube */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                      YouTube
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <svg
                          viewBox="0 0 24 24"
                          fill="#ff0000"
                          className="h-4 w-4"
                        >
                          <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                        </svg>
                      </div>
                      <input
                        type="url"
                        placeholder="https://youtube.com/@yourchannel"
                        value={socialLinks.youtube}
                        onChange={(e) =>
                          setSocialLinks((p) => ({
                            ...p,
                            youtube: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border bg-bg-elevated py-3 pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
                      />
                    </div>
                  </div>

                  {/* Facebook */}
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                      Facebook
                    </label>
                    <div className="relative">
                      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                        <svg
                          viewBox="0 0 24 24"
                          fill="#1877F2"
                          className="h-4 w-4"
                        >
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                      </div>
                      <input
                        type="url"
                        placeholder="https://facebook.com/yourpage"
                        value={socialLinks.facebook}
                        onChange={(e) =>
                          setSocialLinks((p) => ({
                            ...p,
                            facebook: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-border bg-bg-elevated py-3 pl-9 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={goNext}
                    className="mt-2 w-full text-center text-sm text-text-muted transition-colors hover:text-text-secondary"
                  >
                    Skip for now — I'll add these later
                  </button>
                </div>
              </StepCard>
            )}

            {/* Step 5: Estimated Reach */}
            {step === 5 && (
              <StepCard
                title="If you posted a video right now, how many views do you think it would get?"
                subtitle="No wrong answer — this helps us recommend campaigns"
              >
                {reachOptions.map((opt) => (
                  <SelectableOption
                    key={opt.label}
                    icon={opt.icon}
                    label={opt.label}
                    selected={data.reachTier === opt.label}
                    onToggle={() => setSingleSelect("reachTier", opt.label)}
                    mode="single"
                  />
                ))}
              </StepCard>
            )}

            {/* Step 6: Discovery Source */}
            {step === 6 && (
              <StepCard title="How did you find ClipBox?" subtitle="Select one">
                {discoveryOptions.map((opt) => (
                  <SelectableOption
                    key={opt.label}
                    icon={opt.icon}
                    label={opt.label}
                    selected={data.acquisitionSource === opt.label}
                    onToggle={() =>
                      setSingleSelect("acquisitionSource", opt.label)
                    }
                    mode="single"
                  />
                ))}

                {/* Other with free text */}
                <button
                  type="button"
                  onClick={() => {
                    setShowOtherDiscovery(!showOtherDiscovery);
                    if (!showOtherDiscovery) {
                      setData((p) => ({ ...p, acquisitionSource: "" }));
                    }
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-200 cursor-pointer",
                    showOtherDiscovery
                      ? "border-brand bg-brand/10"
                      : "border-border hover:border-border-strong hover:bg-bg-elevated",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                      showOtherDiscovery
                        ? "border-brand bg-brand"
                        : "border-border-strong",
                    )}
                  >
                    {showOtherDiscovery && (
                      <Check className="h-3 w-3 text-white" />
                    )}
                  </div>
                  <span className="text-lg shrink-0">✏️</span>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      showOtherDiscovery
                        ? "text-text-primary"
                        : "text-text-secondary",
                    )}
                  >
                    Other
                  </span>
                </button>

                {showOtherDiscovery && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <input
                      type="text"
                      placeholder="How did you hear about us?"
                      value={otherDiscovery}
                      onChange={(e) => setOtherDiscovery(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-border bg-bg-elevated px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:border-brand/50 focus:ring-1 focus:ring-brand/20"
                    />
                  </motion.div>
                )}
              </StepCard>
            )}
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
            {step === 6 ? "Complete Setup" : "Continue"}
            {step < 6 ? (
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
