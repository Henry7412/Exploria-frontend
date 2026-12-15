"use client";

import { useRouter } from "next/navigation";
import { LoginForm } from "@/features/auth";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4">
      <div className="w-full max-w-[480px] bg-white rounded-[28px] p-12 shadow-[0_18px_80px_rgba(0,0,0,0.2)]">
        <LoginForm
          onOpenRegister={() => router.push("/auth/register")}
          onOpenForgot={() => router.push("/auth/forgot-password")}
          onClose={() => {}}
        />
      </div>
    </div>
  );
}
