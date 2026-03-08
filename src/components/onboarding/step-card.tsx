"use client";

import { cn } from "@/lib/utils";

type StepCardProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
};

export function StepCard({
  title,
  subtitle,
  children,
  className,
}: StepCardProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-lg rounded-2xl border border-border bg-bg-card p-6 sm:p-8",
        className,
      )}
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-text-primary sm:text-2xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-sm text-text-secondary">{subtitle}</p>
        )}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
