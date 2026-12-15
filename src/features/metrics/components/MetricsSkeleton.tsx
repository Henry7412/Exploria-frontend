import Skeleton from "@/shared/ui/Skeleton";

export function KpiCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
    >
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-8 w-20" />
      <Skeleton className="mt-3 h-3 w-32" />
    </div>
  );
}

export function GaugeSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-4">
      <div className="mb-3 flex items-center justify-between">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-3.5 w-12" />
      </div>
      <Skeleton className="h-3 w-full rounded-full" />
      <Skeleton className="mt-3 h-3 w-3/4" />
    </div>
  );
}

export function MetricsDashboardSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="flex flex-col gap-1.5">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <KpiCardSkeleton key={idx} />
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-3 w-40" />
            </div>
            <Skeleton className="h-7 w-40 rounded-xl" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <GaugeSkeleton />
            <GaugeSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
