"use client";

import Link from "next/link";
import {
  MessageCircle,
  Mail,
  HelpCircle,
  CreditCard,
  UserCircle,
  ClipboardList,
  Bug,
  ShieldAlert,
  Clock,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const contactOptions = [
  {
    icon: MessageCircle,
    title: "Discord Community",
    description:
      "Fastest response time. Join our Discord for real-time help from the team and fellow creators.",
    buttonLabel: "Join Discord",
    href: "/discord",
    accent: "bg-indigo-500/10 text-indigo-400",
  },
  {
    icon: Mail,
    title: "Email Support",
    description:
      "For account issues, payment questions, and campaign help. We typically respond within 24 hours.",
    buttonLabel: "Send Email",
    href: "mailto:support@clipbox.gg",
    accent: "bg-brand/10 text-brand",
  },
  {
    icon: HelpCircle,
    title: "Creator FAQ",
    description:
      "Find answers to common questions about campaigns, payouts, submissions, and more.",
    buttonLabel: "View FAQ",
    href: "/faq",
    accent: "bg-emerald-500/10 text-emerald-400",
  },
];

const commonTopics = [
  {
    icon: CreditCard,
    title: "Payment Issues",
    description: "Payouts, withdrawals, Stripe setup",
  },
  {
    icon: UserCircle,
    title: "Account Help",
    description: "Login, verification, profile",
  },
  {
    icon: ClipboardList,
    title: "Campaign Questions",
    description: "Submissions, approvals, guidelines",
  },
  {
    icon: Bug,
    title: "Report a Bug",
    description: "Technical issues and glitches",
  },
  {
    icon: ShieldAlert,
    title: "Report Abuse",
    description: "Content violations, viewbotting",
  },
];

const responseTimes = [
  { channel: "Discord", time: "< 1 hour", color: "text-emerald-400" },
  { channel: "Email", time: "< 24 hours", color: "text-brand" },
  { channel: "In-app tickets", time: "< 12 hours", color: "text-amber-400" },
];

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

function HeroSection() {
  return (
    <section className="hero-gradient relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <AnimateOnScroll>
          <p className="micro-label mb-4">Support</p>
        </AnimateOnScroll>

        <AnimateOnScroll delay={100}>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
            How Can We <span className="text-brand">Help?</span>
          </h1>
        </AnimateOnScroll>

        <AnimateOnScroll delay={200}>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            Whether you have a question about campaigns, need help with payouts,
            or just want to say hi — we&apos;re here for you.
          </p>
        </AnimateOnScroll>
      </div>
    </section>
  );
}

function ContactOptionsSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {contactOptions.map((option, i) => (
            <AnimateOnScroll key={option.title} delay={i * 120}>
              <div className="glass-card shimmer-card gradient-border flex h-full flex-col rounded-2xl p-6 sm:p-8">
                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${option.accent}`}
                >
                  <option.icon className="h-6 w-6" strokeWidth={1.5} />
                </div>

                <h3 className="mb-2 text-lg font-semibold text-text-primary">
                  {option.title}
                </h3>

                <p className="mb-6 flex-1 text-sm leading-relaxed text-text-secondary">
                  {option.description}
                </p>

                <Link href={option.href}>
                  <Button variant="outline" className="w-full rounded-full">
                    {option.buttonLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

function CommonTopicsSection() {
  return (
    <section className="border-t border-border bg-bg-surface/30 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <AnimateOnScroll>
          <p className="micro-label mb-3 text-center">Common Topics</p>
          <h2 className="mb-10 text-center text-2xl font-bold text-text-primary sm:text-3xl">
            What do you need help with?
          </h2>
        </AnimateOnScroll>

        <AnimateOnScroll delay={150}>
          <div className="glass-card shimmer-card rounded-2xl p-6 sm:p-8">
            <div className="divide-y divide-border">
              {commonTopics.map((topic) => (
                <div
                  key={topic.title}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10">
                    <topic.icon
                      className="h-5 w-5 text-brand"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-text-primary">
                      {topic.title}
                    </p>
                    <p className="text-sm text-text-muted">
                      {topic.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}

function ResponseTimesSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-6">
        <AnimateOnScroll>
          <p className="micro-label mb-3 text-center">Response Times</p>
          <h2 className="mb-10 text-center text-2xl font-bold text-text-primary sm:text-3xl">
            We respond fast
          </h2>
        </AnimateOnScroll>

        <AnimateOnScroll delay={150}>
          <div className="grid gap-4 sm:grid-cols-3">
            {responseTimes.map((item) => (
              <div
                key={item.channel}
                className="glass-card shimmer-card gradient-border flex flex-col items-center rounded-2xl p-6 text-center"
              >
                <Clock
                  className={`mb-3 h-6 w-6 ${item.color}`}
                  strokeWidth={1.5}
                />
                <p className="text-2xl font-bold text-text-primary">
                  {item.time}
                </p>
                <p className="mt-1 text-sm text-text-muted">{item.channel}</p>
              </div>
            ))}
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}

function UrgentNotice() {
  return (
    <section className="px-6 pb-16 sm:pb-24">
      <AnimateOnScroll>
        <div className="mx-auto max-w-3xl">
          <div className="glass-card flex items-start gap-4 rounded-2xl border-amber-500/20 p-6 sm:p-8">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-400"
              strokeWidth={1.5}
            />
            <div>
              <p className="font-medium text-text-primary">
                Urgent payment issues?
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                Email{" "}
                <a
                  href="mailto:urgent@clipbox.gg"
                  className="text-brand underline underline-offset-2 hover:text-brand/80"
                >
                  urgent@clipbox.gg
                </a>{" "}
                with your username and we&apos;ll prioritize your case.
              </p>
            </div>
          </div>
        </div>
      </AnimateOnScroll>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function SupportPage() {
  return (
    <>
      <HeroSection />
      <ContactOptionsSection />
      <CommonTopicsSection />
      <ResponseTimesSection />
      <UrgentNotice />
    </>
  );
}
