"use client";

import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  INITIAL_FORM,
  type CampaignForm,
  type UpdateFn,
} from "@/components/campaigns/create/form-config";
import { StepBasicInfo } from "@/components/campaigns/create/step-basic-info";
import { StepPlatforms } from "@/components/campaigns/create/step-platforms";
import { StepBudget } from "@/components/campaigns/create/step-budget";
import { StepRequirements } from "@/components/campaigns/create/step-requirements";
import { StepContentLinks } from "@/components/campaigns/create/step-content-links";
import { StepWhatToInclude } from "@/components/campaigns/create/step-what-to-include";
import { StepIdeaStarters } from "@/components/campaigns/create/step-idea-starters";
import { StepFaq } from "@/components/campaigns/create/step-faq";
import { StepAdvanced } from "@/components/campaigns/create/step-advanced";
import { StepReview } from "@/components/campaigns/create/step-review";

const STEPS = [
  "Basic Info",
  "Platforms",
  "Budget & Rewards",
  "Requirements",
  "Content Links",
  "What to Include",
  "Idea Starters",
  "FAQ",
  "Advanced Settings",
  "Review & Publish",
];

const STEP_COMPONENTS: ComponentType<{
  form: CampaignForm;
  update: UpdateFn;
}>[] = [
  StepBasicInfo,
  StepPlatforms,
  StepBudget,
  StepRequirements,
  StepContentLinks,
  StepWhatToInclude,
  StepIdeaStarters,
  StepFaq,
  StepAdvanced,
  StepReview,
];

export default function CreateCampaignPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<CampaignForm>(INITIAL_FORM);

  const update: UpdateFn = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const StepComponent = STEP_COMPONENTS[step];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Create Campaign</h1>
        <p className="text-text-secondary mt-1">
          Internal campaign builder — creates campaigns on behalf of brand
          partners.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStep(i)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              i === step
                ? "bg-brand text-white"
                : i < step
                  ? "bg-status-green-bg text-status-green"
                  : "bg-bg-elevated text-text-muted"
            }`}
          >
            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
              {i < step ? "\u2713" : i + 1}
            </span>
            {s}
          </button>
        ))}
      </div>

      {/* Step content */}
      <Card className="p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1">{STEPS[step]}</h2>
        <p className="text-sm text-text-muted mb-6">
          Step {step + 1} of {STEPS.length}
        </p>
        <StepComponent form={form} update={update} />
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>
        <Button
          onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))}
          disabled={step === STEPS.length - 1}
        >
          Continue <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
