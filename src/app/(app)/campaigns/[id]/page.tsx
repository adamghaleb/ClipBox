"use client";

import { useState, useEffect } from "react";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";
import { mockCampaigns, mockTopClips } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import {
  formatCurrency,
  formatNumber,
  formatCountdown,
  formatTimeAgo,
  getCampaignTypeBadge,
  getCampaignGoalLabel,
  getStatusBadge,
} from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PlatformIcon, PlatformIconRow } from "@/components/ui/platform-icon";
import { ContextualTooltip } from "@/components/onboarding/contextual-tooltip";
import { useOnboardingTips } from "@/hooks/use-onboarding-tips";
import type { TopClip } from "@/types";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Clock,
  Globe,
  DollarSign,
  Lightbulb,
  Trophy,
  AlertCircle,
  Hash,
  Link2,
  HelpCircle,
  ChevronDown,
  ExternalLink,
  Play,
  Eye,
  Lock,
  Users,
  FileText,
  FolderOpen,
  Video,
} from "lucide-react";

// ─── FAQ Accordion Item ────────────────────────────────────────────────────────

function FaqAccordionItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 py-3.5 text-left text-sm font-medium text-text-primary transition-colors hover:text-white"
      >
        <span>{question}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-text-muted transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <p className="pb-4 text-sm leading-relaxed text-text-secondary">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Content Link Icon ─────────────────────────────────────────────────────────

function ContentLinkIcon({ linkType }: { linkType: string }) {
  const lower = linkType.toLowerCase();
  if (lower.includes("youtube") || lower.includes("video"))
    return <Video className="h-4 w-4 text-status-red" />;
  if (lower.includes("drive") || lower.includes("folder"))
    return <FolderOpen className="h-4 w-4 text-status-amber" />;
  if (lower.includes("doc") || lower.includes("text"))
    return <FileText className="h-4 w-4 text-status-blue" />;
  return <Link2 className="h-4 w-4 text-text-muted" />;
}

// ─── Section Heading ───────────────────────────────────────────────────────────

function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon className="h-5 w-5 text-text-muted" />
      <h3 className="text-base font-semibold text-text-primary">{children}</h3>
    </div>
  );
}

// ─── Top Clip Card ─────────────────────────────────────────────────────────────

