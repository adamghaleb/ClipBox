"use client";

import { Card, CardContent } from "@/components/ui/card";

// ─── Types ──────────────────────────────────────────────────────────────────

interface AgreementCheckboxesProps {
  ftcAgreed: boolean;
  rulesAgreed: boolean;
  onFtcChange: (value: boolean) => void;
  onRulesChange: (value: boolean) => void;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function AgreementCheckboxes({
  ftcAgreed,
  rulesAgreed,
  onFtcChange,
  onRulesChange,
}: AgreementCheckboxesProps) {
  return (
    <Card className="mb-6">
      <CardContent className="space-y-3 pt-5">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={ftcAgreed}
            onChange={() => onFtcChange(!ftcAgreed)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
          />
          <span className="text-sm text-text-secondary">
            I confirm this content complies with FTC guidelines and properly
            discloses any material connection.
          </span>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={rulesAgreed}
            onChange={() => onRulesChange(!rulesAgreed)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
          />
          <span className="text-sm text-text-secondary">
            I have read the submission requirements and acknowledge my
            submission may be auto-rejected if it does not adhere to them.
          </span>
        </label>
      </CardContent>
    </Card>
  );
}
