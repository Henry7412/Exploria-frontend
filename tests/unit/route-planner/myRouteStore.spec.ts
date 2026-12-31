import { beforeEach, describe, expect, it } from "vitest";
import {
  buildMyRoutePrompt,
  useMyRouteStore,
  type NewSavedRouteItem,
} from "@/features/route-planner";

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

describe("useMyRouteStore (Zustand 5)", () => {
  beforeEach(() => {
    useMyRouteStore.setState({ items: [], drawerOpen: false });
  });

  it("agrega y quita elementos con toggleItem de forma inmutable", () => {
    useMyRouteStore.getState().toggleItem(SAMPLE_DEST);
    expect(useMyRouteStore.getState().items).toHaveLength(1);
    expect(useMyRouteStore.getState().items[0].title).toBe("Puente de los Suspiros");

    useMyRouteStore.getState().toggleItem(SAMPLE_DEST);
    expect(useMyRouteStore.getState().items).toHaveLength(0);
  });

  it("permite reordenar paradas y vaciar la lista", () => {
    const store = useMyRouteStore.getState();
    store.toggleItem(SAMPLE_DEST);
    store.toggleItem(SAMPLE_DISH);

    useMyRouteStore.getState().moveItem(SAMPLE_DISH.id, "up");
    expect(useMyRouteStore.getState().items.map((i) => i.id)).toEqual([
      SAMPLE_DISH.id,
      SAMPLE_DEST.id,
    ]);

    useMyRouteStore.getState().clearRoute();
    expect(useMyRouteStore.getState().items).toEqual([]);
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
