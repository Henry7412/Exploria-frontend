import { Suspense } from "react";
import { AdminCreditsView } from "@/features/admin";

export default function AdminCreditsPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-neutral-100 animate-pulse" />}>
      <AdminCreditsView />
    </Suspense>
  );
}
