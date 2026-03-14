import {
  MetricsBarSkeleton,
  StatCardSkeleton,
  TableRowSkeleton,
} from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-7 w-44 skeleton rounded" />
        <div className="h-4 w-60 skeleton rounded" />
      </div>

      {/* Metrics bar */}
      <MetricsBarSkeleton />

      {/* Revenue stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Quick metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
        <div className="h-10 skeleton rounded-none" />
        {[1, 2, 3, 4, 5].map((i) => (
          <TableRowSkeleton key={i} cols={8} />
        ))}
      </div>
    </div>
  );
}
