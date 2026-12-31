import { Suspense } from "react";
import { AdminPackagesView } from "@/features/admin";

export default function AdminPackagesPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-neutral-100 animate-pulse" />}>
      <AdminPackagesView />
    </Suspense>
  );
}
