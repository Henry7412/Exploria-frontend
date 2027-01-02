import { NextRequest, NextResponse } from "next/server";
import {
  callBackendAuth,
  decodeJwtPayloadServer,
  setAuthCookies,
  type ServerAuthUser,
} from "@/features/auth/server/authCookies.server";

type BackendLoginData = {
  accessToken: string;
  refreshToken?: string;
  user: ServerAuthUser;
};

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { message: "Solicitud de inicio de sesión inválida." },
      { status: 400 }
    );
  }

  const result = await callBackendAuth<BackendLoginData>("/api/v1/auth/sign-in", {
    method: "POST",
    body,
    acceptLanguage: request.headers.get("accept-language"),
  });

  if (!result.ok || !result.data?.accessToken) {
    return NextResponse.json(
      { message: result.message || "Credenciales incorrectas o usuario no encontrado." },
      { status: result.status || 401 }
    );
  }

  const jwtPayload = decodeJwtPayloadServer(result.data.accessToken);
  const jwtRole =
    jwtPayload?.role === "ADMIN" || jwtPayload?.role === "USER" ? jwtPayload.role : undefined;

  const user: ServerAuthUser = {
    username: result.data.user?.username ?? null,
    names: result.data.user?.names ?? "",
    lastNames: result.data.user?.lastNames ?? "",
    role: result.data.user?.role ?? jwtRole ?? "USER",
  };

  // El refreshToken nunca se expone al JavaScript del cliente: solo vive en cookie HttpOnly.
  const response = NextResponse.json(
    {
      data: {
        accessToken: result.data.accessToken,
        user,
      },
      message: result.message,
    },
    { status: 200 }
  );

  setAuthCookies(response, result.data.accessToken, result.data.refreshToken);
  return response;
}
