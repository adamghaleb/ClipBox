import { cn } from "@/lib/utils";
import { forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white font-semibold hover:bg-brand-hover shadow-md shadow-brand/10 hover:shadow-lg hover:shadow-brand/20",
  secondary:
    "bg-bg-elevated text-text-primary hover:bg-bg-card-hover hover:border-border-strong border border-transparent",
  outline:
    "border border-border-strong text-text-primary hover:bg-brand/5 hover:border-brand/30 hover:text-brand dark:border-brand/25 dark:text-text-secondary dark:hover:bg-brand/10 dark:hover:border-brand/40",
  ghost: "text-text-secondary hover:text-brand hover:bg-brand/5",
  danger:
    "bg-status-red text-white hover:bg-red-600 shadow-md shadow-status-red/10",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-sm rounded-lg min-h-11",
  md: "px-4 py-2.5 text-sm rounded-xl min-h-11",
  lg: "px-6 py-3 text-base rounded-xl min-h-12",
};

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
  }
>(({ className, variant = "primary", size = "md", ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer",
        "active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:outline-none",
        "disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    />
  );
});

Button.displayName = "Button";
