import {
  StatCardSkeleton,
  AnalyticsChartSkeleton,
} from "@/components/ui/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function AnalyticsLoading() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <Skeleton className="h-3.5 w-28 mb-1" />
        <Skeleton className="h-7 w-48" />
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 9 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>

      {/* Views Over Time Chart */}
      <AnalyticsChartSkeleton />

      {/* Top Performing Clips */}
      <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <Skeleton className="h-5 w-36" />
        </div>
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-5 px-5 py-3 border-b border-border last:border-b-0"
          >
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="ml-auto h-4 w-12" />
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-3 w-8" />
          </div>
        ))}
      </div>

      {/* Creator Leaderboard */}
      <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <Skeleton className="h-5 w-36" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-5 px-5 py-3 border-b border-border last:border-b-0"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="ml-auto h-5 w-10 rounded-full" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-6" />
          </div>
        ))}
      </div>
    </div>
  );
}
