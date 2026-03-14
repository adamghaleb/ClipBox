"use client";

import Link from "next/link";
import {
  Wallet,
  FileText,
  Users,
  BadgeDollarSign,
  Gamepad2,
  Film,
  Mic,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Eye,
  Fingerprint,
  Store,
  Headset,
  ArrowRight,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { platformStats } from "@/lib/mock-data";
import { formatNumber } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  S T A T S   D A T A                                                       */
/* -------------------------------------------------------------------------- */

const stats = [
  {
    label: "Views Generated",
    value: "2.4B+",
    micro: "total platform views",
  },
  {
    label: "Paid to Creators",
    value: `$${Math.round(platformStats.totalEarnings / 1000)}K+`,
    micro: "creator earnings",
  },
  {
    label: "Active Creators",
    value: formatNumber(platformStats.totalCreators) + "+",
    micro: "registered creators",
  },
  {
    label: "Live Campaigns",
    value: platformStats.totalCampaigns.toString(),
    micro: "active campaigns",
  },
];

/* -------------------------------------------------------------------------- */
/*  H O W   I T   W O R K S                                                  */
/* -------------------------------------------------------------------------- */

const steps = [
  {
    num: "01",
    title: "Set Your Budget",
    description:
      "Deposit funds, set your CPM rate, and define the campaign type. You control exactly how much you spend per thousand views.",
    icon: Wallet,
  },
  {
    num: "02",
    title: "Define Your Brief",
    description:
      "Upload a thumbnail, write creative guidelines, and add idea starters. Give creators clear direction while leaving room for authenticity.",
    icon: FileText,
  },
  {
    num: "03",
    title: "Creators Compete",
    description:
      "Thousands of creators discover your campaign, craft clips, and submit them. Views are tracked automatically across TikTok, YouTube, and Instagram.",
    icon: Users,
  },
  {
    num: "04",
    title: "Pay for Performance",
    description:
      "Only pay for verified views that meet your threshold. The platform handles all creator payouts weekly -- zero invoicing overhead.",
    icon: BadgeDollarSign,
  },
];

/* -------------------------------------------------------------------------- */
/*  C A M P A I G N   T Y P E S                                              */
/* -------------------------------------------------------------------------- */

const campaignTypes = [
  {
    title: "Gameplay",
    description:
      "Creators play your game and capture raw, authentic moments -- clutch plays, funny fails, viral highlights.",
    icon: Gamepad2,
    gradient: "from-emerald-500/20 to-emerald-500/5",
    iconColor: "text-emerald-400",
  },
  {
    title: "Existing Content",
    description:
      "Creators clip and remix your existing long-form content into scroll-stopping short-form videos.",
    icon: Film,
    gradient: "from-blue-500/20 to-blue-500/5",
    iconColor: "text-blue-400",
  },
  {
    title: "Scripted Voiceover",
    description:
      "Creators add engaging voiceover narration to gameplay or product footage with captions for maximum reach.",
    icon: Mic,
    gradient: "from-purple-500/20 to-purple-500/5",
    iconColor: "text-purple-400",
  },
  {
    title: "Light Integration",
    description:
      "Subtle brand mentions or product placement woven naturally into the creator's existing content style.",
    icon: Sparkles,
    gradient: "from-amber-500/20 to-amber-500/5",
    iconColor: "text-amber-400",
  },
];

/* -------------------------------------------------------------------------- */
/*  W H Y   C L I P B O X                                                    */
/* -------------------------------------------------------------------------- */

const benefits = [
  {
    title: "Zero Upfront Risk",
    description:
      "No flat-fee influencer deals. You only pay when creators deliver real, measurable views.",
    icon: ShieldCheck,
  },
  {
    title: "Real-Time Analytics",
    description:
      "Watch views, spend, and creator activity update live in your campaign dashboard.",
    icon: BarChart3,
  },
  {
    title: "Verified Views Only",
    description:
      "We track views directly from platform APIs. No inflated numbers, no guesswork.",
    icon: Eye,
  },
  {
    title: "Anti-Fraud Protection",
    description:
      "Automated bot detection, duplicate filtering, and manual review catch bad actors before they cost you.",
    icon: Fingerprint,
  },
  {
    title: "Creator Marketplace",
    description:
      "Access 12,400+ vetted gaming creators across TikTok, YouTube Shorts, and Instagram Reels.",
    icon: Store,
  },
  {
    title: "Dedicated Support",
    description:
      "Every brand gets a campaign strategist to help optimize briefs, budgets, and creator targeting.",
    icon: Headset,
  },
];

/* -------------------------------------------------------------------------- */
/*  H E R O                                                                   */
/* -------------------------------------------------------------------------- */

function HeroSection() {
  return (
    <section className="hero-gradient relative overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
      {/* Background grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(241,245,249,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(241,245,249,0.3) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <AnimateOnScroll delay={0}>
          <span className="micro-label mb-6 inline-block">For Brands</span>
        </AnimateOnScroll>

        <AnimateOnScroll delay={100}>
          <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight text-text-primary sm:text-5xl lg:text-7xl">
            <span className="block text-gradient">Performance Marketing,</span>
            <span className="mt-2 block text-brand">Engineered.</span>
          </h1>
        </AnimateOnScroll>

        <AnimateOnScroll delay={250}>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            Launch pay-per-view creator campaigns that turn short-form clips
            into millions of impressions. Set your budget, define a brief, and
            let thousands of creators compete to make your content go viral.
          </p>
        </AnimateOnScroll>

        <AnimateOnScroll delay={400}>
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/register">
              <Button size="lg" className="group rounded-full px-8">
                Launch a Campaign
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <a href="mailto:partners@clipbox.gg">
              <Button variant="outline" size="lg" className="rounded-full px-8">
                Talk to Sales
              </Button>
            </a>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  S T A T S   R O W                                                         */
/* -------------------------------------------------------------------------- */

function StatsSection() {
  return (
    <section className="relative py-16 sm:py-20">
      <div className="section-line mx-auto mb-16 max-w-3xl" />
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {stats.map((stat, i) => (
            <AnimateOnScroll key={stat.label} delay={i * 120}>
              <div className="glass-card shimmer-card rounded-2xl p-6 text-center sm:p-8">
                <span className="micro-label">{stat.micro}</span>
                <p className="mt-3 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-text-secondary">{stat.label}</p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  H O W   I T   W O R K S                                                  */
/* -------------------------------------------------------------------------- */

function HowItWorksSection() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <AnimateOnScroll>
          <div className="mb-16 text-center">
            <span className="micro-label mb-4 inline-block">How It Works</span>
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              From brief to{" "}
              <span className="text-brand">billions of views</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-text-secondary">
              Four steps to launch a performance-driven creator campaign. No
              middlemen, no flat fees, no wasted budget.
            </p>
          </div>
        </AnimateOnScroll>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <AnimateOnScroll key={step.num} delay={i * 150} direction="up">
              <div className="glass-card gradient-border shimmer-card group flex h-full flex-col rounded-2xl p-6 sm:p-8">
                {/* Step number */}
                <div className="mb-5 flex items-center gap-3">
                  <span className="font-mono text-2xl font-bold text-brand/40">
                    {step.num}
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                {/* Icon */}
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 transition-colors group-hover:bg-brand/20">
                  <step.icon className="h-6 w-6 text-brand" strokeWidth={1.5} />
                </div>

                {/* Content */}
                <h3 className="mb-2 text-lg font-semibold text-text-primary">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {step.description}
                </p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  C A M P A I G N   T Y P E S                                              */
/* -------------------------------------------------------------------------- */

function CampaignTypesSection() {
  return (
    <section className="relative border-t border-border bg-bg-surface/30 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <AnimateOnScroll>
          <div className="mb-16 text-center">
            <span className="micro-label mb-4 inline-block">
              Campaign Types
            </span>
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              Every format, one platform
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-text-secondary">
              Choose the campaign style that fits your goals. Mix and match
              across multiple campaigns simultaneously.
            </p>
          </div>
        </AnimateOnScroll>

        <div className="grid gap-6 sm:grid-cols-2">
          {campaignTypes.map((type, i) => (
            <AnimateOnScroll
              key={type.title}
              delay={i * 120}
              direction={i % 2 === 0 ? "left" : "right"}
            >
              <div className="glass-card gradient-border shimmer-card group flex items-start gap-5 rounded-2xl p-6 sm:p-8">
                {/* Icon */}
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b ${type.gradient}`}
                >
                  <type.icon
                    className={`h-7 w-7 ${type.iconColor}`}
                    strokeWidth={1.5}
                  />
                </div>

                {/* Content */}
                <div>
                  <h3 className="mb-1 text-lg font-semibold text-text-primary">
                    {type.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    {type.description}
                  </p>
                </div>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  W H Y   C L I P B O X                                                    */
/* -------------------------------------------------------------------------- */

function WhyClipBoxSection() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-6">
        <AnimateOnScroll>
          <div className="mb-16 text-center">
            <span className="micro-label mb-4 inline-block">Why ClipBox</span>
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl">
              Built for brands that{" "}
              <span className="text-brand">demand results</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-text-secondary">
              Everything you need to run high-performance creator campaigns at
              scale, with full transparency.
            </p>
          </div>
        </AnimateOnScroll>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, i) => (
            <AnimateOnScroll key={benefit.title} delay={i * 100}>
              <div className="glass-card gradient-border shimmer-card group h-full rounded-2xl p-6 sm:p-8">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 transition-colors group-hover:bg-brand/20">
                  <benefit.icon
                    className="h-5 w-5 text-brand"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="mb-2 font-semibold text-text-primary">
                  {benefit.title}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {benefit.description}
                </p>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  B O T T O M   C T A                                                      */
/* -------------------------------------------------------------------------- */

function BottomCTA() {
  return (
    <section className="relative px-6 pb-20 sm:pb-28">
      <AnimateOnScroll>
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-border bg-bg-card p-12 text-center sm:p-16">
          {/* Glow effect */}
          <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-brand/10 via-transparent to-purple-500/5" />

          <div className="relative">
            <span className="micro-label mb-4 inline-block">Get Started</span>
            <h2 className="text-3xl font-bold text-text-primary sm:text-4xl lg:text-5xl">
              Ready to go <span className="text-brand">viral?</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-text-secondary">
              Join the brands using ClipBox to reach millions through authentic
              creator content. Launch your first campaign in minutes.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="group rounded-full px-8">
                  <Zap className="h-4 w-4" />
                  Launch a Campaign
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <a href="mailto:partners@clipbox.gg">
                <Button variant="ghost" size="lg" className="rounded-full px-8">
                  Talk to Sales
                </Button>
              </a>
            </div>
          </div>
        </div>
      </AnimateOnScroll>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  P A G E                                                                   */
/* -------------------------------------------------------------------------- */

export default function ForBrandsPage() {
  return (
    <>
      <HeroSection />
      <StatsSection />
      <HowItWorksSection />
      <CampaignTypesSection />
      <WhyClipBoxSection />
      <BottomCTA />
    </>
  );
}
