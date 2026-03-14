import type { Metadata } from "next";
import { BlogPageClient } from "./blog-client";

export const metadata: Metadata = {
  title: "Blog | ClipBox",
  description:
    "Creator tips, platform updates, campaign spotlights, and industry insights from the ClipBox team.",
  openGraph: {
    title: "The ClipBox Blog",
    description:
      "Creator tips, platform updates, campaign spotlights, and industry insights.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | ClipBox",
    description:
      "Creator tips, platform updates, and campaign insights from ClipBox.",
  },
};

export default function BlogRoute() {
  return <BlogPageClient />;
}
