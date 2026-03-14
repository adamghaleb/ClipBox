import { Lightbulb } from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingVariant,
} from "./campaign-section-heading";

interface CampaignIdeaStartersProps {
  ideaStarters: string[];
  variant?: SectionHeadingVariant;
}

export function CampaignIdeaStarters({
  ideaStarters,
  variant = "page",
}: CampaignIdeaStartersProps) {
  if (ideaStarters.length === 0) return null;

  const content = (
    <>
      <SectionHeading icon={Lightbulb} variant={variant}>
        Idea Starters
      </SectionHeading>
      <ul
        className={
          variant === "page" ? "flex flex-col gap-2.5" : "flex flex-col gap-2"
        }
      >
        {ideaStarters.map((idea, i) => (
          <li
            key={i}
            className={
              variant === "page"
                ? "flex items-start gap-2.5 text-sm text-text-secondary"
                : "flex items-start gap-2 text-sm text-text-secondary"
            }
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
            {idea}
          </li>
        ))}
      </ul>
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
