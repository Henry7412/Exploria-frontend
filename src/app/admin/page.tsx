import { Suspense } from "react";
import { MetricsDashboard, MetricsDashboardSkeleton } from "@/features/metrics";

export default function AdminHomePage() {
  return (
    <Suspense fallback={<MetricsDashboardSkeleton />}>
      <MetricsDashboard />
    </Suspense>
  );
}
