import type { ReactNode } from "react";
import { AdminGuard, AdminShell } from "@/features/admin";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminGuard>
      <AdminShell>{children}</AdminShell>
    </AdminGuard>
  );
}
