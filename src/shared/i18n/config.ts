export const SUPPORTED_LOCALES = ["es", "en", "pt", "fr"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "es";
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_STORAGE_KEY = "exploria:locale";

export const LOCALE_META: Record<
  Locale,
  { code: string; label: string; bcp47: string }
> = {
  es: { code: "ES", label: "Español", bcp47: "es-PE" },
  en: { code: "EN", label: "English", bcp47: "en-US" },
  pt: { code: "PT", label: "Português", bcp47: "pt-BR" },
  fr: { code: "FR", label: "Français", bcp47: "fr-FR" },
};

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function normalizeLocale(
  raw?: string | null,
  fallback: Locale = DEFAULT_LOCALE
): Locale {
  if (!raw || typeof raw !== "string") return fallback;
  const primary = raw.trim().toLowerCase().split(/[-_,;\s]/)[0];
  return isSupportedLocale(primary) ? primary : fallback;
}

export function resolveLocaleFromAcceptLanguage(
  acceptLanguage?: string | null,
  fallback: Locale = DEFAULT_LOCALE
): Locale {
  if (!acceptLanguage) return fallback;
  const candidates = acceptLanguage.split(",");
  for (const candidate of candidates) {
    const langTag = candidate.split(";")[0]?.trim();
    if (!langTag) continue;
    const primary = langTag.toLowerCase().split("-")[0];
    if (isSupportedLocale(primary)) return primary;
  }
  return fallback;
}

export function resolveInitialLocale(
  cookieLocale?: string | null,
  acceptLanguage?: string | null
): Locale {
  if (cookieLocale && isSupportedLocale(cookieLocale.trim().toLowerCase())) {
    return cookieLocale.trim().toLowerCase() as Locale;
  }
  return resolveLocaleFromAcceptLanguage(acceptLanguage, DEFAULT_LOCALE);
}

function readLocaleCookie(): Locale | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie ? document.cookie.split(";") : [];
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === LOCALE_COOKIE) {
      const value = decodeURIComponent(rest.join("=")).trim().toLowerCase();
      if (isSupportedLocale(value)) return value;
    }
  }
  return null;
}

export function getPersistedLocale(): Locale | null {
  if (typeof window === "undefined") return null;

  const fromCookie = readLocaleCookie();
  if (fromCookie) return fromCookie;

  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && isSupportedLocale(stored)) return stored;
  } catch {
    // Ignore storage read errors in restricted contexts.
  }

  return null;
}

export function getActiveLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;

  const persisted = getPersistedLocale();
  if (persisted) return persisted;

  const docLang = document.documentElement?.lang;
  if (docLang) {
    const normalized = normalizeLocale(docLang, DEFAULT_LOCALE);
    if (isSupportedLocale(normalized)) return normalized;
  }

  return DEFAULT_LOCALE;
}

export function persistLocale(locale: Locale): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage write errors.
  }

  try {
    document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie write errors.
  }
}
