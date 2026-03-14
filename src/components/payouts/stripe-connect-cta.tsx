import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function CheckMark() {
  return (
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
  );
}

export function StripeConnectCta() {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-[#635BFF]/10 via-transparent to-transparent pointer-events-none" />
      <div className="relative flex flex-col sm:flex-row items-center gap-6 p-6 sm:p-8">
        {/* Stripe Logo Area */}
        <div className="shrink-0 flex items-center justify-center w-16 h-16 rounded-2xl bg-[#635BFF]/15 border border-[#635BFF]/20">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            className="text-[#635BFF]"
          >
            <path
              d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.918 3.757 7.043c0 4.125 2.516 5.915 6.6 7.458 2.593.98 3.495 1.696 3.495 2.773 0 .937-.769 1.493-2.215 1.493-1.905 0-4.88-.947-6.836-2.203L4 22.15C5.832 23.346 8.94 24 11.582 24c2.645 0 4.824-.647 6.357-1.872 1.668-1.337 2.503-3.28 2.503-5.622 0-4.236-2.581-5.986-6.466-7.356z"
              fill="currentColor"
            />
          </svg>
        </div>

        {/* Content */}
        <div className="flex-1 text-center sm:text-left">
          <h3 className="text-lg font-semibold text-text-primary">
            Set Up Your Payout Method
          </h3>
          <p className="text-sm text-text-muted mt-1 max-w-md">
            Connect your Stripe account to receive payouts. Once connected, you
            can withdraw your available balance directly to your bank account.
          </p>
          <div className="flex flex-wrap gap-3 mt-1.5 justify-center sm:justify-start">
            <span className="text-xs text-text-muted flex items-center gap-1">
              <CheckMark />
              Instant setup
            </span>
            <span className="text-xs text-text-muted flex items-center gap-1">
              <CheckMark />
              Bank transfers in 2-3 days
            </span>
            <span className="text-xs text-text-muted flex items-center gap-1">
              <CheckMark />
              No fees from ClipBox
            </span>
          </div>
        </div>

        {/* CTA */}
        <Button
          variant="primary"
          size="lg"
          className="shrink-0 bg-[#635BFF] hover:bg-[#5249E0] shadow-lg shadow-[#635BFF]/20"
        >
          Connect Stripe
        </Button>
      </div>
    </Card>
  );
}
