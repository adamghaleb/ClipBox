import { cn } from "@/lib/utils";

type SkeletonProps = {
  className?: string;
};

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
