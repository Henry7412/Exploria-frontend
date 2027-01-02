import { NextRequest, NextResponse } from "next/server";
import {
  callBackendAuth,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
} from "@/features/auth/server/authCookies.server";

export async function POST(request: NextRequest) {
  const refreshCookie = request.cookies.get(REFRESH_COOKIE_NAME)?.value ?? null;

  if (refreshCookie) {
    await callBackendAuth<{ ok: boolean }>("/api/v1/auth/logout", {
      method: "POST",
      body: { refreshToken: refreshCookie },
      acceptLanguage: request.headers.get("accept-language"),
    });
  }

  const response = NextResponse.json({ ok: true }, { status: 200 });
  clearAuthCookies(response);
  return response;
}
