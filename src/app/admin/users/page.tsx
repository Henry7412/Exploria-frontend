import { Suspense } from "react";
import { AdminUsersView } from "@/features/admin";

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="h-64 rounded-2xl bg-neutral-100 animate-pulse" />}>
      <AdminUsersView />
    </Suspense>
  );
}
