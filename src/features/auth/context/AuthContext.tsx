"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { logoutApi } from "@/features/auth/api/auth.api";
import {
  AUTH_CHANGED_EVENT,
  clearSessionStorage,
  getAccessToken,
  getJwtRole,
  getRefreshToken,
  getStoredUser,
  hasValidSession,
  setSessionStorage,
  type StoredUser,
} from "@/shared/lib/storage";

type SessionSnapshot = {
  token: string | null;
  user: StoredUser | null;
};

type AuthContextValue = {
  token: string | null;
  user: StoredUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (token: string, user: StoredUser, refreshToken?: string | null) => void;
  logout: () => void;
};

const SERVER_SNAPSHOT: SessionSnapshot = { token: null, user: null };
const SESSION_CHECK_INTERVAL_MS = 60_000;

let cachedSnapshot: SessionSnapshot | null = null;

function readSnapshot(): SessionSnapshot {
  const valid = hasValidSession();
  const token = valid ? getAccessToken() : null;
  const rawUser = valid ? getStoredUser() : null;
  const jwtRole = getJwtRole(token);
  const user: StoredUser | null = rawUser
    ? {
        ...rawUser,
        role: jwtRole ?? rawUser.role ?? "USER",
      }
    : null;

  if (
    cachedSnapshot &&
    cachedSnapshot.token === token &&
    cachedSnapshot.user?.username === user?.username &&
    cachedSnapshot.user?.names === user?.names &&
    cachedSnapshot.user?.lastNames === user?.lastNames &&
    cachedSnapshot.user?.role === user?.role
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = { token, user };
  return cachedSnapshot;
}

function subscribe(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const onChange = () => {
    cachedSnapshot = null;
    listener();
  };

  window.addEventListener("storage", onChange);
  window.addEventListener(AUTH_CHANGED_EVENT, onChange);

  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(AUTH_CHANGED_EVENT, onChange);
  };
}

/** Si hay datos de sesión guardados pero ya no son válidos, los elimina (adiós sesión fantasma). */
function purgeExpiredSession(): void {
  const hasStoredData = Boolean(getAccessToken() || getRefreshToken() || getStoredUser());
  if (hasStoredData && !hasValidSession()) {
    clearSessionStorage();
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_SNAPSHOT);

  useEffect(() => {
    purgeExpiredSession();

    const onVisible = () => {
      if (document.visibilityState === "visible") purgeExpiredSession();
    };

    window.addEventListener("focus", purgeExpiredSession);
    document.addEventListener("visibilitychange", onVisible);
    const interval = window.setInterval(purgeExpiredSession, SESSION_CHECK_INTERVAL_MS);

    return () => {
      window.removeEventListener("focus", purgeExpiredSession);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(interval);
    };
  }, []);

  const login = useCallback((token: string, user: StoredUser, refreshToken?: string | null) => {
    setSessionStorage(token, user, refreshToken);
  }, []);

  const logout = useCallback(() => {
    const refreshToken = getRefreshToken();
    clearSessionStorage();
    void logoutApi(refreshToken);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: snapshot.token,
      user: snapshot.user,
      isAuthenticated: Boolean(snapshot.user),
      isAdmin: snapshot.user?.role === "ADMIN",
      login,
      logout,
    }),
    [snapshot.token, snapshot.user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider.");
  }
  return ctx;
}
