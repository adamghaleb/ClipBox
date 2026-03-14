import { CampaignDetailDrawerSkeleton } from "@/components/ui/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function CampaignDetailLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 lg:px-8">
      {/* Back link */}
      <Skeleton className="mb-6 h-4 w-36" />

      {/* Hero Header */}
      <div className="mb-8 rounded-2xl border border-border bg-bg-card p-6 lg:p-8">
        {/* Brand row */}
        <div className="mb-4 flex items-center gap-3">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <div>
            <Skeleton className="h-3 w-16 mb-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>

        {/* Title */}
        <Skeleton className="mb-4 h-8 w-3/4" />

        {/* Badges */}
        <div className="mb-5 flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>

        {/* Stats grid */}
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>

        {/* Budget bar */}
        <div>
          <div className="mb-2 flex justify-between">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3.5 w-8" />
          </div>
          <Skeleton className="h-2 w-full" />
        </div>
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <CampaignDetailDrawerSkeleton />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
