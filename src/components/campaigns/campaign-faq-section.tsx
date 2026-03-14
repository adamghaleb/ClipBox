"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { HelpCircle, ChevronDown } from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingVariant,
} from "./campaign-section-heading";

// ─── FAQ Accordion Item ────────────────────────────────────────────────────────

interface FaqAccordionItemProps {
  question: string;
  answer: string;
  variant?: "page" | "drawer";
}

function FaqAccordionItem({
  question,
  answer,
  variant = "page",
}: FaqAccordionItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-text-primary transition-colors hover:text-white",
          variant === "page" ? "py-3.5" : "py-3",
        )}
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
            <p
              className={cn(
                "text-sm leading-relaxed text-text-secondary",
                variant === "page" ? "pb-4" : "pb-3",
              )}
            >
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── FAQ Section ──────────────────────────────────────────────────────────────

interface CampaignFaqSectionProps {
  faq: { question: string; answer: string }[];
  variant?: SectionHeadingVariant;
}

export function CampaignFaqSection({
  faq,
  variant = "page",
}: CampaignFaqSectionProps) {
  if (faq.length === 0) return null;

  if (variant === "drawer") {
    return (
      <div>
        <SectionHeading icon={HelpCircle} variant="drawer">
          FAQ
        </SectionHeading>
        <div className="rounded-xl border border-border bg-bg-elevated p-1">
          <div className="px-3">
            {faq.map((item, i) => (
              <FaqAccordionItem
                key={i}
                question={item.question}
                answer={item.answer}
                variant="drawer"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-border bg-bg-card p-6">
      <SectionHeading icon={HelpCircle} variant="page">
        FAQ
      </SectionHeading>
      <div className="rounded-xl border border-border bg-bg-elevated px-4">
        {faq.map((item, i) => (
          <FaqAccordionItem
            key={i}
            question={item.question}
            answer={item.answer}
            variant="page"
          />
        ))}
      </div>
    </section>
  );
}
