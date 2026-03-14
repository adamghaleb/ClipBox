import {
  MetricsBarSkeleton,
  StatCardSkeleton,
  TableRowSkeleton,
} from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pt-24 space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <div className="h-7 w-36 skeleton rounded" />
          <div className="h-4 w-64 skeleton rounded" />
        </div>

        {/* Metrics bar */}
        <MetricsBarSkeleton />

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>

        {/* Table */}
        <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
          <div className="h-10 skeleton rounded-none" />
          {[1, 2, 3, 4, 5].map((i) => (
            <TableRowSkeleton key={i} cols={6} />
          ))}
        </div>
      </div>
    </div>
  );
}
