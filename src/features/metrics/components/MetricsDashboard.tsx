"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ImageIcon, MessageSquareText, RefreshCw, XCircle } from "lucide-react";
import AdminDatePicker from "@/features/admin/components/AdminDatePicker";
import AdminPagination from "@/features/admin/components/AdminPagination";
import AdminSelect, { type AdminSelectOption } from "@/features/admin/components/AdminSelect";
import {
  adminMetricsLogsQueryOptions,
  adminMetricsSummaryQueryOptions,
} from "@/features/admin/queries/admin.queries";
import { useAuth } from "@/features/auth";
import { getErrorMessage } from "@/shared/lib/errors";
import { msToSeconds } from "@/features/metrics/helpers/metrics.helpers";
import Gauge from "./Gauge";
import KpiCard from "./KpiCard";
import { GaugeSkeleton, KpiCardSkeleton } from "./MetricsSkeleton";

type StatusFilter = "all" | "resolved" | "error";

const STATUS_OPTIONS: AdminSelectOption<StatusFilter>[] = [
  { value: "all", label: "Todos los estados" },
  { value: "resolved", label: "Solo resueltas" },
  { value: "error", label: "Solo con error" },
];

const PAGE_SIZE_OPTIONS: AdminSelectOption<"10" | "20" | "50">[] = [
  { value: "10", label: "10 por página" },
  { value: "20", label: "20 por página" },
  { value: "50", label: "50 por página" },
];

