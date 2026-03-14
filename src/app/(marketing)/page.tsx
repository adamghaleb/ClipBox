"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, Upload, DollarSign, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RippleText } from "@/components/ui/ripple-text";
import { mockCampaigns, platformStats } from "@/lib/mock-data";
import {
  LandingCampaignCard,
  SummaryCard,
} from "@/components/landing/campaign-card";

function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const startTime = performance.now();

          function tick(now: number) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          }

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

function HeroSection() {
  const { count: earningsCount, ref: earningsRef } = useCountUp(842, 2200);

  return (
    <section className="hero-gradient relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="mx-auto max-w-5xl px-6 text-center">
        {/* Live stat pill */}
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-bg-surface/60 px-4 py-2 text-sm text-text-secondary">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-green opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-status-green" />
          </span>
          2.4B+ views generated so far!
        </div>

        {/* Headline */}
        <div ref={earningsRef}>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            Creators have earned{" "}
            <span className="text-brand animate-count">
              ${earningsCount.toLocaleString()},000+
            </span>{" "}
            on ClipBox.
          </h1>
        </div>

        {/* Subheadline with ripple text effect */}
        <div className="mx-auto mt-6 max-w-2xl">
          <RippleText
            text="Join 12,400+ creators and explore campaigns from top games and creators to turn short-form videos into real payouts."
            className="text-lg leading-relaxed sm:text-xl"
            radius={100}
            intensity={0.6}
            resolveSpeed={50}
          />
        </div>

        {/* CTAs */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button size="lg" className="rounded-full px-8">
              Start Earning
            </Button>
          </Link>
          <Link href="/for-brands">
            <Button variant="outline" size="lg" className="rounded-full px-8">
              Launch a Campaign
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function CampaignsSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Section Header */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-text-primary sm:text-3xl">
            Most Popular Campaigns{" "}
            <span className="text-text-muted">&rsaquo;</span>
          </h2>
        </div>

        {/* Horizontal scroll row */}
        <div className="flex gap-5 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-thin">
          {mockCampaigns.map((campaign, i) => (
            <LandingCampaignCard
              key={campaign.id}
              campaign={campaign}
              index={i}
            />
          ))}
          <SummaryCard
            totalEarnings={`$${Math.round(platformStats.totalEarnings / 1000)}K+`}
            totalCampaigns={platformStats.totalCampaigns}
          />
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    {
      icon: Search,
      title: "Browse",
      description:
        "Explore active campaigns from top games, creators, and brands. Find ones that match your content style and audience.",
    },
    {
      icon: Upload,
      title: "Post",
      description:
        "Create short-form clips using the campaign guidelines. Submit your video link and our system tracks your views automatically.",
    },
    {
      icon: DollarSign,
      title: "Earn",
      description:
        "Get paid based on your views. Earnings accumulate in real-time and pay out directly to your account every week.",
    },
  ];

  return (
    <section className="border-t border-border bg-bg-surface/30 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="mb-14 text-center text-2xl font-bold text-text-primary sm:text-3xl">
          How It Works
        </h2>

        <div className="grid gap-10 sm:grid-cols-3">
          {steps.map((step) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10">
                <step.icon className="h-7 w-7 text-brand" strokeWidth={1.5} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-text-primary">
                {step.title}
              </h3>
              <RippleText
                text={step.description}
                as="p"
                className="text-sm leading-relaxed"
                radius={80}
                intensity={0.5}
                resolveSpeed={40}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ForBrandsSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <div className="rounded-3xl border border-border bg-bg-card p-10 sm:p-14">
          <h2 className="mb-4 text-2xl font-bold text-text-primary sm:text-3xl">
            Built for Brands &amp; Game Studios
          </h2>
          <RippleText
            text="Launch performance-based creator campaigns with zero upfront risk. Pay only for real, verified views. Set your budget, define your creative brief, and let thousands of creators compete to make your content go viral."
            className="mb-8 leading-relaxed"
            radius={90}
            intensity={0.5}
            resolveSpeed={60}
          />
          <Link href="/for-brands">
            <Button size="lg" className="rounded-full px-8">
              Partner with ClipBox
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function DiscordBanner() {
  return (
    <section className="px-6 pb-16 sm:pb-24">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-brand px-8 py-12 text-center sm:px-16 sm:py-16">
        <h2 className="mb-3 text-2xl font-bold text-white sm:text-3xl">
          Join 12,400+ clippers on Discord.
        </h2>
        <p className="mb-8 text-white/85">
          Get campaign alerts, connect with other creators, and share tips to
          maximize your earnings.
        </p>
        <Link href="/discord">
          <Button
            variant="secondary"
            size="lg"
            className="rounded-full bg-white px-8 text-brand hover:bg-white/90"
          >
            Join the Discord
          </Button>
        </Link>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <CampaignsSection />
      <HowItWorksSection />
      <ForBrandsSection />
      <DiscordBanner />
    </>
  );
}
