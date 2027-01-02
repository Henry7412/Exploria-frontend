import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE_NAME,
  callBackendAuth,
  clearAuthCookies,
  isJwtExpiredServer,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
  type ServerAuthUser,
} from "@/features/auth/server/authCookies.server";

type RefreshPayload = {
  accessToken?: string;
  refreshToken?: string;
};

export async function GET(request: NextRequest) {
  const accessCookie = request.cookies.get(ACCESS_COOKIE_NAME)?.value ?? null;
  const refreshCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value ?? null;
  const acceptLanguage = request.headers.get("accept-language");

  if (!accessCookie && !refreshCookie) {
    return NextResponse.json(
      { authenticated: false, accessToken: null, user: null },
      { status: 200 }
    );
  }

  // 1. Si el access token sigue vigente, verificar perfil en backend (/auth/me)
  if (accessCookie && !isJwtExpiredServer(accessCookie)) {
    const me = await callBackendAuth<ServerAuthUser>("/api/v1/auth/me", {
      method: "GET",
      accessToken: accessCookie,
      acceptLanguage,
    });

    if (me.ok && me.data) {
      return NextResponse.json(
        {
          authenticated: true,
          accessToken: accessCookie,
          user: {
            username: me.data.username ?? null,
            names: me.data.names,
            lastNames: me.data.lastNames,
            role: me.data.role ?? "USER",
          },
        },
        { status: 200 }
      );
    }
  }

  // 2. Si el access expiró o fue rechazado, rotar usando la cookie HttpOnly refresh
  if (refreshCookie && !isJwtExpiredServer(refreshCookie, 0)) {
    const refreshed = await callBackendAuth<RefreshPayload>("/api/v1/auth/refresh", {
      method: "POST",
      body: { refreshToken: refreshCookie },
      acceptLanguage,
    });

    if (refreshed.ok && refreshed.data?.accessToken) {
      const me = await callBackendAuth<ServerAuthUser>("/api/v1/auth/me", {
        method: "GET",
        accessToken: refreshed.data.accessToken,
        acceptLanguage,
      });

      if (me.ok && me.data) {
        const response = NextResponse.json(
          {
            authenticated: true,
            accessToken: refreshed.data.accessToken,
            user: {
              username: me.data.username ?? null,
              names: me.data.names,
              lastNames: me.data.lastNames,
              role: me.data.role ?? "USER",
            },
          },
          { status: 200 }
        );
        setAuthCookies(response, refreshed.data.accessToken, refreshed.data.refreshToken);
        return response;
      }
    }
  }

  const unauthenticated = NextResponse.json(
    { authenticated: false, accessToken: null, user: null },
    { status: 200 }
  );
  clearAuthCookies(unauthenticated);
  return unauthenticated;
}
