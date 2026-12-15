import Skeleton from "@/shared/ui/Skeleton";

export default function ResetPasswordSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4">
      <div
        aria-hidden="true"
        className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md space-y-5"
      >
        <div className="flex justify-center">
          <Skeleton className="h-6 w-52" />
        </div>
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
