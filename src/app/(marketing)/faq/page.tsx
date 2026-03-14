import type { Metadata } from "next";
import { FAQPageClient } from "./faq-client";
import { faqSections } from "./faq-data";

export const metadata: Metadata = {
  title: "FAQ | ClipBox",
  description:
    "Find answers to common questions about ClipBox — how creators earn money, payout schedules, campaign types, view verification, and more.",
  openGraph: {
    title: "Frequently Asked Questions | ClipBox",
    description:
      "Everything you need to know about earning on ClipBox, launching campaigns, and getting the most out of the platform.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ | ClipBox",
    description:
      "Find answers to common questions about ClipBox — earnings, payouts, campaigns, and more.",
  },
};

function buildFaqSchema() {
  const allItems = faqSections.flatMap((section) => section.items);

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: allItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export default function FAQRoute() {
  const faqSchema = buildFaqSchema();

  // FAQ schema is built from hardcoded data (faq-data.ts), not user input.
  // dangerouslySetInnerHTML is safe here as the content is fully controlled.
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <FAQPageClient />
    </>
  );
}
