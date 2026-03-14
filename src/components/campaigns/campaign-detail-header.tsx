import type { Campaign } from "@/lib/supabase/db";
import type { CampaignDerived } from "@/lib/campaign-utils";
import { cn } from "@/lib/utils";
import {
  formatCurrency,
  formatNumber,
  formatCountdown,
  formatTimeAgo,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PlatformIconRow } from "@/components/ui/platform-icon";
import { Clock, DollarSign, Eye, Lock, Users } from "lucide-react";

interface CampaignDetailHeaderProps {
  campaign: Campaign;
  derived: CampaignDerived;
}

export function CampaignDetailHeader({
  campaign,
  derived,
}: CampaignDetailHeaderProps) {
  const {
    typeBadge,
    statusBadge,
    goalLabel,
    endDate,
    startDate,
    isEnded,
    budgetPercent,
  } = derived;

  return (
    <div className="mb-8 rounded-2xl border border-border bg-bg-card p-6 lg:p-8">
      {/* Brand row */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bg-elevated text-base font-bold text-text-muted">
          {campaign.ownerName.charAt(0)}
        </div>
        <div>
          <p className="text-xs text-text-muted">Posted by</p>
          <p className="text-sm font-semibold text-text-primary">
            {campaign.ownerName}
          </p>
        </div>
      </div>

      {/* Campaign name */}
      <h1 className="mb-4 text-2xl font-bold leading-tight text-text-primary lg:text-3xl">
        {campaign.name}
      </h1>

      {/* Badges */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge variant={statusBadge.color as "green" | "amber" | "gray"}>
          {statusBadge.label}
        </Badge>
        <Badge
          variant={typeBadge.color as "green" | "blue" | "purple" | "amber"}
        >
          {typeBadge.label}
        </Badge>
        <Badge variant="gray">{goalLabel}</Badge>
      </div>

      {/* Stats grid */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl bg-bg-elevated p-4">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <DollarSign className="h-3.5 w-3.5" />
            CPM Rate
          </div>
          <p className="mt-1 text-xl font-bold text-text-primary">
            {formatCurrency(campaign.cpmRate)}
          </p>
        </div>
        <div className="rounded-xl bg-bg-elevated p-4">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Clock className="h-3.5 w-3.5" />
            Time Remaining
          </div>
          <p className="mt-1 text-xl font-bold text-text-primary">
            {isEnded ? "Ended" : formatCountdown(endDate)}
          </p>
        </div>
        <div className="rounded-xl bg-bg-elevated p-4">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Eye className="h-3.5 w-3.5" />
            Total Views
          </div>
          <p className="mt-1 text-xl font-bold text-text-primary">
            {formatNumber(campaign.totalViews)}
          </p>
        </div>
        <div className="rounded-xl bg-bg-elevated p-4">
          <div className="flex items-center gap-1.5 text-xs text-text-muted">
            <Users className="h-3.5 w-3.5" />
            Creators
          </div>
          <p className="mt-1 text-xl font-bold text-text-primary">
            {formatNumber(campaign.totalCreators)}
          </p>
        </div>
      </div>

      {/* Meta info */}
      <div className="mb-5 flex flex-wrap items-center gap-5 text-sm text-text-secondary">
        <span className="flex items-center gap-1.5">
          <DollarSign className="h-4 w-4 text-text-muted" />
          CPM
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-text-muted" />
          Posted {formatTimeAgo(startDate)}
        </span>
        {campaign.requireApplication && (
          <span className="flex items-center gap-1.5 text-status-amber">
            <Lock className="h-4 w-4" />
            Application Required
          </span>
        )}
      </div>

      {/* Platforms */}
      <div className="mb-5">
        <PlatformIconRow platforms={campaign.platforms} />
      </div>

      {/* Budget progress */}
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-text-muted">
            {formatCurrency(campaign.totalPaidOut)} of{" "}
            {formatCurrency(campaign.totalDeposited)} budget paid
          </span>
          <span className="font-medium text-text-secondary">
            {budgetPercent}%
          </span>
        </div>
        <Progress
          value={campaign.totalPaidOut}
          max={campaign.totalDeposited}
          className="h-2"
          barClassName={cn(
            budgetPercent >= 90
              ? "bg-status-red"
              : budgetPercent >= 70
                ? "bg-status-amber"
                : "bg-brand",
          )}
        />
      </div>
    </div>
  );
}
