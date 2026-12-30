const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "user";
const DEVICE_ID_KEY = "deviceId";

/** Evento emitido cuando la sesión cambia en esta pestaña (login, refresh, logout). */
export const AUTH_CHANGED_EVENT = "exploria:auth-changed";

export type StoredUser = {
  username?: string | null;
  names: string;
  lastNames?: string;
  role?: "USER" | "ADMIN";
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function notifyAuthChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function getAccessToken(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(ACCESS_TOKEN_KEY) || sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (!isBrowser()) return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setSessionStorage(
  token: string,
  user: StoredUser,
  refreshToken?: string | null
): void {
  if (!isBrowser()) return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
  notifyAuthChanged();
}

/** Actualiza solo los tokens (renovación silenciosa), conservando el usuario guardado. */
export function setSessionTokens(token: string, refreshToken?: string | null): void {
  if (!isBrowser()) return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  notifyAuthChanged();
}

export function clearSessionStorage(): void {
  if (!isBrowser()) return;
  const hadSession = Boolean(
    localStorage.getItem(ACCESS_TOKEN_KEY) ||
      sessionStorage.getItem(ACCESS_TOKEN_KEY) ||
      localStorage.getItem(REFRESH_TOKEN_KEY) ||
      localStorage.getItem(USER_KEY)
  );
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  if (hadSession) notifyAuthChanged();
}

export function getStoredUser(): StoredUser | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

/** Decodifica el payload del JWT, o null si no es legible. */
function decodeJwtPayload(token: string | null | undefined): Record<string, unknown> | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    return JSON.parse(atob(padded)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Devuelve el rol presente en el JWT, si existe. */
export function getJwtRole(token: string | null | undefined): "USER" | "ADMIN" | null {
  const payload = decodeJwtPayload(token);
  if (payload?.role === "ADMIN" || payload?.role === "USER") {
    return payload.role;
  }
  return null;
}

/** Devuelve el instante de expiración (`exp`) del JWT en ms, o null si no se puede leer. */
export function getJwtExpirationMs(token: string | null | undefined): number | null {
  const payload = decodeJwtPayload(token);
  return typeof payload?.exp === "number" ? payload.exp * 1000 : null;
}

/**
 * Indica si el JWT está vencido (con un margen de seguridad).
 * Un token ilegible se considera vencido.
 */
export function isJwtExpired(token: string | null | undefined, skewMs = 30_000): boolean {
  const exp = getJwtExpirationMs(token);
  if (exp === null) return true;
  return Date.now() + skewMs >= exp;
}

/** Hay sesión válida si el access token sigue vigente o el refresh token permite renovarlo. */
export function hasValidSession(): boolean {
  const access = getAccessToken();
  const refresh = getRefreshToken();
  return (Boolean(access) && !isJwtExpired(access, 0)) || (Boolean(refresh) && !isJwtExpired(refresh, 0));
}

export function getOrCreateDeviceId(): string {
  if (!isBrowser()) return "server";

  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id || !id.trim()) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev_${Date.now()}_${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(DEVICE_ID_KEY, id);
  }

  return id;
}
