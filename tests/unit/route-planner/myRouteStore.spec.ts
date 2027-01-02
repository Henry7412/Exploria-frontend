import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildMyRoutePrompt,
  useMyRouteStore,
  type NewSavedRouteItem,
} from "@/features/route-planner";

const saveMyRouteMock = vi.fn().mockResolvedValue([]);

vi.mock("@/features/route-planner/api/myRoute.api", () => ({
  fetchMyRoute: vi.fn().mockResolvedValue([]),
  saveMyRoute: (...args: unknown[]) => saveMyRouteMock(...args),
}));

const SAMPLE_DEST: NewSavedRouteItem = {
  id: "destination:puente-de-los-suspiros",
  slug: "puente-de-los-suspiros",
  kind: "destination",
  title: "Puente de los Suspiros",
  subtitle: "Icono bohemio de Barranco",
  meta: "Barranco",
  image: "/assets/Destinos/puenteDeLosSuspiros.jpg",
  prompt: "Ruta por Barranco",
};

const SAMPLE_DISH: NewSavedRouteItem = {
  id: "gastronomy:ceviche-limeno",
  slug: "ceviche-limeno",
  kind: "gastronomy",
  title: "Ceviche Limeño",
  subtitle: "Pesca fresca del día",
  meta: "Plato bandera",
  image: "/assets/Gastronomia/ceviche.jpg",
  prompt: "Mejores cevicherías",
};

describe("useMyRouteStore (Zustand 5 + aislamiento por usuario)", () => {
  beforeEach(() => {
    saveMyRouteMock.mockClear();
    useMyRouteStore.getState().resetForLogout();
  });

  it("no guarda ni muta elementos cuando no hay sesión autenticada (ownerKey = null)", () => {
    useMyRouteStore.getState().toggleItem(SAMPLE_DEST);
    expect(useMyRouteStore.getState().items).toEqual([]);
    expect(saveMyRouteMock).not.toHaveBeenCalled();
  });

  it("agrega, quita, reordena y sincroniza con el servidor para el usuario activo, y limpia al salir", () => {
    useMyRouteStore.getState().hydrateForUser("user:ana", []);

    useMyRouteStore.getState().toggleItem(SAMPLE_DEST);
    expect(useMyRouteStore.getState().items).toHaveLength(1);
    expect(useMyRouteStore.getState().items[0].title).toBe("Puente de los Suspiros");
    expect(saveMyRouteMock).toHaveBeenCalledTimes(1);

    useMyRouteStore.getState().toggleItem(SAMPLE_DISH);
    useMyRouteStore.getState().moveItem(SAMPLE_DISH.id, "up");
    expect(useMyRouteStore.getState().items.map((i) => i.id)).toEqual([
      SAMPLE_DISH.id,
      SAMPLE_DEST.id,
    ]);

    useMyRouteStore.getState().resetForLogout();
    expect(useMyRouteStore.getState().ownerKey).toBeNull();
    expect(useMyRouteStore.getState().items).toEqual([]);
    expect(useMyRouteStore.getState().drawerOpen).toBe(false);
  });

  it("genera el prompt de itinerario en español e inglés", () => {
    const items = [
      { ...SAMPLE_DEST, addedAt: 1 },
      { ...SAMPLE_DISH, addedAt: 2 },
    ];

    const esPrompt = buildMyRoutePrompt(items, "es");
    expect(esPrompt).toContain("Puente de los Suspiros");
    expect(esPrompt).toContain("Ceviche Limeño");

    const enPrompt = buildMyRoutePrompt(items, "en");
    expect(enPrompt).toContain("logical itinerary in Lima");
    expect(enPrompt).toContain("Puente de los Suspiros");
  });
});
