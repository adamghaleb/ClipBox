"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Campaign } from "@/lib/supabase/db";
import { useDB } from "@/lib/supabase/db";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getCtaState } from "@/lib/campaign-utils";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { LogOut } from "lucide-react";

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
  const leaveCampaign = useDB((s) => s.leaveCampaign);
  const applyCampaign = useDB((s) => s.applyCampaign);

  const [justJoined, setJustJoined] = useState(false);
  const [justApplied, setJustApplied] = useState(false);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);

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

  function handleLeave() {
    setShowLeaveDialog(false);
    leaveCampaign(campaign.id);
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

      {/* Leave campaign button — only visible when already joined */}
      {joined && !isEnded && (
        <button
          onClick={() => setShowLeaveDialog(true)}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium text-text-muted transition-colors hover:text-status-red hover:bg-status-red/5"
        >
          <LogOut className="h-3.5 w-3.5" />
          Leave Campaign
        </button>
      )}

      <div className="mt-4 space-y-2 text-xs text-text-muted">
        <p>Max {campaign.maxSubmissionsPerDay} submissions/day</p>
        {campaign.maxPayPerClip > 0 && (
          <p>Max {formatCurrency(campaign.maxPayPerClip)} per clip</p>
        )}
        <p>Min {formatNumber(campaign.minViews)} views to earn</p>
      </div>

      {/* Confirm leave dialog */}
      <ConfirmDialog
        isOpen={showLeaveDialog}
        onConfirm={handleLeave}
        onCancel={() => setShowLeaveDialog(false)}
        title="Leave this campaign?"
        description="You'll be removed from this campaign. Any pending submissions will remain, but you won't be able to submit new clips unless you rejoin."
        confirmLabel="Leave Campaign"
        variant="danger"
      />
    </div>
  );
}
