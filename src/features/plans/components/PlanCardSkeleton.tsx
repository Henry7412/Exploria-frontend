import Skeleton from "@/shared/ui/Skeleton";

export default function PlanCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="
        bg-[#F6F6F6]
        w-[260px]
        min-h-[290px]
        rounded-[28px]
        px-7 pt-6 pb-10
        shadow-[0_18px_40px_rgba(0,0,0,0.08)]
        flex flex-col justify-between
      "
    >
      <div className="flex flex-col items-center gap-2 mb-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-5 w-16" />
      </div>

      <div className="space-y-2.5 my-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
        <Skeleton className="h-3.5 w-4/5" />
      </div>

      <div className="mt-4 flex justify-center">
        <Skeleton className="w-[150px] h-[36px] rounded-full" />
      </div>
    </div>
  );
}
