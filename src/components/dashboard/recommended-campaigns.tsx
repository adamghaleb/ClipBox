"use client";

import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIconRow } from "@/components/ui/platform-icon";
import { formatCurrency } from "@/lib/utils";
import type { ScoredCampaign } from "@/lib/recommendations";

// ─── Match badge variant based on score ───────────────────────

function getMatchVariant(score: number): "green" | "blue" | "amber" | "gray" {
  if (score >= 80) return "green";
  if (score >= 50) return "blue";
  if (score >= 30) return "amber";
  return "gray";
}

// ─── Gradient presets ─────────────────────────────────────────

const gradients = [
  "from-brand/20 via-status-blue/15 to-transparent",
  "from-brand/25 via-status-green/15 to-transparent",
  "from-status-amber/20 via-brand/10 to-transparent",
  "from-status-purple/20 via-brand/15 to-transparent",
  "from-status-blue/20 via-brand/10 to-transparent",
];

function pickGradient(id: string): string {
  const hash = Math.abs(
    id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0),
  );
  return gradients[hash % gradients.length];
}

// ─── Single recommendation card ──────────────────────────────

function RecommendedCard({ campaign }: { campaign: ScoredCampaign }) {
  return (
    <Link href={`/campaigns/${campaign.slug}`}>
      <Card className="group flex flex-col w-[280px] min-w-[280px] shrink-0 overflow-hidden transition-all duration-300 hover:border-brand/25 hover:shadow-md hover:scale-[1.02]">
        {/* Gradient header with thumbnail */}
        <div
          className={`relative h-24 bg-gradient-to-br ${pickGradient(campaign.id)} bg-bg-elevated`}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-bg-card to-transparent" />

          {/* Match score badge */}
          <div className="absolute top-3 right-3">
            <Badge variant={getMatchVariant(campaign.matchScore)}>
              {campaign.matchScore}% match
            </Badge>
          </div>

          <div className="absolute bottom-3 left-4 right-4">
            <h3 className="text-sm font-semibold text-text-primary truncate">
              {campaign.name}
            </h3>
          </div>
        </div>

        {/* Card body */}
        <div className="flex flex-col gap-3 p-4">
          {/* Platform icons */}
          <PlatformIconRow platforms={campaign.platforms} />

          {/* CPM rate */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
              CPM Rate
            </span>
            <span className="text-sm font-semibold text-status-green tabular-nums">
              {formatCurrency(campaign.cpmRate)}
            </span>
          </div>

          {/* Min views */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider">
              Min views
            </span>
            <span className="text-xs text-text-secondary tabular-nums">
              {campaign.minViews.toLocaleString()}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

// ─── Section component ───────────────────────────────────────

type RecommendedCampaignsSectionProps = {
  recommendations: ScoredCampaign[];
};

export function RecommendedCampaignsSection({
  recommendations,
}: RecommendedCampaignsSectionProps) {
  if (recommendations.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand" />
          <h2 className="text-lg font-semibold text-text-primary">
            Recommended for You
          </h2>
        </div>
        <Link
          href="/campaigns"
          className="flex items-center gap-1 text-sm text-text-muted hover:text-brand transition-colors"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Horizontal scroll container */}
      <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-thin">
        {recommendations.map((campaign) => (
          <RecommendedCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </div>
  );
}
