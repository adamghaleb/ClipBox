import { formatCurrency } from "@/lib/utils";
import { Trophy } from "lucide-react";

interface CampaignBonusPrizeProps {
  bonusPrize?: { amount: number; description: string };
  variant?: "page" | "drawer";
}

export function CampaignBonusPrize({
  bonusPrize,
  variant = "page",
}: CampaignBonusPrizeProps) {
  if (!bonusPrize) return null;

  const inner = (
    <>
      <div
        className={
          variant === "page"
            ? "mb-3 flex items-center gap-2"
            : "mb-2 flex items-center gap-2"
        }
      >
        <Trophy
          className={
            variant === "page"
              ? "h-6 w-6 text-status-amber"
              : "h-5 w-5 text-status-amber"
          }
        />
        <h3
          className={
            variant === "page"
              ? "text-base font-bold text-status-amber"
              : "text-sm font-bold text-status-amber"
          }
        >
          Bonus Prize: {formatCurrency(bonusPrize.amount)}
        </h3>
      </div>
      <p className="text-sm leading-relaxed text-text-secondary">
        {bonusPrize.description}
      </p>
    </>
  );

  if (variant === "drawer") {
    return (
      <div className="rounded-xl border border-status-amber/30 bg-status-amber-bg p-4">
        {inner}
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-status-amber/30 bg-status-amber-bg p-6">
      {inner}
    </section>
  );
}
