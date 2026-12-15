import Skeleton from "@/shared/ui/Skeleton";

export default function PackageCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="
        bg-[#F6F6F6]
        w-[235px]
        min-h-[275px]
        rounded-[28px]
        px-7 pt-6 pb-10
        shadow-[0_18px_40px_rgba(0,0,0,0.08)]
        flex flex-col justify-between
      "
    >
      <div className="flex flex-col items-center gap-2 mb-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-5 w-16" />
      </div>

      <div className="space-y-2.5 my-2">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>

      <div className="mt-4 flex justify-center">
        <Skeleton className="w-[150px] h-[36px] rounded-full" />
      </div>
    </div>
  );
}
