"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Loader2, Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "@/features/auth";
import BrandLogo from "@/shared/ui/BrandLogo";

export default function AdminGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin, isLoadingSession, isLoggingOut } = useAuth();

  if (isLoadingSession) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center gap-4 p-6">
        <BrandLogo size="md" />
        <div className="inline-flex items-center gap-2 text-[13.5px] font-medium text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#FE6E3C]" />
          <span>Verificando sesión...</span>
        </div>
      </div>
    );
  }

  if (isLoggingOut) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center gap-4 p-6">
        <BrandLogo size="md" />
        <div className="inline-flex items-center gap-2 text-[13.5px] font-medium text-neutral-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#FE6E3C]" />
          <span>Cerrando sesión...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-[0_18px_50px_rgba(0,0,0,0.06)]">
          <div className="mb-6 flex justify-center">
            <BrandLogo size="md" />
          </div>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FE6E3C]/10 text-[#FE6E3C]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-[20px] font-extrabold text-[#151415]">
            Inicia sesión para continuar
          </h1>
          <p className="mt-2 text-[13.5px] text-neutral-600 leading-relaxed">
            El panel de administración requiere una sesión activa con permisos de administrador.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/auth/login"
              className="h-[44px] w-full rounded-full bg-[#FE6E3C] text-white text-[13.5px] font-semibold flex items-center justify-center hover:opacity-95 transition"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/"
              className="h-[42px] w-full rounded-full border border-neutral-200 text-neutral-700 text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-neutral-50 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-[0_18px_50px_rgba(0,0,0,0.06)]">
          <div className="mb-6 flex justify-center">
            <BrandLogo size="md" />
          </div>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-[20px] font-extrabold text-[#151415]">Acceso restringido</h1>
          <p className="mt-2 text-[13.5px] text-neutral-600 leading-relaxed">
            Tu cuenta no cuenta con permisos de administrador. Si recientemente recibiste acceso,
            cierra sesión y vuelve a ingresar.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href="/"
              className="h-[44px] w-full rounded-full bg-[#151415] text-white text-[13.5px] font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FE6E3C] transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
