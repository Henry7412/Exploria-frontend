import { NextRequest, NextResponse } from "next/server";
import {
  callBackendAuth,
  decodeJwtPayloadServer,
  setAuthCookies,
} from "@/features/auth/server/authCookies.server";

type BackendRegisterData = {
  id: string;
  username?: string | null;
  names: string;
  lastNames: string;
  email: string;
  welcomeCredits?: number;
  accessToken?: string;
  refreshToken?: string;
};

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { message: "Solicitud de registro inválida." },
      { status: 400 }
    );
  }

  const result = await callBackendAuth<BackendRegisterData>("/api/v1/auth/register", {
    method: "POST",
    body,
    acceptLanguage: request.headers.get("accept-language"),
  });

  if (!result.ok || !result.data) {
    return NextResponse.json(
      { message: result.message || "No se pudo registrar. Intenta nuevamente." },
      { status: result.status || 400 }
    );
  }

  const jwtPayload = decodeJwtPayloadServer(result.data.accessToken);
  const role =
    jwtPayload?.role === "ADMIN" || jwtPayload?.role === "USER" ? jwtPayload.role : "USER";

  const response = NextResponse.json(
    {
      message: result.message || "Registro exitoso.",
      data: {
        id: result.data.id,
        username: result.data.username ?? null,
        names: result.data.names,
        lastNames: result.data.lastNames,
        email: result.data.email,
        welcomeCredits: result.data.welcomeCredits,
        accessToken: result.data.accessToken,
        role,
      },
    },
    { status: 201 }
  );

  if (result.data.accessToken) {
    setAuthCookies(response, result.data.accessToken, result.data.refreshToken);
  }

  return response;
}
