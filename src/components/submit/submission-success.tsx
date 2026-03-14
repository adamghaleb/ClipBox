"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────

interface SubmissionSuccessProps {
  cpmRate: number;
  onViewSubmissions: () => void;
  onBrowseCampaigns: () => void;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function SubmissionSuccess({
  cpmRate,
  onViewSubmissions,
  onBrowseCampaigns,
}: SubmissionSuccessProps) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        <Card className="overflow-hidden">
          {/* Success banner */}
          <div className="bg-brand/10 px-6 py-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand/20">
              <Clock className="h-8 w-8 text-brand" />
            </div>
            <h1 className="mb-1 text-2xl font-bold text-text-primary">
              Submission Received
            </h1>
            <Badge variant="blue" className="mt-2">
              Pending Review
            </Badge>
          </div>

          <CardContent className="space-y-4 pt-6">
            <div className="rounded-xl border border-border bg-bg-elevated p-4">
              <h3 className="mb-2 text-sm font-semibold text-text-primary">
                What happens next?
              </h3>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Your video is now in the review queue. Most reviews complete
                    within 24-48 hours.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    View tracking begins immediately. Views are recorded from
                    the moment of submission.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Once approved, earnings accumulate automatically based on
                    the campaign's CPM rate ({formatCurrency(cpmRate)} per 1,000
                    views).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    You'll receive a notification when your submission is
                    reviewed.
                  </span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button onClick={onViewSubmissions} className="flex-1">
                View My Submissions
              </Button>
              <Button
                variant="outline"
                onClick={onBrowseCampaigns}
                className="flex-1"
              >
                Browse More Campaigns
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
