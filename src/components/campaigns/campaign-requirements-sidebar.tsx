import type { Campaign } from "@/lib/supabase/db";
import { formatNumber } from "@/lib/utils";
import { AlertCircle, Hash, Link2, ExternalLink } from "lucide-react";
import {
  SectionHeading,
  type SectionHeadingVariant,
} from "./campaign-section-heading";
import { ContentLinkIcon } from "./campaign-content-link-icon";

// ─── Reminders Section ──────────────────────────────────────────────────────────

interface CampaignRemindersProps {
  requirements: string[];
  variant?: SectionHeadingVariant;
}

export function CampaignReminders({
  requirements,
  variant = "page",
}: CampaignRemindersProps) {
  if (requirements.length === 0) return null;

  const content = (
    <>
      <SectionHeading icon={AlertCircle} variant={variant}>
        Reminders
      </SectionHeading>
      <ul
        className={
          variant === "page" ? "flex flex-col gap-2.5" : "flex flex-col gap-2"
        }
      >
        {requirements.map((req, i) => (
          <li
            key={i}
            className="flex items-start gap-2 text-sm text-text-secondary"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-status-amber" />
            {req}
          </li>
        ))}
      </ul>
    </>
  );

  if (variant === "drawer") {
    return <div>{content}</div>;
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6">
      {content}
    </div>
  );
}

// ─── What to Include Section ────────────────────────────────────────────────────

interface CampaignWhatToIncludeProps {
  hashtags: string[];
  minVideoLength: number;
  captionInstructions: string;
  variant?: SectionHeadingVariant;
}

export function CampaignWhatToInclude({
  hashtags,
  minVideoLength,
  captionInstructions,
  variant = "page",
}: CampaignWhatToIncludeProps) {
  const content = (
    <>
      <SectionHeading icon={Hash} variant={variant}>
        What to Include
      </SectionHeading>

      {hashtags.length > 0 && (
        <div className="mb-4">
          <p className="mb-2 text-xs font-medium text-text-muted">
            Required Hashtags
          </p>
          <div className="flex flex-wrap gap-2">
            {hashtags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {minVideoLength > 0 && (
        <div className="mb-4">
          <p className="mb-1 text-xs font-medium text-text-muted">
            Minimum Video Length
          </p>
          <p className="text-sm text-text-secondary">
            {minVideoLength} seconds
          </p>
        </div>
      )}

      {captionInstructions && (
        <div>
          <p className="mb-1 text-xs font-medium text-text-muted">
            Caption Instructions
          </p>
          <p className="text-sm text-text-secondary">{captionInstructions}</p>
        </div>
      )}
    </>
  );

  if (variant === "drawer") {
    return <div>{content}</div>;
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6">
      {content}
    </div>
  );
}

// ─── Content Links Section ──────────────────────────────────────────────────────

interface CampaignContentLinksProps {
  contentLinks: { type: string; label: string; url: string }[];
  variant?: SectionHeadingVariant;
}

export function CampaignContentLinks({
  contentLinks,
  variant = "page",
}: CampaignContentLinksProps) {
  if (contentLinks.length === 0) return null;

  const content = (
    <>
      <SectionHeading icon={Link2} variant={variant}>
        Content to Use
      </SectionHeading>
      <div className="flex flex-col gap-2">
        {contentLinks.map((link, i) => (
          <a
            key={i}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-border bg-bg-elevated p-3 transition-colors hover:bg-bg-card-hover"
          >
            <ContentLinkIcon linkType={link.type} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">
                {link.label}
              </p>
              <p className="text-xs text-text-muted truncate">{link.type}</p>
            </div>
            <ExternalLink className="h-4 w-4 shrink-0 text-text-muted" />
          </a>
        ))}
      </div>
    </>
  );

  if (variant === "drawer") {
    return <div>{content}</div>;
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6">
      {content}
    </div>
  );
}
