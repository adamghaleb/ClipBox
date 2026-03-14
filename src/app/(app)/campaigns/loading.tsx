import { CampaignCardSkeleton } from "@/components/ui/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function CampaignsLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8">
      {/* Page header */}
      <div className="mb-6">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="mt-2 h-4 w-72" />
      </div>

      {/* Search bar */}
      <div className="mb-5">
        <Skeleton className="h-10 w-full max-w-lg rounded-xl" />
      </div>

      {/* Filter bar */}
      <div className="mb-6 space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-3 w-14" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-7 w-16 rounded-full" />
          ))}
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-3 w-8" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-7 w-20 rounded-full" />
          ))}
        </div>
      </div>

      {/* Results count */}
      <Skeleton className="mb-4 h-3 w-28" />

      {/* Campaign grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CampaignCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
