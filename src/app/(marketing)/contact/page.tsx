import type { Metadata } from "next";
import { ContactPageClient } from "./contact-client";

export const metadata: Metadata = {
  title: "Contact | ClipBox",
  description:
    "Get help with your ClipBox account, campaigns, payouts, or technical issues. Reach us via Discord, email, or in-app support.",
  openGraph: {
    title: "Contact Support | ClipBox",
    description:
      "Need help? Reach the ClipBox team via Discord, email, or in-app support tickets.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | ClipBox",
    description:
      "Get help with your ClipBox account, campaigns, payouts, or technical issues.",
  },
};

export default function ContactRoute() {
  return <ContactPageClient />;
}
