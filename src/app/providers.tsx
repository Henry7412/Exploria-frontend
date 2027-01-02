"use client";

import { useState, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/features/auth";
import { CreditsProvider } from "@/features/credits";
import { MyRouteSync } from "@/features/route-planner";
import { DEFAULT_LOCALE, I18nProvider, type Locale } from "@/shared/i18n";
import { createQueryClient } from "@/shared/query/queryClient";
import { ToastProvider } from "@/shared/ui/ToastProvider";

export default function AppProviders({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [queryClient] = useState(() => createQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider initialLocale={initialLocale}>
        <ToastProvider>
          <AuthProvider>
            <MyRouteSync />
            <CreditsProvider>{children}</CreditsProvider>
          </AuthProvider>
        </ToastProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
