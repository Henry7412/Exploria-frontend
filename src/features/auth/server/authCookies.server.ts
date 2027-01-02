import "server-only";

import type { NextResponse } from "next/server";
import { env } from "@/shared/config/env";
import { extractBackendMessage, unwrapApiResponse } from "@/shared/api/httpClient";

export const ACCESS_COOKIE_NAME = "exploria_access";
export const REFRESH_COOKIE_NAME = "exploria_refresh";

export type ServerAuthUser = {
  id?: string;
  username?: string | null;
  names: string;
  lastNames?: string;
  role?: "USER" | "ADMIN";
};

function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

/**
 * Emite cookies HttpOnly de tipo Session (sin maxAge ni expires):
 * caducan automáticamente al cerrar el navegador o al cerrar sesión.
 */
export function setAuthCookies(
  response: NextResponse,
  accessToken?: string | null,
  refreshToken?: string | null
): void {
  const options = sessionCookieOptions();
  if (accessToken) {
    response.cookies.set(ACCESS_COOKIE_NAME, accessToken, options);
  }
  if (refreshToken) {
    response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, options);
  }
}

export function clearAuthCookies(response: NextResponse): void {
  const options = { ...sessionCookieOptions(), maxAge: 0 };
  response.cookies.set(ACCESS_COOKIE_NAME, "", options);
  response.cookies.set(REFRESH_COOKIE_NAME, "", options);
}

export function decodeJwtPayloadServer(
  token: string | null | undefined
): Record<string, unknown> | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function isJwtExpiredServer(
  token: string | null | undefined,
  skewMs = 15_000
): boolean {
  const payload = decodeJwtPayloadServer(token);
  if (!payload || typeof payload.exp !== "number") return true;
  return Date.now() + skewMs >= payload.exp * 1000;
}

export async function callBackendAuth<T>(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    accessToken?: string | null;
    acceptLanguage?: string | null;
  } = {}
): Promise<{ ok: boolean; status: number; data?: T; message?: string }> {
  const baseUrl = env.apiUrl;
  if (!baseUrl) {
    return {
      ok: false,
      status: 500,
      message: "NEXT_PUBLIC_API_URL no está configurado en el servidor.",
    };
  }

  const headers: Record<string, string> = {
    "Accept-Language": options.acceptLanguage || "es",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? "POST",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const raw: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: extractBackendMessage(raw) ?? `Error en la solicitud (${res.status})`,
      };
    }

    const { data, message } = unwrapApiResponse<T>(raw);
    return { ok: true, status: res.status, data, message };
  } catch {
    return {
      ok: false,
      status: 502,
      message: "No se pudo conectar con el servidor de autenticación.",
    };
  }
}