function formatDateTime(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MetricsDashboard() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const rawStatus = searchParams.get("status");
  const statusFilter: StatusFilter =
    rawStatus === "resolved" || rawStatus === "error" ? rawStatus : "all";
  const parsedPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const parsedSize = Number(searchParams.get("pageSize") ?? "10");
  const pageSize: 10 | 20 | 50 =
    parsedSize === 20 || parsedSize === 50 ? parsedSize : 10;

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (!value) params.delete(key);
        else params.set(key, value);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const filters = useMemo(
    () => ({ from: from || undefined, to: to || undefined }),
    [from, to]
  );

  const summaryQuery = useQuery({
    ...adminMetricsSummaryQueryOptions(filters),
    enabled: isAuthenticated,
  });

  const logsQuery = useQuery({
    ...adminMetricsLogsQueryOptions(filters),
    enabled: isAuthenticated,
  });

  const loading = summaryQuery.isPending || logsQuery.isPending;
  const refreshing = summaryQuery.isFetching || logsQuery.isFetching;
  const summary = summaryQuery.data ?? null;
  const allLogs = useMemo(() => logsQuery.data ?? [], [logsQuery.data]);
  const error = !isAuthenticated
    ? "Debes iniciar sesión para ver las métricas."
    : summaryQuery.isError
      ? getErrorMessage(summaryQuery.error, "Error al cargar las métricas.")
      : "";

  const handleRefresh = () => {
    void Promise.all([summaryQuery.refetch(), logsQuery.refetch()]);
  };

  const filteredLogs = useMemo(() => {
    if (statusFilter === "all") return allLogs;
    return allLogs.filter((row) => {
      const ok = row.resolved !== false && !row.isError;
      return statusFilter === "resolved" ? ok : !ok;
    });
  }, [allLogs, statusFilter]);

  const totalFiltered = filteredLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(page, totalPages);

  const pagedLogs = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, safePage, pageSize]);

  const tmrSeconds = summary ? msToSeconds(summary.avgResponseTimeMs) : "0.00";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-[13.5px] text-neutral-600">
          Indicadores en tiempo real del chatbot web: tiempo medio de respuesta (TMR), tasa de
          resolución (FCR) y listado completo de interacciones.
        </p>
      </div>

      {/* Filtros de fecha */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200/80 bg-white p-4 shadow-xs md:grid-cols-12">
        <div className="md:col-span-4 flex flex-col gap-1">
          <label className="text-xs font-semibold text-neutral-700">Desde</label>
          <AdminDatePicker
            value={from}
            onChange={(next) => updateParams({ from: next || null, page: null })}
            placeholder="Fecha inicial"
            ariaLabel="Fecha desde"
          />
        </div>

        <div className="md:col-span-4 flex flex-col gap-1">
          <label className="text-xs font-semibold text-neutral-700">Hasta</label>
          <AdminDatePicker
            value={to}
            onChange={(next) => updateParams({ to: next || null, page: null })}
            placeholder="Fecha final"
            ariaLabel="Fecha hasta"
          />
        </div>

        <div className="md:col-span-4 flex items-end gap-2">
          {(from || to) && (
            <button
              type="button"
              onClick={() => updateParams({ from: null, to: null, page: null })}
              className="h-10 px-4 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-600 hover:bg-neutral-50 cursor-pointer transition"
            >
              Limpiar
            </button>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="h-10 flex-1 rounded-xl bg-[#FE6E3C] px-4 text-sm font-semibold text-white inline-flex items-center justify-center gap-1.5 hover:opacity-95 disabled:opacity-60 cursor-pointer transition"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Cargando..." : "Actualizar"}</span>
          </button>
        </div>

        {error ? (
          <div className="md:col-span-12 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}
      </div>

      {/* Cards KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => <KpiCardSkeleton key={idx} />)
        ) : (
          <>
            <KpiCard title="Interacciones" value={summary?.count ?? 0} subtitle="Consultas totales" />
            <KpiCard
              title="Tiempo de respuesta (TMR)"
              value={`${tmrSeconds}s`}
              subtitle={`Promedio: ${summary?.avgResponseTimeMs ?? 0} ms`}
            />
            <KpiCard
              title="Consultas resueltas"
              value={summary?.resolvedCount ?? 0}
              subtitle="Respondidas sin error de IA"
            />
            <KpiCard
              title="Tasa de resolución (FCR)"
              value={`${summary?.fcrPercent ?? 0}%`}
              subtitle="Efectividad en primer contacto"
            />
          </>
        )}
      </div>

      {/* Gauges */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 sm:p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold text-[#151415]">Rendimiento visual</div>
            <div className="text-xs text-neutral-500">
              Chatbot Web
              {from ? ` · Desde: ${from}` : ""}
              {to ? ` · Hasta: ${to}` : ""}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {loading ? (
            <>
              <GaugeSkeleton />
              <GaugeSkeleton />
            </>
          ) : (
            <>
              <Gauge
                label="Tasa de resolución (FCR)"
                percent={Number(summary?.fcrPercent ?? 0)}
                hint="Porcentaje de consultas resueltas correctamente sin errores."
              />
              <Gauge
                label="Tiempo medio de respuesta (TMR)"
                percent={Math.min(
                  100,
                  Math.round(((summary?.avgResponseTimeMs ?? 0) / 15000) * 100)
                )}
                hint="Velocidad promedio desde el envío hasta la respuesta (escala 0–15s)."
                valueRight={`${tmrSeconds}s`}
              />
            </>
          )}
        </div>
      </div>

      {/* Listado paginado de interacciones */}
      <div className="rounded-2xl border border-neutral-200/80 bg-white overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[#151415]">Listado de interacciones</h2>
            <p className="text-[12px] text-neutral-500">
              {totalFiltered} {totalFiltered === 1 ? "registro encontrado" : "registros encontrados"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-[180px]">
              <AdminSelect
                value={statusFilter}
                options={STATUS_OPTIONS}
                ariaLabel="Filtrar interacciones por estado"
                onChange={(next) =>
                  updateParams({ status: next === "all" ? null : next, page: null })
                }
              />
            </div>

            <div className="w-[155px]">
              <AdminSelect
                value={String(pageSize) as "10" | "20" | "50"}
                options={PAGE_SIZE_OPTIONS}
                ariaLabel="Cantidad de filas por página"
                onChange={(next) =>
                  updateParams({ pageSize: next === "10" ? null : next, page: null })
                }
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200/80 bg-neutral-50/70 text-[11.5px] font-bold uppercase tracking-wider text-neutral-500">
                <th className="py-3.5 px-5">Fecha</th>
                <th className="py-3.5 px-5">Usuario</th>
                <th className="py-3.5 px-5">Tipo</th>
                <th className="py-3.5 px-5">Modelo IA</th>
                <th className="py-3.5 px-5">Tiempo de respuesta</th>
                <th className="py-3.5 px-5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-[13.5px]">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="py-4 px-5">
                      <div className="h-4 w-full rounded bg-neutral-100 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : pagedLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-5 text-center text-neutral-500">
                    No hay interacciones registradas con esos filtros.
                  </td>
                </tr>
              ) : (
                pagedLogs.map((row, idx) => {
                  const ok = row.resolved !== false && !row.isError;
                  const ms = Number(row.responseTimeMs ?? 0);
                  const fullName = `${row.user?.names ?? ""} ${row.user?.lastNames ?? ""}`.trim();

                  return (
                    <tr key={row._id ?? idx} className="hover:bg-neutral-50/60 transition">
                      <td className="py-3.5 px-5 text-neutral-600 whitespace-nowrap">
                        {formatDateTime(row.createdAt)}
                      </td>
                      <td className="py-3.5 px-5">
                        {fullName || row.user?.username ? (
                          <div>
                            <div className="font-semibold text-[#151415] leading-tight">
                              {fullName || row.user?.username}
                            </div>
                            {row.user?.username && (
                              <div className="text-[11.5px] text-neutral-500">
                                @{row.user.username}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-neutral-400">Invitado</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11.5px] font-medium text-neutral-700">
                          {row.hasImage ? (
                            <>
                              <ImageIcon className="h-3 w-3 text-[#FE6E3C]" />
                              <span>Con imagen</span>
                            </>
                          ) : (
                            <>
                              <MessageSquareText className="h-3 w-3 text-neutral-500" />
                              <span>Texto</span>
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-[12.5px] text-neutral-700">
                        {row.modelUsed || row.model || "gemini"}
                      </td>
                      <td className="py-3.5 px-5 font-semibold text-[#151415] whitespace-nowrap">
                        {msToSeconds(ms)}s{" "}
                        <span className="text-[11.5px] font-normal text-neutral-400">
                          ({ms} ms)
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        {ok ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Resuelta
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11.5px] font-semibold text-red-700">
                            <XCircle className="h-3 w-3" />
                            {row.errorCode ? `Error (${row.errorCode})` : "Con error"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <AdminPagination
          page={safePage}
          pageSize={pageSize}
          total={totalFiltered}
          loading={loading || refreshing}
          onPageChange={(nextPage) =>
            updateParams({ page: nextPage <= 1 ? null : String(nextPage) })
          }
        />
      </div>
    </div>
  );
}
