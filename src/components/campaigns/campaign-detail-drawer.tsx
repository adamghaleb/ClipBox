"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Campaign, TopClip } from "@/types";
import { cn, formatCurrency, formatNumber, formatCountdown } from "@/lib/utils";
import {
  getCampaignTypeBadge,
  getCampaignGoalLabel,
  getStatusBadge,
} from "@/lib/status-config";
import { Badge } from "@/components/ui/badge";
import type { StatusType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DisabledTooltip } from "@/components/ui/disabled-tooltip";
import { Progress } from "@/components/ui/progress";
import { PlatformIcon, PlatformIconRow } from "@/components/ui/platform-icon";
import { FaqAccordionItem } from "@/components/campaigns/campaign-faq-accordion-item";
import { ContentLinkIcon } from "@/components/campaigns/campaign-content-link-icon";
import { SectionHeading } from "@/components/campaigns/campaign-section-heading";
import {
  X,
  Clock,
  Globe,
  DollarSign,
  Lightbulb,
  Trophy,
  AlertCircle,
  Hash,
  Link2,
  HelpCircle,
  ExternalLink,
  Play,
  Eye,
  Lock,
  FileText,
} from "lucide-react";

// ─── Tab Types ────────────────────────────────────────────────────────────────

type DrawerTab = "overview" | "requirements" | "resources";

const TAB_LABELS: Record<DrawerTab, string> = {
  overview: "Overview",
  requirements: "Requirements",
  resources: "Resources",
};

const campaignStatusToStatusType: Record<string, StatusType> = {
  ACTIVE: "active",
  ENDING_SOON: "pending",
  ENDED: "ended",
  DRAFT: "ended",
  PAUSED: "pending",
  PENDING_DEPOSIT: "pending",
};

// ─── Top Clip Card ─────────────────────────────────────────────────────────────

function TopClipCard({ clip }: { clip: TopClip }) {
  return (
    <a
      href={clip.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group/clip flex items-center gap-3 rounded-xl border border-border bg-bg-elevated p-3 transition-colors hover:bg-bg-card-hover"
    >
      {/* Thumbnail placeholder */}
      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-bg-card">
        <Play className="h-5 w-5 text-text-muted" />
        <div className="absolute -right-1 -top-1">
          <PlatformIcon platform={clip.platform} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">
          @{clip.creatorUsername}
        </p>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="flex items-center gap-1 text-xs text-text-secondary">
            <Eye className="h-3 w-3" />
            {formatNumber(clip.viewCount)}
          </span>
          <span className="text-xs font-medium text-status-green">
            {formatCurrency(clip.estimatedEarnings)}
          </span>
        </div>
      </div>

      <ExternalLink className="h-4 w-4 shrink-0 text-text-muted opacity-0 transition-opacity group-hover/clip:opacity-100" />
    </a>
  );
}

// ─── Tab Bar ──────────────────────────────────────────────────────────────────

function DrawerTabBar({
  active,
  onChange,
}: {
  active: DrawerTab;
  onChange: (tab: DrawerTab) => void;
}) {
  return (
    <div className="flex border-b border-border">
      {(Object.keys(TAB_LABELS) as DrawerTab[]).map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={cn(
            "flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-colors",
            active === tab
              ? "border-b-2 border-brand text-brand"
              : "text-text-muted hover:text-text-primary",
          )}
        >
          {TAB_LABELS[tab]}
        </button>
      ))}
    </div>
  );
}

// ─── Main Drawer Component ─────────────────────────────────────────────────────

