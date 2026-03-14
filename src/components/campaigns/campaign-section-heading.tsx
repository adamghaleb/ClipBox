import { cn } from "@/lib/utils";

export type SectionHeadingVariant = "page" | "drawer";
type Variant = SectionHeadingVariant;

export function SectionHeading({
  icon: Icon,
  children,
  variant = "page",
}: {
  icon: React.ElementType;
  children: React.ReactNode;
  variant?: Variant;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2",
        variant === "page" ? "mb-4" : "mb-3",
      )}
    >
      <Icon
        className={cn(
          "text-text-muted",
          variant === "page" ? "h-5 w-5" : "h-4 w-4",
        )}
      />
      <h3
        className={cn(
          "font-semibold",
          variant === "page"
            ? "text-base text-text-primary"
            : "text-sm uppercase tracking-wider text-text-secondary",
        )}
      >
        {children}
      </h3>
    </div>
  );
}
