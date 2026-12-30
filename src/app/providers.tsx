"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth";
import { CreditsProvider } from "@/features/credits";

export default function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CreditsProvider>{children}</CreditsProvider>
    </AuthProvider>
  );
}
