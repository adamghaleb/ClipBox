"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Campaign } from "@/lib/supabase/db";
import { useDB } from "@/lib/supabase/db";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getCtaState } from "@/lib/campaign-utils";
import { Button } from "@/components/ui/button";

interface CampaignCtaSidebarProps {
  campaign: Campaign;
  isEnded: boolean;
}

export function CampaignCtaSidebar({
  campaign,
  isEnded,
}: CampaignCtaSidebarProps) {
  const router = useRouter();
  const isAuthenticated = useDB((s) => s.isAuthenticated);
  const isJoined = useDB((s) => s.isJoined);
  const joinCampaign = useDB((s) => s.joinCampaign);
  const applyCampaign = useDB((s) => s.applyCampaign);

  const [justJoined, setJustJoined] = useState(false);
  const [justApplied, setJustApplied] = useState(false);

  const joined = isJoined(campaign.id);

  const cta = getCtaState({
    campaign,
    isEnded,
    isAuthenticated,
    justJoined,
    justApplied,
    joined,
  });

  function handleCta() {
    if (isEnded || justJoined || justApplied) return;

    if (!isAuthenticated) {
      router.push("/register");
      return;
    }

    if (joined) {
      router.push(`/submit/${campaign.id}`);
      return;
    }

    if (campaign.requireApplication) {
      applyCampaign(campaign.id);
      setJustApplied(true);
      setTimeout(() => setJustApplied(false), 2000);
    } else {
      joinCampaign(campaign.id);
      setJustJoined(true);
      setTimeout(() => setJustJoined(false), 2000);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6">
      <Button
        variant={cta.variant}
        size="lg"
        disabled={cta.disabled}
        onClick={handleCta}
        className="w-full"
      >
        {cta.icon}
        {cta.label}
      </Button>

      <div className="mt-4 space-y-2 text-xs text-text-muted">
        <p>Max {campaign.maxSubmissionsPerDay} submissions/day</p>
        {campaign.maxPayPerClip > 0 && (
          <p>Max {formatCurrency(campaign.maxPayPerClip)} per clip</p>
        )}
        <p>Min {formatNumber(campaign.minViews)} views to earn</p>
      </div>
    </div>
  );
}
