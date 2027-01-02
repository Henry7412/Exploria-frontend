import { NextRequest, NextResponse } from "next/server";
import {
  callBackendAuth,
  clearAuthCookies,
  isJwtExpiredServer,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
} from "@/features/auth/server/authCookies.server";

type RefreshPayload = {
  accessToken?: string;
  refreshToken?: string;
};

export async function POST(request: NextRequest) {
  const refreshCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value ?? null;
  if (!refreshCookie || isJwtExpiredServer(refreshCookie, 0)) {
    const expired = NextResponse.json(
      { message: "La sesión ha expirado." },
      { status: 401 }
    );
    clearAuthCookies(expired);
    return expired;
  }

  const refreshed = await callBackendAuth<RefreshPayload>("/api/v1/auth/refresh", {
    method: "POST",
    body: { refreshToken: refreshCookie },
    acceptLanguage: request.headers.get("accept-language"),
  });

  if (!refreshed.ok || !refreshed.data?.accessToken) {
    const failed = NextResponse.json(
      { message: refreshed.message || "No se pudo renovar la sesión." },
      { status: refreshed.status === 502 ? 502 : 401 }
    );
    if (refreshed.status === 401 || refreshed.status === 403 || refreshed.status === 400) {
      clearAuthCookies(failed);
    }
    return failed;
  }

  const response = NextResponse.json(
    { data: { accessToken: refreshed.data.accessToken } },
    { status: 200 }
  );
  setAuthCookies(response, refreshed.data.accessToken, refreshed.data.refreshToken);
  return response;
}
