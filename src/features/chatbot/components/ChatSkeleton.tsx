import Skeleton from "@/shared/ui/Skeleton";

export function ChatHistorySkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="max-w-[80%] rounded-[22px] bg-[#F3F4F6] p-4 space-y-2">
          <Skeleton className="h-3 w-52" />
          <Skeleton className="h-3 w-40" />
        </div>
        <div className="flex flex-wrap gap-2 pl-1 pt-1">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-7 w-40 rounded-full" />
          <Skeleton className="h-7 w-28 rounded-full" />
        </div>
      </div>

      <div className="flex justify-end">
        <div className="rounded-full bg-[#ECEDEF] px-4 py-3">
          <Skeleton className="h-3 w-36" />
        </div>
      </div>

      <div className="max-w-[82%] rounded-[22px] bg-[#F3F4F6] p-4 space-y-2">
        <Skeleton className="h-3 w-60" />
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  );
}

export function ChatReplySkeleton() {
  return (
    <div aria-label="Escribiendo respuesta" className="flex justify-start mt-2">
      <div className="max-w-[75%] rounded-[22px] bg-[#F3F4F6] px-4 py-3.5 space-y-2">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  );
}
