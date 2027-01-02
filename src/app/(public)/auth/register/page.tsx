"use client";

import { Suspense } from "react";
import { RegisterForm } from "@/features/auth";
import AuthFormSkeleton from "@/features/auth/components/AuthFormSkeleton";

export default function RegisterPage() {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <main className="min-h-screen bg-[#F8F8F8] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[500px] bg-white rounded-[28px] p-8 sm:p-11 shadow-[0_18px_80px_rgba(0,0,0,0.12)]">
          <RegisterForm redirectTo="/" />
        </div>
      </main>
    </Suspense>
  );
}
