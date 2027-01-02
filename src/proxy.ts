import { NextResponse, type NextRequest } from "next/server";

const ACCESS_COOKIE_NAME = "exploria_access";
const REFRESH_COOKIE_NAME = "exploria_refresh";

function decodeJwtPayloadEdge(
  token: string | undefined
): { role?: string; exp?: number } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    return JSON.parse(atob(padded)) as { role?: string; exp?: number };
  } catch {
    return null;
  }
}

function isTokenUnexpired(payload: { exp?: number } | null): boolean {
  if (!payload || typeof payload.exp !== "number") return false;
  return Date.now() < payload.exp * 1000;
}

/**
 * Next.js 16 Proxy (autorización de vistas en el borde del servidor):
 * protege /admin/* antes de renderizar o entregar la página al navegador.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const accessToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
    const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

    const accessPayload = decodeJwtPayloadEdge(accessToken);
    const refreshPayload = decodeJwtPayloadEdge(refreshToken);
    const hasValidAccess = isTokenUnexpired(accessPayload);
    const hasValidRefresh = isTokenUnexpired(refreshPayload);

    if (!hasValidAccess && !hasValidRefresh) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${search}`);
      return NextResponse.redirect(loginUrl);
    }

    if (hasValidAccess && accessPayload?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
