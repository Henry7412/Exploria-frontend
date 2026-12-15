"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import {
  clearSessionStorage,
  getAccessToken,
  getStoredUser,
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
  login: (token: string, user: StoredUser) => void;
  logout: () => void;
};

const SERVER_SNAPSHOT: SessionSnapshot = { token: null, user: null };

let cachedSnapshot: SessionSnapshot | null = null;
const listeners = new Set<() => void>();

function readSnapshot(): SessionSnapshot {
  const token = getAccessToken();
  const user = getStoredUser();

  if (
    cachedSnapshot &&
    cachedSnapshot.token === token &&
    cachedSnapshot.user?.names === user?.names &&
    cachedSnapshot.user?.lastNames === user?.lastNames
  ) {
    return cachedSnapshot;
  }

  cachedSnapshot = { token, user };
  return cachedSnapshot;
}

function emitChange(): void {
  cachedSnapshot = null;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  const onStorage = () => emitChange();
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_SNAPSHOT);

  const login = useCallback((token: string, user: StoredUser) => {
    setSessionStorage(token, user);
    emitChange();
  }, []);

  const logout = useCallback(() => {
    clearSessionStorage();
    emitChange();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: snapshot.token,
      user: snapshot.user,
      isAuthenticated: Boolean(snapshot.token),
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
