"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  getPersistedLocale,
  isSupportedLocale,
  LOCALE_META,
  normalizeLocale,
  persistLocale,
  type Locale,
} from "./config";
import { interpolate, MESSAGES, type Messages } from "./messages";

type I18nContextValue = {
  locale: Locale;
  bcp47: string;
  messages: Messages;
  setLocale: (next: Locale) => void;
  format: (template: string, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    if (!isSupportedLocale(next)) return;
    persistLocale(next);
    setLocaleState(next);
  }, []);

  // Resuelve el idioma real del visitante en cliente sin bloquear SSG/PPR en RootLayout
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const paramLang = params.get("lang")?.trim().toLowerCase();
    if (paramLang && isSupportedLocale(paramLang)) {
      persistLocale(paramLang);
      if (paramLang !== initialLocale) {
        queueMicrotask(() => setLocaleState(paramLang));
      }
      return;
    }

    const persisted = getPersistedLocale();
    if (persisted) {
      if (persisted !== initialLocale) {
        queueMicrotask(() => setLocaleState(persisted));
      }
      return;
    }

    const browserLang = normalizeLocale(window.navigator.language, DEFAULT_LOCALE);
    if (browserLang !== initialLocale) {
      persistLocale(browserLang);
      queueMicrotask(() => setLocaleState(browserLang));
    }
  }, [initialLocale]);

  // Sincroniza <html lang> y cookie/localStorage; solo actualiza title/description en la portada
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;
    persistLocale(locale);

    if (typeof window !== "undefined" && window.location.pathname === "/") {
      const meta = MESSAGES[locale].meta;
      document.title = meta.title;
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) {
        descEl.setAttribute("content", meta.description);
      }
    }
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      bcp47: LOCALE_META[locale].bcp47,
      messages: MESSAGES[locale],
      setLocale,
      format: interpolate,
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      locale: DEFAULT_LOCALE,
      bcp47: LOCALE_META[DEFAULT_LOCALE].bcp47,
      messages: MESSAGES[DEFAULT_LOCALE],
      setLocale: () => {},
      format: interpolate,
    };
  }
  return ctx;
}
