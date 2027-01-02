"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoginForm, useAuth } from "@/features/auth";
import AuthFormSkeleton from "@/features/auth/components/AuthFormSkeleton";
import { sanitizeNextPath } from "@/shared/lib/storage";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isAdmin, isLoadingSession } = useAuth();

  const nextPath = sanitizeNextPath(searchParams.get("next"));

  useEffect(() => {
    if (isLoadingSession || !isAuthenticated) return;
    if (isAdmin) {
      router.replace(nextPath || "/admin");
    } else {
      const target = nextPath && !nextPath.startsWith("/admin") ? nextPath : "/";
      router.replace(target);
    }
  }, [isAuthenticated, isAdmin, isLoadingSession, nextPath, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4 py-8">
      <div className="w-full max-w-[480px] bg-white rounded-[28px] p-8 sm:p-12 shadow-[0_18px_80px_rgba(0,0,0,0.2)]">
        <LoginForm
          redirectTo={nextPath}
          onOpenRegister={() => router.push("/auth/register")}
          onOpenForgot={() => router.push("/auth/forgot-password")}
          onClose={() => {}}
        />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <LoginPageContent />
    </Suspense>
  );
}
