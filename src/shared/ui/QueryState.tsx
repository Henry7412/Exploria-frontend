"use client";

import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { AlertCircle, Inbox, RotateCcw } from "lucide-react";
import { getErrorMessage } from "@/shared/lib/errors";

type QueryStateProps<T> = {
  query: Pick<UseQueryResult<T, unknown>, "isPending" | "isError" | "error" | "data" | "refetch">;
  isEmpty?: (data: T) => boolean;
  loadingFallback?: ReactNode;
  emptyTitle?: string;
  emptySubtitle?: string;
  errorFallbackMessage?: string;
  retryLabel?: string;
  children: (data: T) => ReactNode;
};

export default function QueryState<T>({
  query,
  isEmpty,
  loadingFallback,
  emptyTitle = "Sin resultados",
  emptySubtitle = "No se encontraron registros con los filtros actuales.",
  errorFallbackMessage = "No se pudieron cargar los datos.",
  retryLabel = "Reintentar",
  children,
}: QueryStateProps<T>) {
  if (query.isPending) {
    if (loadingFallback) return <>{loadingFallback}</>;
    return (
      <div
        role="status"
        aria-label="Cargando datos"
        className="space-y-3 p-6 animate-pulse"
      >
        <div className="h-5 w-1/3 rounded-lg bg-neutral-200/80" />
        <div className="h-10 w-full rounded-xl bg-neutral-200/70" />
        <div className="h-10 w-full rounded-xl bg-neutral-200/70" />
        <div className="h-10 w-4/5 rounded-xl bg-neutral-200/70" />
      </div>
    );
  }

  if (query.isError) {
    const message = getErrorMessage(query.error, errorFallbackMessage);
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-[14px] font-bold text-red-800">Error al cargar</p>
            <p className="mt-0.5 text-[13px] text-red-700">{message}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void query.refetch()}
          className="h-[38px] px-4 rounded-full bg-red-600 text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-red-700 transition cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{retryLabel}</span>
        </button>
      </div>
    );
  }

  if (query.data === undefined) {
    return null;
  }

  if (isEmpty?.(query.data)) {
    return (
      <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mb-3">
          <Inbox className="w-6 h-6" />
        </div>
        <p className="text-[15px] font-bold text-[#151415]">{emptyTitle}</p>
        <p className="mt-1 text-[13px] text-neutral-500 max-w-md">{emptySubtitle}</p>
      </div>
    );
  }

  return <>{children(query.data)}</>;
}
