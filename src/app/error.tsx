"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <main className="min-h-screen bg-[#FAF9F7] flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="max-w-lg w-full rounded-[32px] bg-white border border-black/5 shadow-[0_24px_60px_rgba(0,0,0,0.06)] p-8 sm:p-12">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-5">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#151415] leading-tight">
          Algo salió mal al cargar esta vista
        </h1>

        <p className="mt-3 text-[14px] text-neutral-600 leading-relaxed">
          {error.message || "Ocurrió un inconveniente inesperado. Puedes intentar nuevamente."}
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto h-[44px] px-6 rounded-full bg-[#FE6E3C] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Intentar de nuevo</span>
          </button>

          <Link
            href="/"
            className="w-full sm:w-auto h-[44px] px-6 rounded-full border border-neutral-200 bg-white text-[#151415] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-neutral-50 transition"
          >
            <Home className="w-4 h-4" />
            <span>Ir al inicio</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
