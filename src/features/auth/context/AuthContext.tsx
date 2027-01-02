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
import { useQueryClient } from "@tanstack/react-query";
import { fetchSessionApi, logoutApi } from "@/features/auth/api/auth.api";
import { refreshAccessToken } from "@/shared/api/httpClient";
import { useI18n } from "@/shared/i18n";
import {
  AUTH_BROADCAST_CHANNEL,
  AUTH_CHANGED_EVENT,
  clearSessionStorage,
  getAccessToken,
  getJwtRole,
  getStoredUser,
  hasValidSession,
  isJwtExpired,
  isTabAuthenticated,
  markTabAuthenticated,
  purgeLegacyWebStorage,
  setSessionStorage,
  type StoredUser,
} from "@/shared/lib/storage";
import { useToast } from "@/shared/ui/ToastProvider";

type SessionSnapshot = {
  token: string | null;
  user: StoredUser | null;
};

type AuthBroadcastMessage =
  | { type: "login" }
  | { type: "logout" }
  | { type: "ping"; senderId: string }
  | { type: "pong"; targetId: string; hasSession: boolean };

type AuthContextValue = {
  token: string | null;
  user: StoredUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoadingSession: boolean;
  isLoggingOut: boolean;
  login: (token: string, user: StoredUser, refreshToken?: string | null) => void;
  logout: () => void;
};

const SERVER_SNAPSHOT: SessionSnapshot = { token: null, user: null };
const SESSION_CHECK_INTERVAL_MS = 60_000;
const TAB_PING_TIMEOUT_MS = 120;

let cachedSnapshot: SessionSnapshot | null = null;

function readSnapshot(): SessionSnapshot {
  const token = getAccessToken();
  const rawUser = getStoredUser();
  const valid = Boolean(token && rawUser && !isJwtExpired(token, 0));
  const resolvedToken = valid ? token : null;
  const jwtRole = getJwtRole(resolvedToken);
  const user: StoredUser | null =
    valid && rawUser
      ? {
          ...rawUser,
          role: jwtRole ?? rawUser.role ?? "USER",
        }
      : null;

  if (
    cachedSnapshot &&
    cachedSnapshot.token === resolvedToken &&
    cachedSnapshot.user?.username === user?.username &&
    cachedSnapshot.user?.names === user?.names &&
    cachedSnapshot.user?.lastNames === user?.lastNames &&
    cachedSnapshot.user?.role === user?.role
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = { token: resolvedToken, user };
  return cachedSnapshot;
}

function subscribe(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const onChange = () => {
    cachedSnapshot = null;
    listener();
  };

  window.addEventListener(AUTH_CHANGED_EVENT, onChange);

  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, onChange);
  };
}