function TopClipCard({ clip }: { clip: TopClip }) {
  return (
    <a
      href={clip.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group/clip flex items-center gap-4 rounded-xl border border-border bg-bg-card p-4 transition-colors hover:bg-bg-card-hover"
    >
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-bg-elevated">
        <Play className="h-6 w-6 text-text-muted" />
        <div className="absolute -right-1.5 -top-1.5">
          <PlatformIcon platform={clip.platform} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary">
          @{clip.creatorUsername}
        </p>
        <div className="mt-1 flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-xs text-text-secondary">
            <Eye className="h-3.5 w-3.5" />
            {formatNumber(clip.viewCount)} views
          </span>
          <span className="text-sm font-semibold text-status-green">
            {formatCurrency(clip.estimatedEarnings)}
          </span>
        </div>
      </div>

      <ExternalLink className="h-4 w-4 shrink-0 text-text-muted opacity-0 transition-opacity group-hover/clip:opacity-100" />
    </a>
  );
}

// ─── Page Component ────────────────────────────────────────────────────────────

export default function CampaignDetailPage() {
  const params = useParams();
  const pathname = usePathname();
  const campaignId = params.id as string;

  const { getActiveTip, dismissTip, dismissAllTips, recordVisit } =
    useOnboardingTips();

  // Record page visit for progressive tip schedule
  useEffect(() => {
    recordVisit(pathname);
  }, [pathname, recordVisit]);

  const activeTip = getActiveTip(pathname);

  const campaign = mockCampaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <h1 className="text-xl font-bold text-text-primary">
          Campaign not found
        </h1>
        <p className="mt-2 text-sm text-text-secondary">
          The campaign you are looking for does not exist.
        </p>
        <Link href="/campaigns">
          <Button variant="secondary" size="md" className="mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      </div>
    );
  }

  const typeBadge = getCampaignTypeBadge(campaign.type);
  const statusBadge = getStatusBadge(campaign.status);
  const goalLabel = getCampaignGoalLabel(campaign.goal);
  const endDate = new Date(campaign.endDate);
  const startDate = new Date(campaign.startDate);
  const now = new Date();
  const isEnded = campaign.status === "ENDED" || endDate < now;
  const budgetPercent =
    campaign.creatorBudget > 0
      ? Math.round((campaign.totalPaidOut / campaign.creatorBudget) * 100)
      : 0;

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
    <div className="mx-auto w-full max-w-4xl px-4 py-6 lg:px-8">
      {/* Back link */}
      <Link
        href="/campaigns"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Campaigns
      </Link>

      {/* ── Hero Header ──────────────────────────────────────────── */}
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
          {campaign.language && (
            <span className="flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-text-muted" />
              {campaign.language.toUpperCase()}
            </span>
          )}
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

      {/* ── Two-column layout ─────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Details */}
          <section className="rounded-2xl border border-border bg-bg-card p-6">
            <SectionHeading icon={FileText}>Details</SectionHeading>
            <p className="text-sm leading-relaxed text-text-secondary">
              {campaign.description}
            </p>
          </section>

          {/* Idea Starters */}
          {campaign.ideaStarters.length > 0 && (
            <section className="rounded-2xl border border-border bg-bg-card p-6">
              <SectionHeading icon={Lightbulb}>Idea Starters</SectionHeading>
              <ul className="flex flex-col gap-2.5">
                {campaign.ideaStarters.map((idea, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-text-secondary"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    {idea}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Top Performing Clips */}
          {mockTopClips.length > 0 && (
            <section className="rounded-2xl border border-border bg-bg-card p-6">
              <SectionHeading icon={Trophy}>
                Top Performing Clips
              </SectionHeading>
              <div className="flex flex-col gap-3">
                {mockTopClips.map((clip) => (
                  <TopClipCard key={clip.id} clip={clip} />
                ))}
              </div>
            </section>
          )}

          {/* Bonus Prize */}
          {campaign.bonusPrizeAmount && campaign.bonusPrizeDesc && (
            <section className="rounded-2xl border border-status-amber/30 bg-status-amber-bg p-6">
              <div className="mb-3 flex items-center gap-2">
                <Trophy className="h-6 w-6 text-status-amber" />
                <h3 className="text-base font-bold text-status-amber">
                  Bonus Prize: {formatCurrency(campaign.bonusPrizeAmount)}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-text-secondary">
                {campaign.bonusPrizeDesc}
              </p>
            </section>
          )}

          {/* How It Works */}
          <section className="rounded-2xl border border-border bg-bg-card p-6">
            <SectionHeading icon={Play}>How It Works</SectionHeading>
            <div className="flex flex-col gap-4">
              {[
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
                  desc: `Earn ${formatCurrency(campaign.cpmRate)} per 1,000 views. Views are tracked in real-time and earnings are calculated daily.`,
                },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-bold text-brand">
                    {item.step}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-text-primary">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-text-secondary">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          {campaign.faqItems.length > 0 && (
            <section className="rounded-2xl border border-border bg-bg-card p-6">
              <SectionHeading icon={HelpCircle}>FAQ</SectionHeading>
              <div className="rounded-xl border border-border bg-bg-elevated px-4">
                {campaign.faqItems
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((faq) => (
                    <FaqAccordionItem
                      key={faq.id}
                      question={faq.question}
                      answer={faq.answer}
                    />
                  ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* CTA card */}
          <div className="sticky top-6 space-y-6">
            <div className="rounded-2xl border border-border bg-bg-card p-6">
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

              <div className="mt-4 space-y-2 text-xs text-text-muted">
                <p>Max {campaign.maxSubmissionsPerDay} submissions/day</p>
                {campaign.maxPayoutPerClip && (
                  <p>
                    Max {formatCurrency(campaign.maxPayoutPerClip)} per clip
                  </p>
                )}
                <p>
                  Min {formatNumber(campaign.minViewThreshold)} views to earn
                </p>
              </div>
            </div>

            {/* Reminders */}
            {campaign.requirements.length > 0 && (
              <div className="relative rounded-2xl border border-border bg-bg-card p-6">
                {/* Contextual tooltip for requirements */}
                {activeTip?.id === "campaign-detail-requirements" && (
                  <ContextualTooltip
                    tip={activeTip}
                    onDismiss={dismissTip}
                    onDismissAll={dismissAllTips}
                    position="top"
                    className="right-0"
                  />
                )}
                <SectionHeading icon={AlertCircle}>Reminders</SectionHeading>
                <ul className="flex flex-col gap-2.5">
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
            <div className="rounded-2xl border border-border bg-bg-card p-6">
              <SectionHeading icon={Hash}>What to Include</SectionHeading>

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

            {/* Content to Use */}
            {campaign.contentLinks.length > 0 && (
              <div className="rounded-2xl border border-border bg-bg-card p-6">
                <SectionHeading icon={Link2}>Content to Use</SectionHeading>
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
          </div>
        </div>
      </div>
    </div>
  );
}
