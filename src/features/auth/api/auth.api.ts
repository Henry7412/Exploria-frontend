import { extractBackendMessage, httpRequest, unwrapApiResponse } from "@/shared/api/httpClient";
import { getActiveLocale } from "@/shared/i18n";
import { ApiError } from "@/shared/lib/errors";
import type { StoredUser } from "@/shared/lib/storage";
import type {
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterUserResponse,
  ResetPasswordPayload,
} from "@/features/auth/types/auth.types";

export type SessionResponse = {
  authenticated: boolean;
  accessToken: string | null;
  user: StoredUser | null;
};

async function authBffRequest<T>(
  path: string,
  options: { method?: "GET" | "POST"; body?: unknown; errorMessage?: string } = {}
): Promise<{ data?: T; message?: string }> {
  const headers: Record<string, string> = {
    "Accept-Language": getActiveLocale(),
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(path, {
    method: options.method ?? "POST",
    credentials: "include",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const raw: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg =
      extractBackendMessage(raw) ?? options.errorMessage ?? `Error en la solicitud (${res.status})`;
    throw new ApiError(msg, res.status, raw);
  }

  return unwrapApiResponse<T>(raw);
}

export async function loginApi(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await authBffRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    body: payload,
    errorMessage: "Credenciales incorrectas o usuario no encontrado",
  });

  if (!data?.accessToken) {
    throw new Error("Respuesta inválida del servidor (sin token).");
  }

  return data;
}

export async function registerApi(payload: RegisterPayload) {
  const { message, data } = await authBffRequest<RegisterUserResponse>("/api/auth/register", {
    method: "POST",
    body: payload,
    errorMessage: "No se pudo registrar. Intenta nuevamente.",
  });

  return {
    message: message || "Registro exitoso.",
    data,
  };
}

export async function fetchSessionApi(): Promise<SessionResponse> {
  try {
    const res = await fetch("/api/auth/session", {
      method: "GET",
      credentials: "include",
      headers: { "Accept-Language": getActiveLocale() },
      cache: "no-store",
    });

    if (!res.ok) {
      return { authenticated: false, accessToken: null, user: null };
    }

    const raw = (await res.json().catch(() => null)) as SessionResponse | null;
    if (!raw?.authenticated || !raw.accessToken || !raw.user) {
      return { authenticated: false, accessToken: null, user: null };
    }

    return raw;
  } catch {
    return { authenticated: false, accessToken: null, user: null };
  }
}

export async function forgotPasswordApi(payload: ForgotPasswordPayload) {
  const { message, data } = await httpRequest<{ ok: boolean }>("/api/v1/auth/forgot-password", {
    method: "POST",
    body: payload,
    errorMessage: "No se pudo enviar el correo de recuperación.",
  });

  return { message, data };
}

export async function resetPasswordApi(payload: ResetPasswordPayload) {
  const { message, data } = await httpRequest<{ ok: boolean }>("/api/v1/auth/reset-password", {
    method: "POST",
    body: payload,
    errorMessage: "Token inválido o expirado.",
  });

  return { message, data };
}

/** Revoca la cookie HttpOnly en el servidor y Redis. Nunca lanza: el cierre local no se bloquea. */
export async function logoutApi(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: { "Accept-Language": getActiveLocale() },
    });
  } catch {
    // ignorar: la sesión local se limpia igualmente
  }
}