function askSiblingTabsForActiveSession(
  channel: BroadcastChannel | null,
  tabId: string
): Promise<boolean> {
  if (!channel) return Promise.resolve(false);

  return new Promise((resolve) => {
    let settled = false;

    const finish = (value: boolean) => {
      if (settled) return;
      settled = true;
      channel.removeEventListener("message", onMessage);
      window.clearTimeout(timer);
      resolve(value);
    };

    const onMessage = (event: MessageEvent<AuthBroadcastMessage>) => {
      const msg = event.data;
      if (msg?.type === "pong" && msg.targetId === tabId && msg.hasSession) {
        finish(true);
      }
    };

    const timer = window.setTimeout(() => finish(false), TAB_PING_TIMEOUT_MS);
    channel.addEventListener("message", onMessage);
    channel.postMessage({ type: "ping", senderId: tabId } satisfies AuthBroadcastMessage);
  });
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_SNAPSHOT);
  const { showToast } = useToast();
  const { messages } = useI18n();
  const queryClient = useQueryClient();
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logoutTimerRef = useRef<number | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const tabIdRef = useRef<string>("");
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Hidrata la sesión desde las cookies HttpOnly y sincroniza pestañas vía BroadcastChannel.
  useEffect(() => {
    let active = true;
    purgeLegacyWebStorage();

    if (!tabIdRef.current) {
      tabIdRef.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `tab_${Math.random().toString(36).slice(2)}`;
    }

    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(AUTH_BROADCAST_CHANNEL)
        : null;
    channelRef.current = channel;

    const hydrateFromServer = async () => {
      const session = await fetchSessionApi();
      if (!active) return;

      if (session.authenticated && session.accessToken && session.user) {
        setSessionStorage(session.accessToken, session.user);
      } else {
        clearSessionStorage();
      }
    };

    const onChannelMessage = (event: MessageEvent<AuthBroadcastMessage>) => {
      const msg = event.data;
      if (!msg) return;

      if (msg.type === "ping" && msg.senderId !== tabIdRef.current) {
        if (hasValidSession() || isTabAuthenticated()) {
          channel?.postMessage({
            type: "pong",
            targetId: msg.senderId,
            hasSession: true,
          } satisfies AuthBroadcastMessage);
        }
        return;
      }

      if (msg.type === "logout") {
        clearSessionStorage();
        queryClient.clear();
        return;
      }

      if (msg.type === "login") {
        queryClient.clear();
        markTabAuthenticated();
        void hydrateFromServer();
      }
    };

    channel?.addEventListener("message", onChannelMessage);

    (async () => {
      try {
        const hadTabSession = isTabAuthenticated();

        if (!hadTabSession) {
          // Nueva pestaña: comprobar si queda otra pestaña abierta con sesión activa.
          const siblingHasSession = await askSiblingTabsForActiveSession(
            channel,
            tabIdRef.current
          );
          if (!active) return;

          if (!siblingHasSession) {
            // Todas las pestañas previas se cerraron: si quedaba cookie huérfana, revocarla.
            const session = await fetchSessionApi();
            if (!active) return;
            if (session.authenticated) {
              await logoutApi();
            }
            clearSessionStorage();
            return;
          }
        }

        await hydrateFromServer();
      } finally {
        if (active) setIsLoadingSession(false);
      }
    })();

    return () => {
      active = false;
      channel?.removeEventListener("message", onChannelMessage);
      channel?.close();
      channelRef.current = null;
    };
  }, [queryClient]);

  // Revalida periódicamente si el access token en RAM está por expirar y lo renueva vía cookie HttpOnly.
  useEffect(() => {
    const checkExpiration = async () => {
      const currentToken = getAccessToken();
      const currentUser = getStoredUser();
      if (!currentUser) return;

      if (!currentToken || isJwtExpired(currentToken)) {
        const renewed = await refreshAccessToken();
        if (!renewed) {
          clearSessionStorage();
          queryClient.clear();
          const t = messagesRef.current.auth.toast;
          showToast({
            title: t.sessionExpiredTitle,
            description: t.sessionExpiredDesc,
            tone: "info",
          });
        }
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void checkExpiration();
      }
    };

    window.addEventListener("focus", onVisible);
    document.addEventListener("visibilitychange", onVisible);
    const interval = window.setInterval(() => void checkExpiration(), SESSION_CHECK_INTERVAL_MS);

    return () => {
      window.removeEventListener("focus", onVisible);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(interval);
      if (logoutTimerRef.current) {
        window.clearTimeout(logoutTimerRef.current);
      }
    };
  }, [showToast, queryClient]);

  const login = useCallback((token: string, user: StoredUser) => {
    if (logoutTimerRef.current) {
      window.clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
    setIsLoggingOut(false);
    setIsLoadingSession(false);
    queryClient.clear();
    setSessionStorage(token, user);
    channelRef.current?.postMessage({ type: "login" } satisfies AuthBroadcastMessage);
  }, [queryClient]);

  const logout = useCallback(() => {
    setIsLoggingOut(true);
    clearSessionStorage();
    queryClient.clear();
    channelRef.current?.postMessage({ type: "logout" } satisfies AuthBroadcastMessage);
    void logoutApi();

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
  }, [showToast, queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: snapshot.token,
      user: snapshot.user,
      isAuthenticated: Boolean(snapshot.user),
      isAdmin: snapshot.user?.role === "ADMIN",
      isLoadingSession,
      isLoggingOut,
      login,
      logout,
    }),
    [snapshot.token, snapshot.user, isLoadingSession, isLoggingOut, login, logout]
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
