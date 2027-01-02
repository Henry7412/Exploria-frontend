import { httpRequest } from "@/shared/api/httpClient";
import type { SavedRouteItem } from "@/features/route-planner/store/useMyRouteStore";

export async function fetchMyRoute(): Promise<SavedRouteItem[]> {
  const { data } = await httpRequest<{ items: SavedRouteItem[] }>("/api/v1/user/my-route", {
    method: "GET",
    auth: true,
    errorMessage: "No se pudo cargar tu ruta guardada.",
  });

  return Array.isArray(data?.items) ? data.items : [];
}

export async function saveMyRoute(items: SavedRouteItem[]): Promise<SavedRouteItem[]> {
  const { data } = await httpRequest<{ items: SavedRouteItem[] }>("/api/v1/user/my-route", {
    method: "PUT",
    auth: true,
    body: { items },
    errorMessage: "No se pudo guardar tu ruta.",
  });

  return Array.isArray(data?.items) ? data.items : items;
}
