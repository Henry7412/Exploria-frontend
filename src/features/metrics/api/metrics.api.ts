import { httpRequest } from "@/shared/api/httpClient";
import { toIsoEndOfDay, toIsoStartOfDay } from "@/features/metrics/helpers/metrics.helpers";
import type { MetricsQuery, MetricsSummaryDTO } from "@/features/metrics/types/metrics.types";

export async function getMetricsSummary(params: MetricsQuery): Promise<MetricsSummaryDTO> {
  const { data } = await httpRequest<MetricsSummaryDTO>("/api/v1/landing/chat/metrics/summary", {
    method: "GET",
    auth: true,
    cache: "no-store",
    query: {
      from: params.from ? toIsoStartOfDay(params.from) : undefined,
      to: params.to ? toIsoEndOfDay(params.to) : undefined,
      channel: params.channel,
    },
    errorMessage: "No se pudo obtener el resumen de métricas",
  });

  if (!data) {
    throw new Error("Respuesta inválida del servidor");
  }

  return {
    count: Number(data.count ?? 0),
    resolvedCount: Number(data.resolvedCount ?? 0),
    avgResponseTimeMs: Number(data.avgResponseTimeMs ?? 0),
    fcrPercent: Number(data.fcrPercent ?? 0),
  };
}
