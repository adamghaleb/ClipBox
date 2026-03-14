"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { Button } from "@/components/ui/button";
import { faqSections } from "./faq-data";
import type { FAQItem, FAQSection } from "./faq-data";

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

export function FAQPageClient() {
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
