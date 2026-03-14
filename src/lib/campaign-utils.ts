import type { Campaign } from "@/lib/supabase/db";
import { formatCurrency } from "@/lib/utils";
import {
  getCampaignTypeBadge,
  getCampaignGoalLabel,
  getStatusBadge,
} from "@/lib/status-config";
import { CheckCircle2, Lock } from "lucide-react";
import { createElement } from "react";

// ─── CTA Button State ──────────────────────────────────────────────────────────

export interface CtaState {
  label: string;
  variant: "primary" | "secondary" | "outline";
  disabled: boolean;
  icon: React.ReactNode;
}

export function getCtaState({
  campaign,
  isEnded,
  isAuthenticated,
  justJoined,
  justApplied,
  joined,
}: {
  campaign: Campaign;
  isEnded: boolean;
  isAuthenticated: boolean;
  justJoined: boolean;
  justApplied: boolean;
  joined: boolean;
}): CtaState {
  let label = "Join Campaign";
  let variant: "primary" | "secondary" | "outline" = "primary";
  let disabled = false;
  let icon: React.ReactNode = null;

  if (isEnded) {
    label = "Campaign Ended";
    variant = "secondary";
    disabled = true;
  } else if (!isAuthenticated) {
    label = "Sign Up to Join";
  } else if (justJoined || justApplied) {
    label = justApplied ? "Application Submitted" : "Joined!";
    variant = "secondary";
    disabled = true;
    icon = createElement(CheckCircle2, { className: "h-4 w-4" });
  } else if (joined) {
    label = "Submit Video";
  } else if (campaign.requireApplication) {
    label = "Apply to Join";
    icon = createElement(Lock, { className: "h-4 w-4" });
  }

  return { label, variant, disabled, icon };
}

// ─── How It Works Steps ────────────────────────────────────────────────────────

export interface HowItWorksStep {
  step: string;
  title: string;
  desc: string;
}

export function getHowItWorksSteps(cpmRate: number): HowItWorksStep[] {
  return [
    {
      step: "1",
      title: "Create your clip",
      desc: "Use the campaign's content or your own gameplay to create a short-form video that follows the requirements.",
    },
    {
      step: "2",
      title: "Post on your social media",
      desc: "Upload the clip to any of the eligible platforms with the required hashtags and captions.",
    },
    {
      step: "3",
      title: "Submit the link",
      desc: "Paste your video URL into ClipBox. Our system will start tracking views automatically.",
    },
    {
      step: "4",
      title: "Get paid per view",
      desc: `Earn ${formatCurrency(cpmRate)} per 1,000 views. Views are tracked in real-time and earnings are calculated daily.`,
    },
  ];
}

// ─── Derived Campaign Data ─────────────────────────────────────────────────────

export interface CampaignDerived {
  typeBadge: { label: string; color: string };
  statusBadge: { label: string; color: string };
  goalLabel: string;
  endDate: Date;
  startDate: Date;
  isEnded: boolean;
  budgetPercent: number;
}

export function deriveCampaignData(campaign: Campaign): CampaignDerived {
  const typeBadge = getCampaignTypeBadge(campaign.type);
  const statusBadge = getStatusBadge(campaign.status);
  const goalLabel = getCampaignGoalLabel(campaign.goal);
  const endDate = new Date(campaign.endDate);
  const startDate = new Date(campaign.startDate);
  const now = new Date();
  const isEnded = campaign.status === "ENDED" || endDate < now;
  const budgetPercent =
    campaign.totalDeposited > 0
      ? Math.round((campaign.totalPaidOut / campaign.totalDeposited) * 100)
      : 0;

  return {
    typeBadge,
    statusBadge,
    goalLabel,
    endDate,
    startDate,
    isEnded,
    budgetPercent,
  };
}

// ─── Content Link Icon Mapper ──────────────────────────────────────────────────

export function getContentLinkIconType(
  linkType: string,
): "video" | "folder" | "document" | "default" {
  const lower = linkType.toLowerCase();
  if (lower.includes("youtube") || lower.includes("video")) return "video";
  if (lower.includes("drive") || lower.includes("folder")) return "folder";
  if (lower.includes("doc") || lower.includes("text")) return "document";
  return "default";
}
