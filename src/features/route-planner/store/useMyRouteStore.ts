import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import { saveMyRoute } from "@/features/route-planner/api/myRoute.api";
import type { Locale } from "@/shared/i18n";

export type SavedRouteKind = "destination" | "gastronomy";

export type SavedRouteItem = {
  id: string;
  slug: string;
  kind: SavedRouteKind;
  title: string;
  subtitle: string;
  meta: string;
  image: string;
  prompt: string;
  addedAt: number;
};

export type NewSavedRouteItem = Omit<SavedRouteItem, "addedAt">;

export type MyRouteState = {
  ownerKey: string | null;
  items: SavedRouteItem[];
  loading: boolean;
  hydrated: boolean;
  drawerOpen: boolean;
  startLoading: (ownerKey: string) => void;
  hydrateForUser: (ownerKey: string, items: SavedRouteItem[]) => void;
  resetForLogout: () => void;
  toggleItem: (item: NewSavedRouteItem) => void;
  removeItem: (id: string) => void;
  moveItem: (id: string, direction: "up" | "down") => void;
  clearRoute: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

export const MY_ROUTE_STORAGE_KEY = "exploria:my-route";

/** Purga cualquier resto heredado de localStorage compartido entre usuarios. */
export function purgeLegacyMyRouteStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(MY_ROUTE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors.
  }
}

function syncWithServer(
  ownerKey: string,
  previousItems: SavedRouteItem[],
  nextItems: SavedRouteItem[],
  getState: () => MyRouteState,
  setState: (partial: Partial<MyRouteState>) => void
): void {
  void saveMyRoute(nextItems).catch(() => {
    // Solo revertir si seguimos en la misma sesión de usuario.
    if (getState().ownerKey === ownerKey) {
      setState({ items: previousItems });
    }
  });
}

export const useMyRouteStore = create<MyRouteState>()(
  devtools(
    (set, get) => ({
      ownerKey: null,
      items: [],
      loading: false,
      hydrated: false,
      drawerOpen: false,

      startLoading: (ownerKey) =>
        set(
          { ownerKey, items: [], loading: true, hydrated: false },
          false,
          "myRoute/startLoading"
        ),

      hydrateForUser: (ownerKey, items) =>
        set(
          { ownerKey, items, loading: false, hydrated: true },
          false,
          "myRoute/hydrateForUser"
        ),

      resetForLogout: () =>
        set(
          {
            ownerKey: null,
            items: [],
            loading: false,
            hydrated: false,
            drawerOpen: false,
          },
          false,
          "myRoute/resetForLogout"
        ),

      toggleItem: (item) => {
        const state = get();
        if (!state.ownerKey) return;

        const exists = state.items.some((entry) => entry.id === item.id);
        const nextItems = exists
          ? state.items.filter((entry) => entry.id !== item.id)
          : [...state.items, { ...item, addedAt: Date.now() }];

        set({ items: nextItems }, false, "myRoute/toggleItem");
        syncWithServer(state.ownerKey, state.items, nextItems, get, set);
      },

      removeItem: (id) => {
        const state = get();
        if (!state.ownerKey) return;

        const nextItems = state.items.filter((entry) => entry.id !== id);
        if (nextItems.length === state.items.length) return;

        set({ items: nextItems }, false, "myRoute/removeItem");
        syncWithServer(state.ownerKey, state.items, nextItems, get, set);
      },

      moveItem: (id, direction) => {
        const state = get();
        if (!state.ownerKey) return;

        const index = state.items.findIndex((entry) => entry.id === id);
        if (index < 0) return;
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= state.items.length) return;

        const nextItems = [...state.items];
        const [moved] = nextItems.splice(index, 1);
        nextItems.splice(targetIndex, 0, moved);

        set({ items: nextItems }, false, "myRoute/moveItem");
        syncWithServer(state.ownerKey, state.items, nextItems, get, set);
      },

      clearRoute: () => {
        const state = get();
        if (!state.ownerKey) return;
        if (state.items.length === 0) return;

        set({ items: [] }, false, "myRoute/clearRoute");
        syncWithServer(state.ownerKey, state.items, [], get, set);
      },

      openDrawer: () => set({ drawerOpen: true }, false, "myRoute/openDrawer"),
      closeDrawer: () => set({ drawerOpen: false }, false, "myRoute/closeDrawer"),
    }),
    { name: "MyRouteStore" }
  )
);

export function useRouteItems(): SavedRouteItem[] {
  return useMyRouteStore(useShallow((state) => state.items));
}

export function useRouteCount(): number {
  return useMyRouteStore((state) => state.items.length);
}

export function useIsSavedInRoute(id: string): boolean {
  return useMyRouteStore((state) => state.items.some((entry) => entry.id === id));
}

export function buildMyRoutePrompt(
  items: SavedRouteItem[],
  locale: Locale = "es"
): string {
  const names = items.map((item) => item.title).join(", ");
  if (!names) {
    if (locale === "en") return "Build a 1-day itinerary in Lima with must-see spots and food.";
    if (locale === "pt") return "Monte um roteiro de 1 dia em Lima com lugares imperdíveis e gastronomia.";
    if (locale === "fr") return "Crée un itinéraire d'une journée à Lima avec lieux incontournables et gastronomie.";
    return "Ármame un itinerario de 1 día en Lima con lugares imperdibles y gastronomía.";
  }

  if (locale === "en") {
    return `Build a logical itinerary in Lima including these saved stops in order: ${names}. Suggest ideal times, transport tips, and nearby food spots.`;
  }
  if (locale === "pt") {
    return `Monte um roteiro lógico em Lima incluindo estas paradas salvas na ordem: ${names}. Sugira horários ideais, transporte e onde comer por perto.`;
  }
  if (locale === "fr") {
    return `Crée un itinéraire logique à Lima incluant ces étapes enregistrées dans l'ordre : ${names}. Suggère les meilleurs horaires, transports et adresses gourmandes.`;
  }
  return `Ármame un itinerario lógico en Lima incluyendo estas paradas guardadas en orden: ${names}. Sugiere horarios ideales, cómo moverme entre puntos y recomendaciones locales.`;
}
