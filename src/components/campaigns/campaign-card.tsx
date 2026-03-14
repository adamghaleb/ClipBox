"use client";

import type { Campaign } from "@/types";
import {
  cn,
  formatCurrency,
  formatNumber,
  formatTimeAgo,
  formatCountdown,
} from "@/lib/utils";
import {
  getCampaignTypeBadge,
  getCampaignGoalLabel,
  getStatusBadge,
} from "@/lib/status-config";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PlatformIconRow } from "@/components/ui/platform-icon";
import { Lock, Users, Eye, Clock, DollarSign } from "lucide-react";

export function CampaignCard({
  campaign,
  onClick,
}: {
  campaign: Campaign;
  onClick?: () => void;
}) {
  const typeBadge = getCampaignTypeBadge(campaign.type);
  const statusBadge = getStatusBadge(campaign.status);
  const goalLabel = getCampaignGoalLabel(campaign.goal);

  const budgetPercent =
    campaign.creatorBudget > 0
      ? Math.round((campaign.totalPaidOut / campaign.creatorBudget) * 100)
      : 0;

  const startDate = new Date(campaign.startDate);
  const endDate = new Date(campaign.endDate);
  const now = new Date();
  const isEnded = campaign.status === "ENDED" || endDate < now;
  const isEndingSoon = campaign.status === "ENDING_SOON";

  const timeLabel = isEnded
    ? "Ended"
    : isEndingSoon
      ? formatCountdown(endDate)
      : `Posted ${formatTimeAgo(startDate)}`;

  return (
    <Card
      hover
      onClick={onClick}
      className="group relative flex flex-col overflow-hidden"
    >
      {/* Thumbnail area */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {/* Gradient placeholder thumbnail */}
        <div
          className={cn(
            "absolute inset-0",
            campaign.type === "GAMEPLAY" &&
              "bg-gradient-to-br from-emerald-600/40 via-bg-elevated to-emerald-900/30",
            campaign.type === "EXISTING_CONTENT" &&
              "bg-gradient-to-br from-blue-600/40 via-bg-elevated to-blue-900/30",
            campaign.type === "SCRIPTED_VOICEOVER" &&
              "bg-gradient-to-br from-purple-600/40 via-bg-elevated to-purple-900/30",
            campaign.type === "LIGHT_INTEGRATION" &&
              "bg-gradient-to-br from-amber-600/40 via-bg-elevated to-amber-900/30",
          )}
        />

        {/* Campaign name overlay on thumbnail */}
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-4">
          <span className="text-xs font-medium uppercase tracking-wider text-white/60">
            {campaign.ownerName}
          </span>
        </div>

        {/* Status badge top-right */}
        <div className="absolute right-3 top-3">
          <Badge
            variant={statusBadge.color as "green" | "amber" | "gray"}
            className="text-[10px] font-semibold uppercase tracking-wide"
          >
            {statusBadge.label}
          </Badge>
        </div>

        {/* Apply Required lock */}
        {campaign.requireApplication && (
          <div className="absolute left-3 top-3">
            <div className="flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 backdrop-blur-sm">
              <Lock className="h-3 w-3 text-status-amber" />
              <span className="text-[10px] font-medium text-status-amber">
                Apply
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Card body — chunked into 3 visual groups */}
      <div className="flex flex-1 flex-col p-4">
        {/* ── CHUNK 1: Header — campaign name + brand + status ──── */}
        <div className="mb-3">
          {/* Badges row */}
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <Badge
              variant={typeBadge.color as "green" | "blue" | "purple" | "amber"}
            >
              {typeBadge.label}
            </Badge>
            <Badge variant="gray">{goalLabel}</Badge>
          </div>

          {/* Campaign name */}
          <h3 className="mb-1 line-clamp-2 text-sm font-bold leading-snug text-text-primary group-hover:text-white">
            {campaign.name}
          </h3>

          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-bg-elevated text-[8px] font-bold text-text-muted">
              {campaign.ownerName.charAt(0)}
            </div>
            <span className="text-xs text-text-secondary">
              {campaign.ownerName}
            </span>
          </div>
        </div>

        {/* ── Visual separator ─────────────────────────────────── */}
        <div className="mb-3 h-px bg-border" />

        {/* ── CHUNK 2: Metrics — CPM + budget progress + views ── */}
        <div className="mb-3">
          {/* CPM rate — prominent */}
          <div className="mb-2 flex items-baseline gap-1.5">
            <DollarSign className="h-3.5 w-3.5 text-text-muted" />
            <span className="text-xl font-bold text-text-primary">
              {formatCurrency(campaign.cpmRate)}
            </span>
            <span className="text-xs font-medium text-text-muted">CPM</span>
          </div>

          {/* Budget progress */}
          <div className="mb-2">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] text-text-muted">
                Budget paid out
              </span>
              <span className="text-[11px] font-medium text-text-secondary">
                {budgetPercent}%
              </span>
            </div>
            <Progress
              value={campaign.totalPaidOut}
              max={campaign.creatorBudget}
              className="h-1"
              barClassName={cn(
                budgetPercent >= 90
                  ? "bg-status-red"
                  : budgetPercent >= 70
                    ? "bg-status-amber"
                    : "bg-brand",
              )}
            />
          </div>

          {/* Views stat */}
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <Eye className="h-3.5 w-3.5 text-text-muted" />
            <span>
              {formatNumber(campaign.totalViews)} total views generated
            </span>
          </div>
        </div>

        {/* ── Visual separator ─────────────────────────────────── */}
        <div className="mb-3 h-px bg-border" />

        {/* ── CHUNK 3: Meta — platforms + time remaining + creators */}
        <div className="mt-auto flex flex-col gap-2">
          {/* Platforms */}
          <PlatformIconRow platforms={campaign.platforms} />

          <div className="flex items-center justify-between">
            {/* Time info */}
            <div className="flex items-center gap-1.5 text-xs text-text-muted">
              <Clock className="h-3 w-3" />
              <span>{timeLabel}</span>
            </div>

            {/* Creator count */}
            <div className="flex items-center gap-1.5 text-xs text-text-secondary">
              <Users className="h-3.5 w-3.5 text-text-muted" />
              <span>{formatNumber(campaign.totalCreators)}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
