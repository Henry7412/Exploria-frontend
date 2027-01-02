import { Suspense } from "react";
import { AdminSubscriptionsView } from "@/features/admin";

export default function AdminSubscriptionsPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-neutral-100 animate-pulse" />}>
      <AdminSubscriptionsView />
    </Suspense>
  );
}
