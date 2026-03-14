import { ProfileFormSkeleton } from "@/components/ui/skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Profile Header */}
      <ProfileFormSkeleton />

      {/* Content Types & Game Niches */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-bg-card p-5">
          <Skeleton className="mb-3 h-3 w-24" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-bg-card p-5">
          <Skeleton className="mb-3 h-3 w-20" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-5 w-12 rounded-full" />
          </div>
        </div>
      </div>

      {/* Verified Platforms */}
      <div className="rounded-2xl border border-border bg-bg-card p-5">
        <Skeleton className="mb-3 h-3 w-28" />
        <div className="flex gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-36 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Top Clips */}
      <div>
        <Skeleton className="mb-4 h-5 w-20" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-border bg-bg-card overflow-hidden"
            >
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="p-4 space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-3 w-10" />
                </div>
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Campaign History */}
      <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <Skeleton className="h-5 w-36" />
        </div>
        <div className="overflow-x-auto">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-5 px-5 py-3 border-b border-border last:border-b-0"
            >
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="ml-auto h-4 w-6" />
              <Skeleton className="h-4 w-6" />
              <Skeleton className="h-4 w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
