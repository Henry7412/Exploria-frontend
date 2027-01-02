import es from "./locales/es.json";
import en from "./locales/en.json";
import pt from "./locales/pt.json";
import fr from "./locales/fr.json";
import type { Locale } from "./config";

export type Messages = typeof es;

export const MESSAGES: Record<Locale, Messages> = {
  es,
  en,
  pt,
  fr,
};

export function interpolate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = vars[key];
    return value !== undefined && value !== null ? String(value) : `{${key}}`;
  });
}

export function getLocalizedPlanName(
  planName: string | undefined | null,
  messages: Messages,
  fallback?: string
): string {
  if (!planName) return fallback ?? messages.plans.names.PLAN_FREE;
  const map = messages.plans.names as Record<string, string>;
  return map[planName] ?? fallback ?? planName;
}
