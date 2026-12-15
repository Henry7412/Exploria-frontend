"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth";
import { getErrorMessage } from "@/shared/lib/errors";
import { getMetricsSummary } from "@/features/metrics/api/metrics.api";
import { msToSeconds } from "@/features/metrics/helpers/metrics.helpers";
import type { MetricsChannel, MetricsSummaryDTO } from "@/features/metrics/types/metrics.types";
import Gauge from "./Gauge";
import KpiCard from "./KpiCard";
import { GaugeSkeleton, KpiCardSkeleton } from "./MetricsSkeleton";

export default function MetricsDashboard() {
  const { isAuthenticated } = useAuth();

  const [channel, setChannel] = useState<MetricsChannel>("web");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [summary, setSummary] = useState<MetricsSummaryDTO | null>(null);

  const loadSummary = useCallback(
    async (filters: { from?: string; to?: string; channel: MetricsChannel }) => {
      if (!isAuthenticated) {
        setError("Debes iniciar sesión para ver las métricas.");
        setSummary(null);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await getMetricsSummary(filters);
        setSummary(result);
      } catch (e: unknown) {
        setError(getErrorMessage(e, "Error desconocido"));
        setSummary(null);
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    void loadSummary({ channel: "web" });
  }, [loadSummary]);

  const handleRefresh = () => {
    void loadSummary({
      from: from || undefined,
      to: to || undefined,
      channel,
    });
  };

  const tmrSeconds = summary ? msToSeconds(summary.avgResponseTimeMs) : "0.00";

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-[#151415]">Dashboard de Métricas</h1>
          <p className="text-sm text-neutral-600">
            Indicadores operativos del chatbot (TMR / FCR) en tiempo real.
          </p>
        </div>

        {/* Filtros */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200 bg-[#F8F8F8] p-4 md:grid-cols-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-neutral-700">Canal</label>
            <select
              className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm"
              value={channel}
              onChange={(e) => setChannel(e.target.value as MetricsChannel)}
            >
              <option value="web">Web</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-neutral-700">Desde</label>
            <input
              type="date"
              className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-neutral-700">Hasta</label>
            <input
              type="date"
              className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="h-10 w-full rounded-xl bg-[#FE6E3C] px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              {loading ? "Cargando..." : "Actualizar"}
            </button>
          </div>

          {error ? (
            <div className="md:col-span-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}
        </div>

        {/* Cards KPI */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => <KpiCardSkeleton key={idx} />)
          ) : (
            <>
              <KpiCard
                title="Interacciones"
                value={summary?.count ?? 0}
                subtitle="Total registrado"
              />
              <KpiCard
                title="TMR promedio"
                value={`${tmrSeconds}s`}
                subtitle={`${summary?.avgResponseTimeMs ?? 0} ms`}
              />
              <KpiCard
                title="Resueltas"
                value={summary?.resolvedCount ?? 0}
                subtitle="resolved = true"
              />
              <KpiCard
                title="FCR"
                value={`${summary?.fcrPercent ?? 0}%`}
                subtitle="First Contact Resolution"
              />
            </>
          )}
        </div>

        {/* Panel visual */}
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-base font-semibold text-[#151415]">Resumen</div>
              <div className="text-xs text-neutral-600">
                Canal: <span className="font-semibold">{channel}</span>
                {from ? ` · Desde: ${from}` : ""}
                {to ? ` · Hasta: ${to}` : ""}
              </div>
            </div>

            <div className="rounded-xl bg-[#F8F8F8] px-3 py-2 text-xs text-neutral-700">
              Datos desde /metrics/summary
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
                  label="FCR"
                  percent={Number(summary?.fcrPercent ?? 0)}
                  hint="Porcentaje de consultas resueltas en el primer contacto."
                />
                <Gauge
                  label="TMR"
                  percent={Math.min(
                    100,
                    Math.round(((summary?.avgResponseTimeMs ?? 0) / 15000) * 100)
                  )}
                  hint="Indicador visual del tiempo medio (escala 0–15s)."
                  valueRight={`${tmrSeconds}s`}
                />
              </>
            )}
          </div>

          <div className="mt-5 text-xs text-neutral-500">
            * Esta vista cumple HU26 (dashboard). Los KPIs provienen del backend y se pueden auditar
            en MongoDB.
          </div>
        </div>
      </div>
    </div>
  );
}
