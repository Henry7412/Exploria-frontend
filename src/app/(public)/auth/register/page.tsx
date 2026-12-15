"use client";

import { RegisterForm } from "@/features/auth";

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#F8F8F8] flex items-center justify-center px-4">
      <RegisterForm redirectTo="/auth/login" />
    </main>
  );
}
