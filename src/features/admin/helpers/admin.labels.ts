const PLAN_LABELS: Record<string, string> = {
  PLAN_FREE: "Plan Gratuito",
  PLAN_WEEKLY: "Plan Semanal",
  PLAN_MONTHLY: "Plan Mensual",
  PLAN_ANNUAL: "Plan Anual",
  PLAN_YEARLY: "Plan Anual",
};

const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  IN_COMING: "Por iniciar",
  ACTIVE: "Activa",
  PAUSED: "Pausada",
  EXPIRED: "Expirada",
  CANCELED: "Cancelada",
  CANCELLED: "Cancelada",
  PENDING: "Pendiente",
};

const PACKAGE_LABELS: Record<string, string> = {
  BACKPACKER: "Backpacker",
  EXPLORER: "Explorer",
  ADVENTURE: "Adventure",
  EXPEDITION: "Expedition",
  DAY_TRIP: "Day Trip",
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador",
  USER: "Usuario",
};

const COIN_SYMBOLS: Record<string, string> = {
  PEN: "S/",
  USD: "US$",
  EUR: "€",
};

function toTitleCase(raw: string): string {
  return raw
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatPlanLabel(raw?: string | null): string {
  if (!raw) return "Plan";
  const key = raw.trim().toUpperCase();
  if (PLAN_LABELS[key]) return PLAN_LABELS[key];
  return toTitleCase(raw);
}

export function formatSubscriptionStatus(raw?: string | null): string {
  if (!raw) return "";
  const key = raw.trim().toUpperCase();
  if (SUBSCRIPTION_STATUS_LABELS[key]) return SUBSCRIPTION_STATUS_LABELS[key];
  return toTitleCase(raw);
}

export function formatPackageLabel(raw?: string | null): string {
  if (!raw) return "Paquete";
  const key = raw.trim().toUpperCase();
  if (PACKAGE_LABELS[key]) return PACKAGE_LABELS[key];
  // Si el nombre ya viene en formato legible con minúsculas, lo respetamos tal cual
  if (raw !== raw.toUpperCase() && !raw.includes("_")) {
    return raw.trim();
  }
  return toTitleCase(raw);
}

export function formatRoleLabel(role?: string | null): string {
  if (!role) return "Usuario";
  const key = role.trim().toUpperCase();
  return ROLE_LABELS[key] ?? toTitleCase(role);
}

export function formatCurrencyAmount(amount: number, coin?: string | null): string {
  if (!amount || amount <= 0) return "Gratis";
  const symbol = COIN_SYMBOLS[String(coin ?? "PEN").toUpperCase()] ?? String(coin ?? "S/");
  return `${symbol} ${amount}`;
}
