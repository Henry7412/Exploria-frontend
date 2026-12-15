import { Suspense } from "react";
import { ResetPasswordForm, ResetPasswordSkeleton } from "@/features/auth";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
