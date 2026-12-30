import { httpRequest } from "@/shared/api/httpClient";
import type {
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterUserResponse,
  ResetPasswordPayload,
} from "@/features/auth/types/auth.types";

export async function loginApi(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await httpRequest<LoginResponse>("/api/v1/auth/sign-in", {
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
  const { message, data } = await httpRequest<RegisterUserResponse>("/api/v1/auth/register", {
    method: "POST",
    body: payload,
    errorMessage: "No se pudo registrar. Intenta nuevamente.",
  });

  return {
    message: message || "✅ Registro exitoso.",
    data,
  };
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

/** Revoca el refresh token en el servidor. Nunca lanza: el cierre local no debe bloquearse. */
export async function logoutApi(refreshToken: string | null): Promise<void> {
  if (!refreshToken) return;
  try {
    await httpRequest<{ ok: boolean }>("/api/v1/auth/logout", {
      method: "POST",
      body: { refreshToken },
    });
  } catch {
    // ignorar: la sesión local se limpia igualmente
  }
}
