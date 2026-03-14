import type { Metadata } from "next";
import { LandingPage } from "./landing-client";

export const metadata: Metadata = {
  title: "ClipBox — Get Paid to Clip",
  description:
    "Performance-based creator marketing platform for gaming. Browse campaigns, create clips, and earn money based on views.",
  openGraph: {
    title: "ClipBox — Get Paid to Clip",
    description:
      "Join 12,400+ creators earning real money from short-form gaming clips on TikTok, YouTube Shorts, and Instagram Reels.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ClipBox — Get Paid to Clip",
    description:
      "Join 12,400+ creators earning real money from short-form gaming clips.",
  },
};

export default function HomePage() {
  return <LandingPage />;
}
