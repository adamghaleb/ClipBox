/**
 * Shared section heading used by both the campaign detail page and drawer.
 * The `variant` prop controls sizing: "page" uses larger icons/text,
 * "drawer" uses compact uppercase styling.
 */

export type SectionHeadingVariant = "page" | "drawer";

interface SectionHeadingProps {
  icon: React.ElementType;
  variant?: SectionHeadingVariant;
  children: React.ReactNode;
}

export function SectionHeading({
  icon: Icon,
  variant = "page",
  children,
}: SectionHeadingProps) {
  if (variant === "drawer") {
    return (
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-text-muted" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
          {children}
        </h3>
      </div>
    );
  }

  return (
    <div className="mb-4 flex items-center gap-2">
      <Icon className="h-5 w-5 text-text-muted" />
      <h3 className="text-base font-semibold text-text-primary">{children}</h3>
    </div>
  );
}
