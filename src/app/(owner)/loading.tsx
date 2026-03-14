import {
  MetricsBarSkeleton,
  SkeletonCard,
  TableRowSkeleton,
} from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-48 skeleton rounded" />
        <div className="h-4 w-56 skeleton rounded" />
      </div>

      {/* Metrics bar */}
      <MetricsBarSkeleton />

      {/* CTA card */}
      <SkeletonCard className="h-28" />

      {/* Table */}
      <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
        <div className="h-10 skeleton rounded-none" />
        {[1, 2, 3, 4].map((i) => (
          <TableRowSkeleton key={i} cols={10} />
        ))}
      </div>
    </div>
  );
}
