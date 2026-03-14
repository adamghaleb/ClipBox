"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export interface WithdrawModalProps {
  availableBalance: number;
  onWithdraw: (amount: number) => void;
  onClose: () => void;
}

export function WithdrawModal({
  availableBalance,
  onWithdraw,
  onClose,
}: WithdrawModalProps) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  function handleWithdraw() {
    setError("");
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed < 10) {
      setError("Minimum withdrawal is $10.00");
      return;
    }
    if (parsed > availableBalance) {
      setError(`Maximum withdrawal is ${formatCurrency(availableBalance)}`);
      return;
    }
    onWithdraw(parsed);
  }

  function handleClose() {
    setAmount("");
    setError("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4 p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-1">
          Withdraw Funds
        </h2>
        <p className="text-sm text-text-muted mb-4">
          Available: {formatCurrency(availableBalance)}
        </p>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="withdraw-amount"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Amount (USD)
            </label>
            <input
              id="withdraw-amount"
              type="number"
              min="10"
              max={availableBalance}
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              placeholder="Enter amount (min $10)"
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
            />
            {error && <p className="mt-1.5 text-xs text-status-red">{error}</p>}
          </div>

          <div className="flex items-center gap-2 text-xs text-text-muted">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-status-green"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Processed via Stripe Connect - 2-3 business days
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={handleWithdraw}
            >
              Confirm Withdrawal
            </Button>
            <Button variant="outline" size="lg" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
