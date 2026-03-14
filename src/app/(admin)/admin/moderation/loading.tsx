import { Skeleton } from "@/components/ui/skeleton";

export default function ModerationLoading() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <Skeleton className="h-7 w-32" />
        <Skeleton className="mt-2 h-4 w-56" />
      </div>

      {/* Tabs */}
      <Skeleton className="h-10 w-80 rounded-xl" />

      {/* Table */}
      <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <Skeleton className="h-5 w-36" />
        </div>
        <div className="overflow-x-auto">
          {/* Header */}
          <div className="flex items-center gap-5 px-5 py-3 border-b border-border bg-bg-elevated/50">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-14" />
            <Skeleton className="ml-auto h-3 w-10" />
            <Skeleton className="h-3 w-14" />
          </div>
          {/* Rows */}
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-5 px-5 py-4 border-b border-border last:border-b-0"
            >
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-5 rounded" />
                <Skeleton className="h-3.5 w-40" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-3.5 w-20" />
                <Skeleton className="h-5 w-10 rounded-full" />
              </div>
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="ml-auto h-3.5 w-12" />
              <div className="flex gap-2">
                <Skeleton className="h-7 w-16 rounded-lg" />
                <Skeleton className="h-7 w-14 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
