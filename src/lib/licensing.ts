import type { LicenseTier, License } from "@/types";

// ─── Pricing Tiers ───────────────────────────────────────────────────────────

export const LICENSE_TIERS: Record<
  LicenseTier,
  {
    label: string;
    price: number;
    description: string;
    usageRights: string[];
    duration: string;
    durationDays: number;
  }
> = {
  standard: {
    label: "Standard",
    price: 50,
    description: "Use this clip in social media ads and organic posts.",
    usageRights: [
      "Social media advertising (paid + organic)",
      "Up to 3 platforms simultaneously",
      "No exclusivity — creator retains all rights",
      "Non-transferable license",
    ],
    duration: "30 days",
    durationDays: 30,
  },
  premium: {
    label: "Premium",
    price: 150,
    description:
      "Extended rights for web, email, and multi-platform ad campaigns.",
    usageRights: [
      "All Standard rights included",
      "Website and landing page embedding",
      "Email marketing campaigns",
      "Unlimited platform usage",
      "Minor edits permitted (cropping, overlays, captions)",
    ],
    duration: "90 days",
    durationDays: 90,
  },
  exclusive: {
    label: "Exclusive",
    price: 500,
    description:
      "Full exclusive rights. Creator cannot license this clip to others.",
    usageRights: [
      "All Premium rights included",
      "Exclusive license — clip removed from marketplace",
      "Full editing and derivative works permitted",
      "Broadcast and streaming rights",
      "Sublicensing to agency partners allowed",
      "Creator cannot re-license during term",
    ],
    duration: "1 year",
    durationDays: 365,
  },
};

// ─── Revenue Split ───────────────────────────────────────────────────────────

const CREATOR_SPLIT = 0.7;
const PLATFORM_SPLIT = 0.3;

export function calculateRevenueSplit(price: number): {
  creatorPayout: number;
  platformFee: number;
} {
  const creatorPayout = Math.round(price * CREATOR_SPLIT * 100) / 100;
  const platformFee = Math.round(price * PLATFORM_SPLIT * 100) / 100;
  return { creatorPayout, platformFee };
}

export function getTierPrice(tier: LicenseTier): number {
  return LICENSE_TIERS[tier].price;
}

export function getTierLabel(tier: LicenseTier): string {
  return LICENSE_TIERS[tier].label;
}

export function getTierDurationDays(tier: LicenseTier): number {
  return LICENSE_TIERS[tier].durationDays;
}

// ─── License Validation ──────────────────────────────────────────────────────

export function isLicenseActive(license: License): boolean {
  if (license.status !== "active") return false;
  if (!license.expiresAt) return true;
  return new Date(license.expiresAt) > new Date();
}

export function isLicenseExpired(license: License): boolean {
  if (license.status === "expired") return true;
  if (!license.expiresAt) return false;
  return new Date(license.expiresAt) <= new Date();
}

export function canPurchaseTier(
  availableTiers: LicenseTier[],
  tier: LicenseTier,
  isExclusive: boolean,
): boolean {
  if (isExclusive) return false;
  return availableTiers.includes(tier);
}

export function calculateExpiryDate(
  tier: LicenseTier,
  fromDate?: Date,
): string {
  const start = fromDate ?? new Date();
  const days = getTierDurationDays(tier);
  const expiry = new Date(start.getTime() + days * 24 * 60 * 60 * 1000);
  return expiry.toISOString();
}

// ─── License Agreement Text ──────────────────────────────────────────────────

export function getLicenseAgreementText(tier: LicenseTier): string {
  const tierInfo = LICENSE_TIERS[tier];

  return `LICENSE AGREEMENT — ${tierInfo.label.toUpperCase()} TIER

Effective Date: Upon purchase
Duration: ${tierInfo.duration} from purchase date
License Fee: $${tierInfo.price.toFixed(2)} USD

1. GRANT OF LICENSE
ClipBox grants the Buyer a non-exclusive${tier === "exclusive" ? " (exclusive)" : ""}, non-transferable${tier === "exclusive" ? " (sublicensable to agency partners)" : ""} license to use the licensed clip under the terms of the ${tierInfo.label} tier.

2. PERMITTED USES
${tierInfo.usageRights.map((right, i) => `   ${String.fromCharCode(97 + i)}) ${right}`).join("\n")}

3. RESTRICTIONS
   a) Buyer may not claim authorship of the original clip.
   b) Buyer may not use the clip in any unlawful, defamatory, or misleading manner.
   c) Buyer may not resell or redistribute the clip as a standalone asset.
${tier !== "exclusive" ? "   d) Buyer may not sublicense the clip to third parties.\n" : ""}
4. REVENUE SPLIT
   Creator receives 70% ($${calculateRevenueSplit(tierInfo.price).creatorPayout.toFixed(2)}) of the license fee.
   Platform retains 30% ($${calculateRevenueSplit(tierInfo.price).platformFee.toFixed(2)}) as a service fee.

5. TERMINATION
   This license expires at the end of the ${tierInfo.duration} term unless renewed.
   ClipBox reserves the right to revoke licenses that violate these terms.

6. DISCLAIMER
   The clip is provided "as is." ClipBox makes no warranties regarding the clip's fitness for a particular purpose or non-infringement of third-party rights.

By purchasing this license, you agree to these terms.`;
}

// ─── Tier Badge Helpers ──────────────────────────────────────────────────────

export function getTierBadgeVariant(
  tier: LicenseTier,
): "green" | "blue" | "purple" {
  switch (tier) {
    case "standard":
      return "green";
    case "premium":
      return "blue";
    case "exclusive":
      return "purple";
    default:
      return "green";
  }
}

export function getLicenseStatusBadge(status: License["status"]): {
  label: string;
  variant: "green" | "amber" | "red" | "gray";
} {
  switch (status) {
    case "pending":
      return { label: "Pending", variant: "amber" };
    case "active":
      return { label: "Active", variant: "green" };
    case "expired":
      return { label: "Expired", variant: "gray" };
    case "revoked":
      return { label: "Revoked", variant: "red" };
    default:
      return { label: "Unknown", variant: "gray" };
  }
}
