import { Suspense } from "react";
import { ForgotPasswordForm } from "@/features/auth";
import AuthFormSkeleton from "@/features/auth/components/AuthFormSkeleton";

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
