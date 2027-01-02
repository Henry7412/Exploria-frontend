"use client";

import { useEffect } from "react";
import { useAuth } from "@/features/auth";
import { fetchMyRoute } from "@/features/route-planner/api/myRoute.api";
import {
  purgeLegacyMyRouteStorage,
  useMyRouteStore,
} from "@/features/route-planner/store/useMyRouteStore";

/**
 * Sincroniza el store de Mi Ruta con la sesión autenticada actual.
 * Cada usuario recibe únicamente su propia ruta desde MongoDB y se limpia
 * de inmediato al cerrar sesión o cambiar de cuenta.
 */
export default function MyRouteSync() {
  const { isAuthenticated, user, token } = useAuth();
  const ownerKey =
    isAuthenticated && user
      ? `user:${user.username || `${user.names}:${user.lastNames ?? ""}`}`
      : null;

  useEffect(() => {
    purgeLegacyMyRouteStorage();
  }, []);

  useEffect(() => {
    const store = useMyRouteStore.getState();

    if (!ownerKey) {
      store.resetForLogout();
      return;
    }

    let active = true;
    store.startLoading(ownerKey);

    void fetchMyRoute()
      .then((items) => {
        if (!active) return;
        useMyRouteStore.getState().hydrateForUser(ownerKey, items);
      })
      .catch(() => {
        if (!active) return;
        useMyRouteStore.getState().hydrateForUser(ownerKey, []);
      });

    return () => {
      active = false;
    };
  }, [ownerKey, token]);

  return null;
}
