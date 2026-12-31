"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { logoutApi } from "@/features/auth/api/auth.api";
import { useI18n } from "@/shared/i18n";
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
import { useToast } from "@/shared/ui/ToastProvider";

type SessionSnapshot = {
  token: string | null;
  user: StoredUser | null;
};

type AuthContextValue = {
  token: string | null;
  user: StoredUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoggingOut: boolean;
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

/** Devuelve true si había una sesión guardada que acaba de purgarse por expiración. */
function purgeExpiredSession(): boolean {
  const hasStoredData = Boolean(getAccessToken() || getRefreshToken() || getStoredUser());
  if (hasStoredData && !hasValidSession()) {
    clearSessionStorage();
    return true;
  }
  return false;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_SNAPSHOT);
  const { showToast } = useToast();
  const { messages } = useI18n();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logoutTimerRef = useRef<number | null>(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    const checkExpiration = () => {
      if (purgeExpiredSession()) {
        const t = messagesRef.current.auth.toast;
        showToast({
          title: t.sessionExpiredTitle,
          description: t.sessionExpiredDesc,
          tone: "info",
        });
      }
    };

    checkExpiration();

    const onVisible = () => {
      if (document.visibilityState === "visible") checkExpiration();
    };

    window.addEventListener("focus", checkExpiration);
    document.addEventListener("visibilitychange", onVisible);
    const interval = window.setInterval(checkExpiration, SESSION_CHECK_INTERVAL_MS);

    return () => {
      window.removeEventListener("focus", checkExpiration);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(interval);
      if (logoutTimerRef.current) {
        window.clearTimeout(logoutTimerRef.current);
      }
    };
  }, [showToast]);

  const login = useCallback((token: string, user: StoredUser, refreshToken?: string | null) => {
    if (logoutTimerRef.current) {
      window.clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
    setIsLoggingOut(false);
    setSessionStorage(token, user, refreshToken);
  }, []);

  const logout = useCallback(() => {
    const refreshToken = getRefreshToken();
    setIsLoggingOut(true);
    clearSessionStorage();
    void logoutApi(refreshToken);

    const t = messagesRef.current.auth.toast;
    showToast({
      title: t.logoutTitle,
      description: t.logoutDesc,
      tone: "logout",
    });

    if (logoutTimerRef.current) {
      window.clearTimeout(logoutTimerRef.current);
    }
    logoutTimerRef.current = window.setTimeout(() => {
      logoutTimerRef.current = null;
      setIsLoggingOut(false);
    }, 900);
  }, [showToast]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: snapshot.token,
      user: snapshot.user,
      isAuthenticated: Boolean(snapshot.user),
      isAdmin: snapshot.user?.role === "ADMIN",
      isLoggingOut,
      login,
      logout,
    }),
    [snapshot.token, snapshot.user, isLoggingOut, login, logout]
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
