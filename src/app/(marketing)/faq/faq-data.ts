export type FAQItem = {
  question: string;
  answer: string;
};

export type FAQSection = {
  label: string;
  title: string;
  items: FAQItem[];
};

export const faqSections: FAQSection[] = [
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
