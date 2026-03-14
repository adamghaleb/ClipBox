import { cn } from "@/lib/utils";

type SkeletonProps = {
  className?: string;
};

/* ── Generic Skeleton ─────────────────────────────────────────────── */
export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("skeleton", className)} />;
}

export function SkeletonLine({ className }: SkeletonProps) {
  return <div className={cn("h-4 skeleton rounded", className)} />;
}

export function SkeletonCircle({ className }: SkeletonProps) {
  return <div className={cn("h-10 w-10 skeleton rounded-full", className)} />;
}

export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-bg-card p-5",
        className,
      )}
    >
      <div className="h-3 w-24 skeleton rounded mb-3" />
      <div className="h-8 w-32 skeleton rounded mb-2" />
      <div className="h-3 w-16 skeleton rounded" />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-3">
      <div className="flex items-center gap-2">
        <div className="h-3 w-28 skeleton rounded" />
      </div>
      <div className="flex items-end justify-between">
        <div className="space-y-1.5">
          <div className="h-7 w-24 skeleton rounded" />
          <div className="h-3 w-16 skeleton rounded" />
        </div>
        <div className="h-5 w-16 skeleton rounded" />
      </div>
    </div>
  );
}

export function MetricsBarSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4">
      <div className="flex items-center gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-1 space-y-1.5">
            <div className="h-3 w-16 skeleton rounded" />
            <div className="h-4 w-20 skeleton rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableRowSkeleton({ cols = 6 }: { cols?: number }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 border-b border-border"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
      }}
    >
      {Array.from({ length: cols }, (_, i) => (
        <div key={i} className="h-4 skeleton rounded" />
      ))}
    </div>
  );
}

/* ── Compound Skeletons (used by loading pages) ───────────────────── */

export function CrmTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
      <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-3 w-16 skeleton rounded" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-b-0"
        >
          <div className="h-4 w-28 skeleton rounded" />
          <div className="h-4 w-32 skeleton rounded" />
          <div className="h-4 w-20 skeleton rounded" />
          <div className="h-5 w-14 skeleton rounded-full" />
          <div className="h-4 w-16 skeleton rounded" />
        </div>
      ))}
    </div>
  );
}

export function CampaignCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
      <div className="h-36 w-full skeleton rounded-none" />
      <div className="p-4 space-y-3">
        <div className="h-5 w-3/4 skeleton rounded" />
        <div className="h-3 w-1/2 skeleton rounded" />
        <div className="flex gap-2">
          <div className="h-5 w-16 skeleton rounded-full" />
          <div className="h-5 w-20 skeleton rounded-full" />
        </div>
        <div className="flex justify-between items-center pt-2">
          <div className="h-4 w-16 skeleton rounded" />
          <div className="h-4 w-20 skeleton rounded" />
        </div>
      </div>
    </div>
  );
}

export function CampaignDetailDrawerSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
        <div className="h-5 w-28 skeleton rounded" />
        <div className="h-3 w-full skeleton rounded" />
        <div className="h-3 w-5/6 skeleton rounded" />
        <div className="h-3 w-2/3 skeleton rounded" />
      </div>
      <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
        <div className="h-5 w-24 skeleton rounded" />
        <div className="space-y-2">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="h-3 w-full skeleton rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function SubmissionsTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
      <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-3 w-16 skeleton rounded" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-b-0"
        >
          <div className="h-5 w-5 skeleton rounded" />
          <div className="h-4 w-32 skeleton rounded" />
          <div className="h-4 w-20 skeleton rounded" />
          <div className="h-5 w-16 skeleton rounded-full" />
          <div className="h-4 w-14 skeleton rounded" />
          <div className="h-4 w-12 skeleton rounded" />
        </div>
      ))}
    </div>
  );
}

export function PayoutTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
      <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-3 w-16 skeleton rounded" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-b-0"
        >
          <div className="h-4 w-28 skeleton rounded" />
          <div className="h-5 w-14 skeleton rounded-full" />
          <div className="h-4 w-20 skeleton rounded" />
          <div className="h-4 w-16 skeleton rounded" />
          <div className="h-4 w-12 skeleton rounded" />
        </div>
      ))}
    </div>
  );
}

export function ProfileFormSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6 space-y-5">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 skeleton rounded-full" />
        <div className="space-y-2">
          <div className="h-5 w-36 skeleton rounded" />
          <div className="h-3 w-48 skeleton rounded" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3 w-20 skeleton rounded" />
            <div className="h-10 w-full skeleton rounded-xl" />
          </div>
        ))}
      </div>
      <div className="space-y-1.5">
        <div className="h-3 w-12 skeleton rounded" />
        <div className="h-24 w-full skeleton rounded-xl" />
      </div>
    </div>
  );
}

export function AnalyticsChartSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-5 w-32 skeleton rounded" />
        <div className="flex gap-2">
          <div className="h-7 w-14 skeleton rounded-lg" />
          <div className="h-7 w-14 skeleton rounded-lg" />
          <div className="h-7 w-14 skeleton rounded-lg" />
        </div>
      </div>
      <div className="h-64 w-full skeleton rounded-xl" />
    </div>
  );
}
