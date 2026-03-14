"use client";

import { useState } from "react";
import type { MarketplaceListing, LicenseTier } from "@/types";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LICENSE_TIERS,
  calculateRevenueSplit,
  getTierBadgeVariant,
  getLicenseAgreementText,
} from "@/lib/licensing";
import {
  X,
  Check,
  ShieldCheck,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

// ─── Component ───────────────────────────────────────────────────────────────

export function LicenseModal({
  listing,
  onClose,
  onPurchase,
  isPurchasing,
}: {
  listing: MarketplaceListing;
  onClose: () => void;
  onPurchase: (submissionId: string, tier: LicenseTier) => Promise<void>;
  isPurchasing: boolean;
}) {
  const [selectedTier, setSelectedTier] = useState<LicenseTier | null>(
    listing.availableTiers[0] ?? null,
  );
  const [showAgreement, setShowAgreement] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const tierInfo = selectedTier ? LICENSE_TIERS[selectedTier] : null;
  const split = selectedTier
    ? calculateRevenueSplit(LICENSE_TIERS[selectedTier].price)
    : null;

  const handlePurchase = async () => {
    if (!selectedTier || !agreedToTerms) return;
    await onPurchase(listing.submissionId, selectedTier);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-bg-surface shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-bg-surface/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <h2 className="text-lg font-bold text-text-primary">
              License Clip
            </h2>
            <p className="mt-0.5 text-sm text-text-muted line-clamp-1">
              {listing.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-elevated hover:text-text-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Tier Selection */}
          <div>
            <h3 className="mb-3 text-sm font-semibold text-text-primary">
              Select License Tier
            </h3>
            <div className="space-y-2">
              {listing.availableTiers.map((tier: LicenseTier) => {
                const info = LICENSE_TIERS[tier];
                const isSelected = selectedTier === tier;

                return (
                  <button
                    key={tier}
                    onClick={() => {
                      setSelectedTier(tier);
                      setAgreedToTerms(false);
                    }}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left transition-all duration-200",
                      isSelected
                        ? "border-brand bg-brand/5 ring-1 ring-brand/20"
                        : "border-border bg-bg-card hover:bg-bg-card-hover",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors",
                            isSelected
                              ? "border-brand bg-brand"
                              : "border-border",
                          )}
                        >
                          {isSelected && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-text-primary">
                              {info.label}
                            </span>
                            <Badge variant={getTierBadgeVariant(tier)}>
                              {info.duration}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-text-muted">
                            {info.description}
                          </p>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-text-primary">
                        {formatCurrency(info.price)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Tier Details */}
          {tierInfo && split && selectedTier && (
            <div className="rounded-xl border border-border bg-bg-card p-4 space-y-3">
              <h4 className="text-sm font-semibold text-text-primary">
                License Details
              </h4>

              {/* Usage Rights */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-text-muted mb-2">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Usage Rights
                </div>
                <ul className="space-y-1">
                  {tierInfo.usageRights.map((right) => (
                    <li
                      key={right}
                      className="flex items-start gap-2 text-xs text-text-secondary"
                    >
                      <Check className="mt-0.5 h-3 w-3 shrink-0 text-status-green" />
                      {right}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Duration */}
              <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                <Clock className="h-3.5 w-3.5 text-text-muted" />
                License valid for {tierInfo.duration} from purchase
              </div>

              {/* Revenue Breakdown */}
              <div className="rounded-lg bg-bg-elevated p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">License fee</span>
                  <span className="font-medium text-text-primary">
                    {formatCurrency(tierInfo.price)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-xs">
                  <span className="text-text-muted">Creator payout (70%)</span>
                  <span className="font-medium text-status-green">
                    {formatCurrency(split.creatorPayout)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-text-muted">Platform fee (30%)</span>
                  <span className="font-medium text-text-secondary">
                    {formatCurrency(split.platformFee)}
                  </span>
                </div>
              </div>

              {/* License Agreement */}
              <div>
                <button
                  onClick={() => setShowAgreement(!showAgreement)}
                  className="flex w-full items-center justify-between text-xs font-medium text-text-muted transition-colors hover:text-text-primary"
                >
                  <div className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    View Full License Agreement
                  </div>
                  {showAgreement ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>

                {showAgreement && (
                  <pre className="mt-2 max-h-48 overflow-y-auto rounded-lg bg-bg-base p-3 text-[10px] leading-relaxed text-text-muted whitespace-pre-wrap font-mono">
                    {getLicenseAgreementText(selectedTier)}
                  </pre>
                )}
              </div>
            </div>
          )}

          {/* Terms Agreement */}
          {selectedTier && (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border bg-bg-elevated accent-brand"
              />
              <span className="text-xs text-text-secondary">
                I agree to the license terms and understand this is a{" "}
                <span className="font-medium text-text-primary">
                  {tierInfo?.label}
                </span>{" "}
                license for{" "}
                <span className="font-medium text-text-primary">
                  {tierInfo?.duration}
                </span>{" "}
                at{" "}
                <span className="font-medium text-text-primary">
                  {tierInfo ? formatCurrency(tierInfo.price) : ""}
                </span>
                .
              </span>
            </label>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-border bg-bg-surface/95 px-6 py-4 backdrop-blur-sm">
          <Button variant="ghost" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!selectedTier || !agreedToTerms || isPurchasing}
            onClick={handlePurchase}
          >
            {isPurchasing
              ? "Processing..."
              : `Purchase License${tierInfo ? ` - ${formatCurrency(tierInfo.price)}` : ""}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
