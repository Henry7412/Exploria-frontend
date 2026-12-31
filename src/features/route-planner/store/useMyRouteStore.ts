import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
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
  items: SavedRouteItem[];
  drawerOpen: boolean;
  toggleItem: (item: NewSavedRouteItem) => void;
  removeItem: (id: string) => void;
  moveItem: (id: string, direction: "up" | "down") => void;
  clearRoute: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};

export const MY_ROUTE_STORAGE_KEY = "exploria:my-route";

export const useMyRouteStore = create<MyRouteState>()(
  devtools(
    persist(
      (set) => ({
        items: [],
        drawerOpen: false,

        toggleItem: (item) =>
          set(
            (state) => {
              const exists = state.items.some((entry) => entry.id === item.id);
              if (exists) {
                return {
                  items: state.items.filter((entry) => entry.id !== item.id),
                };
              }
              return {
                items: [...state.items, { ...item, addedAt: Date.now() }],
              };
            },
            false,
            "myRoute/toggleItem"
          ),

        removeItem: (id) =>
          set(
            (state) => ({
              items: state.items.filter((entry) => entry.id !== id),
            }),
            false,
            "myRoute/removeItem"
          ),

        moveItem: (id, direction) =>
          set(
            (state) => {
              const index = state.items.findIndex((entry) => entry.id === id);
              if (index < 0) return state;
              const targetIndex = direction === "up" ? index - 1 : index + 1;
              if (targetIndex < 0 || targetIndex >= state.items.length) return state;
              const next = [...state.items];
              const [moved] = next.splice(index, 1);
              next.splice(targetIndex, 0, moved);
              return { items: next };
            },
            false,
            "myRoute/moveItem"
          ),

        clearRoute: () => set({ items: [] }, false, "myRoute/clearRoute"),
        openDrawer: () => set({ drawerOpen: true }, false, "myRoute/openDrawer"),
        closeDrawer: () => set({ drawerOpen: false }, false, "myRoute/closeDrawer"),
      }),
      {
        name: MY_ROUTE_STORAGE_KEY,
        version: 1,
        partialize: (state) => ({ items: state.items }),
      }
    ),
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
