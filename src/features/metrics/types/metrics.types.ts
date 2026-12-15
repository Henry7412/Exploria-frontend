export type MetricsChannel = "web" | "whatsapp";

export type MetricsSummaryDTO = {
  count: number;
  resolvedCount: number;
  avgResponseTimeMs: number;
  fcrPercent: number;
};

export type MetricsQuery = {
  from?: string;
  to?: string;
  channel?: MetricsChannel;
};
