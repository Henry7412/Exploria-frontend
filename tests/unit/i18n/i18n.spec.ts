import { describe, expect, it } from "vitest";
import {
  getLocalizedPlanName,
  interpolate,
  MESSAGES,
  normalizeLocale,
  resolveInitialLocale,
  resolveLocaleFromAcceptLanguage,
  SUPPORTED_LOCALES,
} from "@/shared/i18n";

function collectLeafKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
    return [prefix];
  }
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const next = prefix ? `${prefix}.${k}` : k;
    keys.push(...collectLeafKeys(v, next));
  }
  return keys.sort();
}

describe("i18n engine y diccionarios (es/en/pt/fr)", () => {
  it("mantiene paridad 100% de llaves en los 4 idiomas soportados", () => {
    const baseKeys = collectLeafKeys(MESSAGES.es);
    for (const locale of SUPPORTED_LOCALES) {
      expect(collectLeafKeys(MESSAGES[locale])).toEqual(baseKeys);
    }
  });

  it("normaliza códigos de idioma simples y regionales", () => {
    expect(normalizeLocale("en-US")).toBe("en");
    expect(normalizeLocale("pt_BR")).toBe("pt");
    expect(normalizeLocale("FR-CA")).toBe("fr");
    expect(normalizeLocale("de-DE")).toBe("es");
  });

  it("resuelve idioma desde cabecera Accept-Language y cookie NEXT_LOCALE", () => {
    expect(resolveLocaleFromAcceptLanguage("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(resolveLocaleFromAcceptLanguage("ja-JP,en-GB;q=0.7")).toBe("en");
    expect(resolveLocaleFromAcceptLanguage("de-DE,it;q=0.8")).toBe("es");

    expect(resolveInitialLocale("pt", "en-US")).toBe("pt");
    expect(resolveInitialLocale(undefined, "en-US,en;q=0.9")).toBe("en");
  });

  it("interpola variables y traduce nombres de planes en el idioma activo", () => {
    expect(interpolate("Hola {name}, tienes {count} créditos", { name: "Ana", count: 20 })).toBe(
      "Hola Ana, tienes 20 créditos"
    );
    expect(getLocalizedPlanName("PLAN_FREE", MESSAGES.en)).toBe("Free Plan");
    expect(getLocalizedPlanName("PLAN_MONTHLY", MESSAGES.fr)).toBe("Formule Mensuelle");
    expect(getLocalizedPlanName("PLAN_WEEKLY", MESSAGES.pt)).toBe("Plano Semanal");
  });
});
