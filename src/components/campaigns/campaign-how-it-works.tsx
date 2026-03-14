import { getHowItWorksSteps } from "@/lib/campaign-utils";
import { Play } from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingVariant,
} from "./campaign-section-heading";

interface CampaignHowItWorksProps {
  cpmRate: number;
  variant?: SectionHeadingVariant;
}

export function CampaignHowItWorks({
  cpmRate,
  variant = "page",
}: CampaignHowItWorksProps) {
  const steps = getHowItWorksSteps(cpmRate);

  const content = (
    <>
      <SectionHeading icon={Play} variant={variant}>
        How It Works
      </SectionHeading>
      <div
        className={
          variant === "page" ? "flex flex-col gap-4" : "flex flex-col gap-3"
        }
      >
        {steps.map((item) => (
          <div
            key={item.step}
            className={
              variant === "page"
                ? "flex items-start gap-4"
                : "flex items-start gap-3"
            }
          >
            <div
              className={
                variant === "page"
                  ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-bold text-brand"
                  : "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand"
              }
            >
              {item.step}
            </div>
            <div>
              <p
                className={
                  variant === "page"
                    ? "text-sm font-semibold text-text-primary"
                    : "text-sm font-medium text-text-primary"
                }
              >
                {item.title}
              </p>
              <p
                className={
                  variant === "page"
                    ? "mt-0.5 text-sm leading-relaxed text-text-secondary"
                    : "mt-0.5 text-xs leading-relaxed text-text-secondary"
                }
              >
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  if (variant === "drawer") {
    return <div>{content}</div>;
  }

  return (
    <section className="rounded-2xl border border-border bg-bg-card p-6">
      {content}
    </section>
  );
}
