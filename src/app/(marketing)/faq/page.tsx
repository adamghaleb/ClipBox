"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { Button } from "@/components/ui/button";

type FAQItem = {
  question: string;
  answer: string;
};

type FAQSection = {
  label: string;
  title: string;
  items: FAQItem[];
};

const faqSections: FAQSection[] = [
  {
    label: "For Creators",
    title: "Creator Questions",
    items: [
      {
        question: "How do I earn money on ClipBox?",
        answer:
          "Browse campaigns, create clips following the campaign guidelines, and submit your video link. You earn based on views at the campaign\u2019s CPM rate. For example, at $1.50 CPM, 100K views = $150.",
      },
      {
        question: "When do I get paid?",
        answer:
          "Payouts process weekly every Friday. Minimum withdrawal is $10. Funds go directly to your linked Stripe account.",
      },
      {
        question: "Which platforms count?",
        answer:
          "TikTok, YouTube Shorts, and Instagram Reels. Each platform has its own view tracking integration.",
      },
      {
        question: "What\u2019s an approval rate?",
        answer:
          "The percentage of your submissions that get approved by campaign moderators. Higher approval rates unlock better campaigns.",
      },
      {
        question: "Can I submit to multiple campaigns?",
        answer:
          "Yes! You can have active submissions across as many campaigns as you want.",
      },
    ],
  },
  {
    label: "For Campaign Owners",
    title: "Campaign Owner Questions",
    items: [
      {
        question: "How does pricing work?",
        answer:
          "You set a CPM (cost per mille/1000 views) rate. ClipBox adds a 20% platform fee. You deposit funds upfront and only pay for verified views.",
      },
      {
        question: "What campaign types are available?",
        answer:
          "Gameplay, Existing Content, Scripted Voiceover, and Light Integration. Each has different requirements and CPM ranges.",
      },
      {
        question: "How are views verified?",
        answer:
          "ClipBox polls platform APIs at regular intervals. We use anti-fraud detection to filter bot views and artificial inflation.",
      },
      {
        question: "Can I approve creators before they post?",
        answer:
          'Yes, toggle "Require Application" on your campaign. Creators must apply and be approved before submitting.',
      },
    ],
  },
  {
    label: "General",
    title: "General Questions",
    items: [
      {
        question: "Is ClipBox free to join?",
        answer:
          "Yes, creating a creator account is completely free. Campaign owners only pay for deposited campaign budgets.",
      },
      {
        question: "How do I contact support?",
        answer:
          "Through the in-app support system, Discord, or email support@clipbox.gg.",
      },
    ],
  },
];

function FAQAccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border transition-colors duration-200",
        isOpen ? "bg-bg-elevated/50" : "bg-transparent hover:bg-bg-surface/40",
      )}
    >
      <button
        onClick={onToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-medium text-text-primary sm:text-base">
          {item.question}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-text-muted transition-transform duration-300",
            isOpen && "rotate-180 text-brand",
          )}
        />
      </button>

      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-4 text-sm leading-relaxed text-text-secondary">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

function FAQSectionBlock({
  section,
  sectionIndex,
}: {
  section: FAQSection;
  sectionIndex: number;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <AnimateOnScroll delay={sectionIndex * 150}>
      <div className="glass-card shimmer-card rounded-2xl p-6 sm:p-8">
        <span className="micro-label mb-4 block">{section.label}</span>
        <h2 className="mb-6 text-xl font-bold text-text-primary sm:text-2xl">
          {section.title}
        </h2>
        <div className="flex flex-col gap-2">
          {section.items.map((item, i) => (
            <FAQAccordionItem
              key={i}
              item={item}
              isOpen={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? null : i)}
            />
          ))}
        </div>
      </div>
    </AnimateOnScroll>
  );
}

export default function FAQPage() {
  return (
    <>
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <span className="micro-label mb-4 block">Support</span>
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
            Everything you need to know about earning, launching campaigns, and
            getting the most out of ClipBox.
          </p>
        </div>
      </section>

      <div className="section-line mx-auto max-w-5xl" />

      {/* FAQ Sections */}
      <section className="py-12 sm:py-20">
        <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6">
          {faqSections.map((section, i) => (
            <FAQSectionBlock
              key={section.label}
              section={section}
              sectionIndex={i}
            />
          ))}
        </div>
      </section>

      <div className="section-line mx-auto max-w-5xl" />

      {/* CTA Banner */}
      <section className="py-12 sm:py-20">
        <AnimateOnScroll>
          <div className="mx-auto max-w-2xl px-6 text-center">
            <h2 className="mb-3 text-2xl font-bold text-text-primary sm:text-3xl">
              Still have questions?
            </h2>
            <p className="mb-8 text-text-secondary">
              Join our Discord community where the team and other creators are
              always happy to help.
            </p>
            <Link href="/discord">
              <Button size="lg" className="rounded-full px-8">
                Join our Discord
              </Button>
            </Link>
          </div>
        </AnimateOnScroll>
      </section>
    </>
  );
}