export function CampaignDetailDrawer({
  campaign,
  topClips,
  open,
  onClose,
}: {
  campaign: Campaign | null;
  topClips: TopClip[];
  open: boolean;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DrawerTab>("overview");

  if (!campaign) return null;

  const typeBadge = getCampaignTypeBadge(campaign.type);
  const statusBadge = getStatusBadge(campaign.status);
  const goalLabel = getCampaignGoalLabel(campaign.goal);
  const endDate = new Date(campaign.endDate);
  const now = new Date();
  const isEnded = campaign.status === "ENDED" || endDate < now;
  const budgetPercent =
    campaign.creatorBudget > 0
      ? Math.round((campaign.totalPaidOut / campaign.creatorBudget) * 100)
      : 0;

  // Determine CTA button state
  let ctaLabel = "Join Campaign";
  let ctaVariant: "primary" | "secondary" | "outline" = "primary";
  let ctaDisabled = false;

  if (isEnded) {
    ctaLabel = "Campaign Ended";
    ctaVariant = "secondary";
    ctaDisabled = true;
  } else if (campaign.requireApplication) {
    ctaLabel = "Apply to Join";
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/60"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-border bg-bg-surface shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              aria-label="Close drawer"
              className="absolute right-4 top-4 z-10 flex min-h-11 min-w-11 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto">
              {/* ── Header Block ──────────────────────────────────────── */}
              <div className="border-b border-border p-6">
                {/* Brand row */}
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bg-elevated text-sm font-bold text-text-muted">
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
                <h2 className="mb-3 text-xl font-bold leading-tight text-text-primary">
                  {campaign.name}
                </h2>

                {/* Badges */}
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <Badge
                    variant={statusBadge.color as "green" | "amber" | "gray"}
                    status={campaignStatusToStatusType[campaign.status]}
                  >
                    {statusBadge.label}
                  </Badge>
                  <Badge
                    variant={
                      typeBadge.color as "green" | "blue" | "purple" | "amber"
                    }
                  >
                    {typeBadge.label}
                  </Badge>
                  <Badge variant="gray">{goalLabel}</Badge>
                </div>

                {/* Key stats grid */}
                <div className="mb-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-bg-elevated p-3">
                    <div className="flex items-center gap-1.5 text-xs text-text-muted">
                      <DollarSign className="h-3.5 w-3.5" />
                      CPM Rate
                    </div>
                    <p className="mt-1 text-lg font-bold text-text-primary">
                      {formatCurrency(campaign.cpmRate)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-bg-elevated p-3">
                    <div className="flex items-center gap-1.5 text-xs text-text-muted">
                      <Clock className="h-3.5 w-3.5" />
                      Time
                    </div>
                    <p className="mt-1 text-lg font-bold text-text-primary">
                      {isEnded ? "Ended" : formatCountdown(endDate)}
                    </p>
                  </div>
                </div>

                {/* Platforms */}
                <div className="mb-4">
                  <PlatformIconRow platforms={campaign.platforms} />
                </div>

                {/* Budget progress */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-text-muted">
                      {formatCurrency(campaign.totalPaidOut)} of{" "}
                      {formatCurrency(campaign.creatorBudget)} budget paid
                    </span>
                    <span className="font-medium text-text-secondary">
                      {budgetPercent}%
                    </span>
                  </div>
                  <Progress
                    value={campaign.totalPaidOut}
                    max={campaign.creatorBudget}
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

              {/* ── Tab Bar ─────────────────────────────────────────── */}
              <DrawerTabBar active={activeTab} onChange={setActiveTab} />

              {/* ── Tab Content ─────────────────────────────────────── */}

              {/* Overview Tab */}
              {activeTab === "overview" && (
                <>
                  {/* Details */}
                  <div className="border-b border-border p-6">
                    <SectionHeading variant="drawer" icon={FileText}>
                      Details
                    </SectionHeading>
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {campaign.description}
                    </p>
                  </div>

                  {/* Idea Starters */}
                  {campaign.ideaStarters.length > 0 && (
                    <div className="border-b border-border p-6">
                      <SectionHeading variant="drawer" icon={Lightbulb}>
                        Idea Starters
                      </SectionHeading>
                      <ul className="flex flex-col gap-2">
                        {campaign.ideaStarters.map((idea, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-text-secondary"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                            {idea}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Top Performing Clips */}
                  {topClips.length > 0 && (
                    <div className="border-b border-border p-6">
                      <SectionHeading variant="drawer" icon={Trophy}>
                        Top Performing Clips
                      </SectionHeading>
                      <div className="flex flex-col gap-2">
                        {topClips.map((clip) => (
                          <TopClipCard key={clip.id} clip={clip} />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Bonus Prize Block */}
                  {campaign.bonusPrizeAmount && campaign.bonusPrizeDesc && (
                    <div className="border-b border-border p-6">
                      <div className="rounded-xl border border-status-amber/30 bg-status-amber-bg p-4">
                        <div className="mb-2 flex items-center gap-2">
                          <Trophy className="h-5 w-5 text-status-amber" />
                          <h3 className="text-sm font-bold text-status-amber">
                            Bonus Prize:{" "}
                            {formatCurrency(campaign.bonusPrizeAmount)}
                          </h3>
                        </div>
                        <p className="text-sm leading-relaxed text-text-secondary">
                          {campaign.bonusPrizeDesc}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* How It Works */}
                  <div className="border-b border-border p-6">
                    <SectionHeading variant="drawer" icon={Play}>
                      How It Works
                    </SectionHeading>
                    <div className="flex flex-col gap-3">
                      {[
                        {
                          step: "1",
                          title: "Create your clip",
                          desc: "Use the campaign's content or your own gameplay to create a short-form video that follows the requirements above.",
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
                          desc: `Earn ${formatCurrency(campaign.cpmRate)} per 1,000 views. Views are tracked in real-time and earnings are calculated daily.`,
                        },
                      ].map((item) => (
                        <div key={item.step} className="flex items-start gap-3">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                            {item.step}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-text-primary">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                              {item.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Requirements Tab */}
              {activeTab === "requirements" && (
                <>
                  {/* Reminders */}
                  {campaign.requirements.length > 0 && (
                    <div className="border-b border-border p-6">
                      <SectionHeading variant="drawer" icon={AlertCircle}>
                        Reminders
                      </SectionHeading>
                      <ul className="flex flex-col gap-2">
                        {campaign.requirements.map((req, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-text-secondary"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-status-amber" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* What to Include */}
                  <div className="border-b border-border p-6">
                    <SectionHeading variant="drawer" icon={Hash}>
                      What to Include
                    </SectionHeading>

                    {/* Required hashtags */}
                    {campaign.requiredHashtags.length > 0 && (
                      <div className="mb-4">
                        <p className="mb-2 text-xs font-medium text-text-muted">
                          Required Hashtags
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {campaign.requiredHashtags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Min video length */}
                    {campaign.minVideoLength && (
                      <div className="mb-4">
                        <p className="mb-1 text-xs font-medium text-text-muted">
                          Minimum Video Length
                        </p>
                        <p className="text-sm text-text-secondary">
                          {campaign.minVideoLength} seconds
                        </p>
                      </div>
                    )}

                    {/* Caption instructions */}
                    {campaign.captionInstructions && (
                      <div>
                        <p className="mb-1 text-xs font-medium text-text-muted">
                          Caption Instructions
                        </p>
                        <p className="text-sm text-text-secondary">
                          {campaign.captionInstructions}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Meta info */}
                  <div className="border-b border-border p-6">
                    <SectionHeading variant="drawer" icon={Globe}>
                      Additional Info
                    </SectionHeading>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
                      {campaign.language && (
                        <span className="flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 text-text-muted" />
                          Language: {campaign.language.toUpperCase()}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <DollarSign className="h-3.5 w-3.5 text-text-muted" />
                        Payment: CPM
                      </span>
                      {campaign.requireApplication && (
                        <span className="flex items-center gap-1.5 text-status-amber">
                          <Lock className="h-3.5 w-3.5" />
                          Application Required
                        </span>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Resources Tab */}
              {activeTab === "resources" && (
                <>
                  {/* Content to Use */}
                  {campaign.contentLinks.length > 0 && (
                    <div className="border-b border-border p-6">
                      <SectionHeading variant="drawer" icon={Link2}>
                        Content to Use
                      </SectionHeading>
                      <div className="flex flex-col gap-2">
                        {campaign.contentLinks
                          .sort((a, b) => a.sortOrder - b.sortOrder)
                          .map((link) => (
                            <a
                              key={link.id}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 rounded-xl border border-border bg-bg-elevated p-3 transition-colors hover:bg-bg-card-hover"
                            >
                              <ContentLinkIcon linkType={link.linkType} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-text-primary truncate">
                                  {link.label}
                                </p>
                                <p className="text-xs text-text-muted truncate">
                                  {link.linkType}
                                </p>
                              </div>
                              <ExternalLink className="h-4 w-4 shrink-0 text-text-muted" />
                            </a>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* FAQ Accordion */}
                  {campaign.faqItems.length > 0 && (
                    <div className="border-b border-border p-6">
                      <SectionHeading variant="drawer" icon={HelpCircle}>
                        FAQ
                      </SectionHeading>
                      <div className="rounded-xl border border-border bg-bg-elevated p-1">
                        <div className="px-3">
                          {campaign.faqItems
                            .sort((a, b) => a.sortOrder - b.sortOrder)
                            .map((faq) => (
                              <FaqAccordionItem
                                key={faq.id}
                                variant="drawer"
                                question={faq.question}
                                answer={faq.answer}
                              />
                            ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Empty state if no resources */}
                  {campaign.contentLinks.length === 0 &&
                    campaign.faqItems.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-16 text-center">
                        <Link2 className="h-8 w-8 text-text-muted mb-3" />
                        <p className="text-sm text-text-muted">
                          No additional resources for this campaign.
                        </p>
                      </div>
                    )}
                </>
              )}

              {/* Bottom padding for sticky CTA */}
              <div className="h-24" />
            </div>

            {/* ── Sticky Footer CTA ─────────────────────────────────── */}
            <div className="border-t border-border bg-bg-surface p-4">
              <DisabledTooltip
                disabled={ctaDisabled}
                reason="This campaign has ended and is no longer accepting submissions."
                className="w-full"
              >
                <Button
                  variant={ctaVariant}
                  size="lg"
                  disabled={ctaDisabled}
                  className="w-full"
                >
                  {campaign.requireApplication && !isEnded && (
                    <Lock className="h-4 w-4" />
                  )}
                  {ctaLabel}
                </Button>
              </DisabledTooltip>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
