import type { Metadata } from "next";
import { ForBrandsPage } from "./for-brands-client";

export const metadata: Metadata = {
  title: "ClipBox for Brands | ClipBox",
  description:
    "Launch performance-based creator campaigns with zero upfront risk. Pay only for real, verified views across TikTok, YouTube Shorts, and Instagram Reels.",
  openGraph: {
    title: "ClipBox for Brands — Performance Marketing, Engineered",
    description:
      "Pay-per-view creator campaigns that turn short-form clips into millions of impressions. Set your budget, define a brief, and let thousands of creators compete.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ClipBox for Brands | ClipBox",
    description:
      "Launch performance-based creator campaigns with zero upfront risk.",
  },
};

export default function ForBrandsRoute() {
  return <ForBrandsPage />;
}
