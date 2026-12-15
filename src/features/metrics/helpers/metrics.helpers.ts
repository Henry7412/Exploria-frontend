export function msToSeconds(ms: number): string {
  const s = ms / 1000;
  if (!Number.isFinite(s)) return "0.00";
  return s.toFixed(2);
}

export function toIsoStartOfDay(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00`).toISOString();
}

export function toIsoEndOfDay(dateStr: string): string {
  return new Date(`${dateStr}T23:59:59.999`).toISOString();
}
