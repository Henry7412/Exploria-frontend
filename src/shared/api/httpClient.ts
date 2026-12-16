import { requireApiUrl } from "@/shared/config/env";
import { ApiError } from "@/shared/lib/errors";
import { getAccessToken } from "@/shared/lib/storage";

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

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {}
): Promise<HttpResult<T>> {
  const { method = "GET", body, query, headers = {}, auth = false, cache, errorMessage } = options;

  const url = buildUrl(path, query);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders: Record<string, string> = { ...headers };

  if (!isFormData && body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(url, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    cache,
  });

  const raw: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      extractBackendMessage(raw) ?? errorMessage ?? `Error en la solicitud (${res.status})`;
    throw new ApiError(msg, res.status, raw);
  }

  const { data, message } = unwrapApiResponse<T>(raw);
  return { data, message, raw };
}
