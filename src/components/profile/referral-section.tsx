"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/supabase/db";
import { getReferralUrl } from "@/lib/referrals";

export function ReferralSection() {
  const currentUser = useDB((s) => s.currentUser);
  const [copied, setCopied] = useState(false);

  if (!currentUser) return null;

  const referralUrl = getReferralUrl(currentUser.referralCode);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(currentUser!.referralCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = currentUser!.referralCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  }

  return (
    <Card className="p-5">
      <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-text-muted">
        Refer a Friend
      </h2>

      {/* Referral Code */}
      <div className="mb-4 rounded-xl border border-border bg-bg-elevated p-4">
        <p className="mb-1 text-xs text-text-muted">Your Referral Code</p>
        <div className="flex items-center gap-3">
          <code className="flex-1 rounded-lg bg-bg-card px-3 py-2 font-mono text-lg font-bold tracking-widest text-brand">
            {currentUser.referralCode || "---"}
          </code>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyCode}
            disabled={!currentUser.referralCode}
          >
            {copied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </div>

      {/* Share Link */}
      <div className="mb-4 rounded-xl border border-border bg-bg-elevated p-4">
        <p className="mb-1 text-xs text-text-muted">Share Link</p>
        <div className="flex items-center gap-3">
          <input
            type="text"
            readOnly
            value={referralUrl}
            className="flex-1 truncate rounded-lg bg-bg-card px-3 py-2 text-sm text-text-secondary"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            disabled={!currentUser.referralCode}
          >
            Copy Link
          </Button>
        </div>
      </div>

      {/* Referral Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-bg-elevated px-4 py-3 text-center">
          <p className="text-lg font-bold text-text-primary">
            {currentUser.referralCount}
          </p>
          <p className="text-xs text-text-muted">Total Referrals</p>
        </div>
        <div className="rounded-xl border border-border bg-bg-elevated px-4 py-3 text-center">
          <p className="text-lg font-bold text-status-green">
            ${currentUser.referralEarnings.toFixed(2)}
          </p>
          <p className="text-xs text-text-muted">Referral Earnings</p>
        </div>
      </div>

      {/* Bonus Info */}
      <div className="mt-4 rounded-xl border border-brand/10 bg-brand/5 p-3 text-xs text-text-secondary">
        <p className="mb-1 font-medium text-text-primary">How it works:</p>
        <ul className="ml-3 list-disc space-y-0.5">
          <li>Share your code with friends</li>
          <li>They get $2 bonus when they sign up</li>
          <li>You get $5 when their first submission is approved</li>
        </ul>
      </div>
    </Card>
  );
}
