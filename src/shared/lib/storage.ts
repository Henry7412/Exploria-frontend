const LEGACY_ACCESS_KEY = "accessToken";
const LEGACY_REFRESH_KEY = "refreshToken";
const LEGACY_USER_KEY = "user";
const DEVICE_ID_KEY = "deviceId";
const TAB_AUTH_MARKER_KEY = "exploria:tab-auth";

/** Evento emitido cuando la sesión en memoria cambia en esta pestaña. */
export const AUTH_CHANGED_EVENT = "exploria:auth-changed";
export const AUTH_BROADCAST_CHANNEL = "exploria-auth";

export type StoredUser = {
  username?: string | null;
  names: string;
  lastNames?: string;
  role?: "USER" | "ADMIN";
};

/**
 * Tokens y datos de sesión viven exclusivamente en memoria RAM (nunca en localStorage)
 * respaldados por cookies HttpOnly de tipo Session administradas en servidor.
 */
let memoryAccessToken: string | null = null;
let memoryUser: StoredUser | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function notifyAuthChanged(): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

/** Elimina cualquier resto antiguo de tokens en localStorage/sessionStorage. */
export function purgeLegacyWebStorage(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(LEGACY_ACCESS_KEY);
    localStorage.removeItem(LEGACY_REFRESH_KEY);
    localStorage.removeItem(LEGACY_USER_KEY);
    sessionStorage.removeItem(LEGACY_ACCESS_KEY);
    sessionStorage.removeItem(LEGACY_REFRESH_KEY);
    sessionStorage.removeItem(LEGACY_USER_KEY);
  } catch {
    // Ignorar en contextos restringidos
  }
}

export function markTabAuthenticated(): void {
  if (!isBrowser()) return;
  try {
    sessionStorage.setItem(TAB_AUTH_MARKER_KEY, "1");
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function clearTabAuthenticated(): void {
  if (!isBrowser()) return;
  try {
    sessionStorage.removeItem(TAB_AUTH_MARKER_KEY);
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export function isTabAuthenticated(): boolean {
  if (!isBrowser()) return false;
  try {
    return sessionStorage.getItem(TAB_AUTH_MARKER_KEY) === "1";
  } catch {
    return false;
  }
}

export function getAccessToken(): string | null {
  return memoryAccessToken;
}

/** El refreshToken vive solo en cookie HttpOnly inaccesible para JavaScript. */
export function getRefreshToken(): string | null {
  return null;
}

export function setSessionStorage(token: string, user: StoredUser): void {
  memoryAccessToken = token;
  memoryUser = user;
  markTabAuthenticated();
  purgeLegacyWebStorage();
  notifyAuthChanged();
}

/** Actualiza solo el access token en RAM tras una renovación silenciosa por cookie HttpOnly. */
export function setSessionTokens(token: string): void {
  memoryAccessToken = token;
  markTabAuthenticated();
  notifyAuthChanged();
}

export function clearSessionStorage(): void {
  const hadSession = Boolean(memoryAccessToken || memoryUser);
  memoryAccessToken = null;
  memoryUser = null;
  clearTabAuthenticated();
  purgeLegacyWebStorage();
  if (hadSession) notifyAuthChanged();
}

export function getStoredUser(): StoredUser | null {
  return memoryUser;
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

/** Hay sesión válida en RAM si existe usuario y access token vigente. */
export function hasValidSession(): boolean {
  return Boolean(memoryAccessToken && memoryUser && !isJwtExpired(memoryAccessToken, 0));
}

/** Valida rutas de redirección (?next=) para evitar Open Redirects o bucles en /auth. */
export function sanitizeNextPath(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return null;
  }
  if (trimmed.startsWith("/auth/")) {
    return null;
  }
  return trimmed;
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
