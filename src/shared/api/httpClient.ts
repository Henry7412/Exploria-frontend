import { requireApiUrl } from "@/shared/config/env";
import { getActiveLocale } from "@/shared/i18n";
import { ApiError } from "@/shared/lib/errors";
import {
  clearSessionStorage,
  getAccessToken,
  getRefreshToken,
  isJwtExpired,
  setSessionTokens,
} from "@/shared/lib/storage";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type HttpRequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  auth?: boolean;
  cache?: RequestCache;
  errorMessage?: string;
};

export type HttpResult<T> = {
  data: T | undefined;
  message?: string;
  raw: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractMessageField(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) {
    return value.trim();
  }

  if (Array.isArray(value)) {
    const first = value.find((item): item is string => typeof item === "string" && item.trim().length > 0);
    if (first) return first.trim();
  }

  return null;
}

export function extractBackendMessage(json: unknown): string | null {
  if (!isRecord(json)) return null;

  if (isRecord(json.data)) {
    const nested = extractMessageField(json.data.message);
    if (nested) return nested;
  }

  return extractMessageField(json.message);
}

/**
 * Normaliza respuestas del backend en cualquiera de sus formatos:
 * - { data: { message, data: T } }
 * - { message, data: T }
 * - T plano
 */
export function unwrapApiResponse<T>(json: unknown): { message?: string; data?: T } {
  if (json === null || json === undefined) return {};

  if (!isRecord(json)) {
    return { data: json as T };
  }

  const topMessage = typeof json.message === "string" ? json.message : undefined;

  if ("data" in json) {
    const first = json.data;

    if (isRecord(first) && "data" in first) {
      const innerMessage = typeof first.message === "string" ? first.message : topMessage;
      return {
        message: innerMessage,
        data: first.data as T,
      };
    }

    return {
      message: topMessage,
      data: first as T,
    };
  }

  return {
    message: topMessage,
    data: json as T,
  };
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined | null>
): string {
  const baseUrl = requireApiUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }

  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

/**
 * Renovación silenciosa "single-flight": si varias peticiones detectan el token
 * vencido a la vez, todas esperan la misma llamada a /auth/refresh.
 */
let refreshInFlight: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken || isJwtExpired(refreshToken, 0)) {
    clearSessionStorage();
    return null;
  }

  try {
    const res = await fetch(buildUrl("/api/v1/auth/refresh"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": getActiveLocale(),
      },
      body: JSON.stringify({ refreshToken }),
    });

    const raw: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      // 401/403: el refresh token fue revocado o rotado -> cerrar sesión.
      if (res.status === 401 || res.status === 403 || res.status === 400) {
        clearSessionStorage();
      }
      return null;
    }

    const { data } = unwrapApiResponse<{ accessToken?: string; refreshToken?: string }>(raw);
    if (!data?.accessToken) {
      clearSessionStorage();
      return null;
    }

    setSessionTokens(data.accessToken, data.refreshToken);
    return data.accessToken;
  } catch {
    // Error de red: no cerramos sesión, se reintentará en la próxima petición.
    return null;
  }
}

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

/** Obtiene un access token vigente, renovándolo si hace falta. */
async function resolveAccessToken(): Promise<string | null> {
  const token = getAccessToken();
  if (token && !isJwtExpired(token)) return token;

  if (getRefreshToken()) return refreshAccessToken();

  if (token) {
    // Token antiguo vencido sin refresh token: limpiar la sesión fantasma.
    clearSessionStorage();
  }
  return null;
}

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {}
): Promise<HttpResult<T>> {
  const { method = "GET", body, query, headers = {}, auth = false, cache, errorMessage } = options;

  const url = buildUrl(path, query);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const baseHeaders: Record<string, string> = {
    "Accept-Language": getActiveLocale(),
    ...headers,
  };

  if (!isFormData && body !== undefined && !baseHeaders["Content-Type"]) {
    baseHeaders["Content-Type"] = "application/json";
  }

  const send = (token: string | null) => {
    const requestHeaders = { ...baseHeaders };
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
    return fetch(url, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      cache,
    });
  };

  const token = auth ? await resolveAccessToken() : null;
  let res = await send(token);

  // El backend rechazó el token: intentar renovar una sola vez y reintentar.
  if (auth && token && res.status === 401) {
    const renewed = await refreshAccessToken();
    if (renewed) {
      res = await send(renewed);
    } else if (!getRefreshToken()) {
      clearSessionStorage();
    }
  }

  const raw: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      extractBackendMessage(raw) ?? errorMessage ?? `Error en la solicitud (${res.status})`;
    throw new ApiError(msg, res.status, raw);
  }

  const { data, message } = unwrapApiResponse<T>(raw);
  return { data, message, raw };
}
